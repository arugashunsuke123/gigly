import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { callGeminiJson, GeminiError } from "@/lib/gemini";
import type { ApiResponse, ExtractedEventData } from "@/lib/types";
import {
  consumeDailyUsage,
  EXTRACT_DAILY_LIMIT,
  UsageLimitCheckError,
} from "@/lib/usageLimit";

// 大型イベント（出演者が非常に多いフェス等）のラインナップも収まる余裕を持たせる
const MAX_SOURCE_TEXT_LENGTH = 5000;
const EXTRACT_MAX_OUTPUT_TOKENS = 2048;

const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];
// クライアント側でリサイズ済みの前提。Vercelのリクエストボディ上限(約4.5MB)に
// base64のオーバーヘッド込みで収まる余裕を持たせた目安値。
const MAX_IMAGE_BASE64_LENGTH = 6_000_000;

const EXTRACT_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    eventName: { type: "STRING" },
    date: { type: "STRING" },
    openTime: { type: "STRING" },
    startTime: { type: "STRING" },
    venue: { type: "STRING" },
    advanceTicketPrice: { type: "STRING" },
    doorTicketPrice: { type: "STRING" },
    otherTicketInfo: { type: "STRING" },
    reservationLink: { type: "STRING" },
    performerNames: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: [
    "eventName",
    "date",
    "openTime",
    "startTime",
    "venue",
    "advanceTicketPrice",
    "doorTicketPrice",
    "otherTicketInfo",
    "reservationLink",
    "performerNames",
  ],
} as const;

function buildSystemInstruction(): string {
  const today = new Date().toISOString().slice(0, 10);
  return [
    "あなたは音楽イベントの告知情報を読み取るアシスタントです。",
    "渡された文面または画像（フライヤー等）から以下の項目を読み取り、JSONで返してください。",
    "",
    "ルール:",
    "- 文面に書かれている情報だけを使う。推測や捏造は禁止。",
    "- 読み取れない項目は空文字列（配列は空配列）にする。",
    `- date は YYYY-MM-DD 形式。年の記載がない場合のみ、今日（${today}）以降で最も近いその月日の年を補う。`,
    "- openTime / startTime は 24時間表記の HH:MM 形式（例: 18:30）。OPEN が開場、START が開演。",
    "- advanceTicketPrice は前売料金、doorTicketPrice は当日料金。文面の表記のまま返す（例: ¥2,400 / 2400円）。",
    "- otherTicketInfo は前売・当日以外の料金の記載（学割・U18割・配信チケット・ドリンク代の特記など）を文面の表記のまま返す（例: 学生 ¥1,500 / U18 無料）。なければ空文字列。",
    "- reservationLink は予約・チケット購入用の URL（https:// などで始まるもの）を一字一句そのまま返す。URL の記載がなければ空文字列（「DMで予約」等の文章は含めない）。",
    "- performerNames は出演者・バンド・DJ の名義のみを文面の記載順に並べる。主催者名や会場名は含めない。",
  ].join("\n");
}

function toTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function validateExtracted(raw: unknown): ExtractedEventData {
  const record = (raw ?? {}) as Record<string, unknown>;
  const rawPerformers = Array.isArray(record.performerNames)
    ? record.performerNames
    : [];
  return {
    eventName: toTrimmedString(record.eventName),
    date: toTrimmedString(record.date),
    openTime: toTrimmedString(record.openTime),
    startTime: toTrimmedString(record.startTime),
    venue: toTrimmedString(record.venue),
    advanceTicketPrice: toTrimmedString(record.advanceTicketPrice),
    doorTicketPrice: toTrimmedString(record.doorTicketPrice),
    otherTicketInfo: toTrimmedString(record.otherTicketInfo),
    reservationLink: toTrimmedString(record.reservationLink),
    performerNames: rawPerformers
      .map(toTrimmedString)
      .filter((name) => name !== ""),
  };
}

function errorResponse(message: string, status: number) {
  return NextResponse.json<ApiResponse<never>>(
    { success: false, data: null, error: message },
    { status },
  );
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return errorResponse("ログインが必要です。", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("リクエストの形式が正しくありません。", 400);
  }

  const { sourceText: rawSourceText, image: rawImage } = body as {
    sourceText?: unknown;
    image?: { mimeType?: unknown; data?: unknown };
  };

  const hasSourceText =
    typeof rawSourceText === "string" && rawSourceText.trim() !== "";
  const hasImage =
    typeof rawImage === "object" &&
    rawImage !== null &&
    typeof rawImage.mimeType === "string" &&
    typeof rawImage.data === "string" &&
    rawImage.data.trim() !== "";

  if (!hasSourceText && !hasImage) {
    return errorResponse("文面を貼り付けるか、画像を選んでください。", 400);
  }

  let sourceText = "";
  let image: { mimeType: string; data: string } | undefined;

  if (hasImage) {
    const mimeType = rawImage!.mimeType as string;
    const data = rawImage!.data as string;
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType)) {
      return errorResponse("対応していない画像形式です。", 400);
    }
    if (data.length > MAX_IMAGE_BASE64_LENGTH) {
      return errorResponse(
        "画像サイズが大きすぎます。もう一度お試しください。",
        400,
      );
    }
    image = { mimeType, data };
  } else {
    sourceText = rawSourceText as string;
    if (sourceText.length > MAX_SOURCE_TEXT_LENGTH) {
      return errorResponse(
        `文面が長すぎます。${MAX_SOURCE_TEXT_LENGTH}文字以内にしてください。`,
        400,
      );
    }
  }

  try {
    const isWithinLimit = await consumeDailyUsage(
      supabase,
      "extract",
      EXTRACT_DAILY_LIMIT,
    );
    if (!isWithinLimit) {
      return errorResponse(
        `今日読み取れる回数の上限（${EXTRACT_DAILY_LIMIT}回）に達しました。日付が変わるとまた使えます。`,
        429,
      );
    }
  } catch (error) {
    console.error(
      "[extract] usage check failed:",
      error instanceof UsageLimitCheckError ? error.message : "unexpected error",
    );
    return errorResponse(
      "利用回数の確認に失敗しました。少し時間をおいて、もう一度お試しください。",
      500,
    );
  }

  try {
    const raw = await callGeminiJson({
      systemInstruction: buildSystemInstruction(),
      userText: sourceText,
      image,
      responseSchema: EXTRACT_RESPONSE_SCHEMA,
      maxOutputTokens: EXTRACT_MAX_OUTPUT_TOKENS,
    });
    const extracted = validateExtracted(raw);

    return NextResponse.json<ApiResponse<ExtractedEventData>>({
      success: true,
      data: extracted,
      error: null,
    });
  } catch (error) {
    // 入力内容はログに残さない。エラー種別のみ記録する。
    console.error(
      "[extract] failed:",
      error instanceof GeminiError ? error.message : "unexpected error",
    );
    return errorResponse(
      "読み取りに失敗しました。少し時間をおいて、もう一度お試しください。",
      502,
    );
  }
}
