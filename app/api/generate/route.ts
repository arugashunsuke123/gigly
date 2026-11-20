import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { callGeminiJson, GeminiError } from "@/lib/gemini";
import { fetchFormat } from "@/lib/formatRepository";
import { PRESETS } from "@/lib/presets";
import { compressPerformersForX, isOverXLimit } from "@/lib/xTextLimit";
import {
  consumeDailyUsage,
  GENERATE_DAILY_LIMIT,
  UsageLimitCheckError,
} from "@/lib/usageLimit";
import {
  buildGuestKey,
  consumeGuestUsage,
  GUEST_GENERATE_DAILY_LIMIT,
  GUEST_GENERATE_GLOBAL_DAILY_LIMIT,
  GUEST_PRESET_KEYS,
  GuestUsageCheckError,
} from "@/lib/guestUsage";
import { GUEST_FORMAT_EXAMPLE_MAX_LENGTH } from "@/lib/guestLimits";
import type {
  ApiResponse,
  GenerateResult,
  PresetKey,
  UserFormat,
} from "@/lib/types";

const MAX_FIELD_LENGTH = 100;
const MAX_LINK_LENGTH = 300;
const GENERATE_MAX_OUTPUT_TOKENS = 2048;
const GENERATE_TEMPERATURE = 0.7;

const GENERATE_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    x: { type: "STRING" },
    instagram: { type: "STRING" },
  },
  required: ["x", "instagram"],
} as const;

type GenerateRequest = {
  eventName: string;
  date: string;
  openTime: string;
  startTime: string;
  venue: string;
  advanceTicketPrice: string;
  doorTicketPrice: string;
  otherTicketInfo: string;
  reservationLink: string;
  performerNames: string[];
};

const GUEST_UNAVAILABLE_MESSAGE =
  "いまはログインなしのお試しが使えません。ログインしてお使いください。";
const GUEST_LIMIT_MESSAGE =
  "今日のお試しの回数を使い切りました。ログインすると、続けて使えます。";

function errorResponse(message: string, status: number) {
  return NextResponse.json<ApiResponse<never>>(
    { success: false, data: null, error: message },
    { status },
  );
}

function parseRequest(body: unknown): GenerateRequest | string {
  if (typeof body !== "object" || body === null) {
    return "リクエストの形式が正しくありません。";
  }
  const record = body as Record<string, unknown>;

  const textFields = [
    "eventName",
    "date",
    "openTime",
    "startTime",
    "venue",
    "advanceTicketPrice",
    "doorTicketPrice",
    "otherTicketInfo",
  ] as const;

  for (const field of textFields) {
    const value = record[field];
    if (typeof value !== "string" || value.length > MAX_FIELD_LENGTH) {
      return "入力内容の形式が正しくありません。";
    }
  }

  if ((record.eventName as string).trim() === "") {
    return "イベント名を入力してください。";
  }
  if ((record.date as string).trim() === "") {
    return "日付を入力してください。";
  }
  if ((record.venue as string).trim() === "") {
    return "会場名を入力してください。";
  }

  const reservationLink = record.reservationLink;
  if (
    typeof reservationLink !== "string" ||
    reservationLink.length > MAX_LINK_LENGTH
  ) {
    return "予約リンクの形式が正しくありません。";
  }

  const performerNames = record.performerNames;
  if (
    !Array.isArray(performerNames) ||
    performerNames.some(
      (name) => typeof name !== "string" || name.length > MAX_FIELD_LENGTH,
    )
  ) {
    return "出演者リストの形式が正しくありません。";
  }

  return {
    eventName: record.eventName as string,
    date: record.date as string,
    openTime: record.openTime as string,
    startTime: record.startTime as string,
    venue: record.venue as string,
    advanceTicketPrice: record.advanceTicketPrice as string,
    doorTicketPrice: record.doorTicketPrice as string,
    otherTicketInfo: record.otherTicketInfo as string,
    reservationLink: reservationLink.trim(),
    performerNames: performerNames.filter((name) => name.trim() !== ""),
  };
}

const WEEKDAY_LABELS = ["日", "月", "火", "水", "木", "金", "土"];

function formatJapaneseDate(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return isoDate;
  }
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const weekday = WEEKDAY_LABELS[date.getDay()];
  return `${year}年${Number(month)}月${Number(day)}日(${weekday})`;
}

function buildFactsBlock(input: GenerateRequest): string {
  const lines = [
    `イベント名: ${input.eventName}`,
    `日付: ${formatJapaneseDate(input.date)}`,
  ];
  if (input.openTime !== "" || input.startTime !== "") {
    lines.push(
      `開場: ${input.openTime || "（記載なし）"} / 開演: ${input.startTime || "（記載なし）"}`,
    );
  }
  lines.push(`会場: ${input.venue}`);
  if (input.advanceTicketPrice !== "" || input.doorTicketPrice !== "") {
    lines.push(
      `前売: ${input.advanceTicketPrice || "（記載なし）"} / 当日: ${input.doorTicketPrice || "（記載なし）"}`,
    );
  }
  if (input.otherTicketInfo !== "") {
    // 入力欄は複数行だが、事実ブロックでは1行にまとめる
    const flattened = input.otherTicketInfo
      .split(/[\r\n]+/)
      .map((line) => line.trim())
      .filter((line) => line !== "")
      .join(" / ");
    lines.push(`その他の料金（表記のまま使うこと）: ${flattened}`);
  }
  if (input.reservationLink !== "") {
    lines.push(`予約リンク: ${input.reservationLink}`);
  }
  if (input.performerNames.length > 0) {
    lines.push("出演者（この順番のまま使うこと）:");
    input.performerNames.forEach((name, index) => {
      lines.push(`${index + 1}. ${name}`);
    });
  }
  return lines.join("\n");
}

function buildStyleInstruction(format: UserFormat): string {
  if (format.styleType === "custom") {
    const parts = ["## 文体の手本（このユーザーの過去の告知文）"];
    if (format.xExample !== "" && format.instagramExample === "") {
      // 手本が1つだけのとき（お試しなど）は、X用・Instagram用の両方の手本として使う
      parts.push("### 手本（X用・Instagram用の両方に使う）", format.xExample);
    } else if (format.xExample !== "") {
      parts.push("### X用の手本", format.xExample);
    }
    if (format.instagramExample !== "") {
      parts.push("### Instagram用の手本", format.instagramExample);
    }
    parts.push(
      "手本の口調・改行の仕方・絵文字や記号の使い方の癖を真似ること。",
      "ただし手本に含まれる過去のイベント情報（イベント名・日付・会場・出演者・料金）は絶対に新しい告知文に混ぜないこと。使ってよい事実は「イベント情報」ブロックのものだけ。",
    );
    return parts.join("\n");
  }

  const preset = PRESETS.find((item) => item.key === format.presetKey);
  if (!preset) {
    return "## 文体: 情報を整理して短く、飾らない定番の告知文にすること。";
  }
  return [
    `## 文体: プリセット「${preset.name}」`,
    preset.description,
    "### 型の見本（架空のイベント）",
    preset.sample,
    "### 見本の使い方",
    "- X用・Instagram用とも、見本の構成に忠実に従うこと（行の分け方・項目の並び・ラベルの書き方をそのまま使う）。",
    "- 見本の中の事実（日付・イベント名・会場・出演者・料金・URL）は架空なので絶対に使わず、「イベント情報」の事実に差し替えること。",
    "- イベント情報にない項目（例: 料金や予約リンクが未記載）は、その行ごと省くこと。",
  ].join("\n");
}

function buildSystemInstruction(format: UserFormat): string {
  return [
    "あなたは音楽イベントの告知文を書くアシスタントです。",
    "渡された「イベント情報」だけを使い、X用とInstagram用の告知文をJSONで返してください。",
    "",
    "## 共通ルール",
    "- 事実の捏造禁止。イベント情報にない日時・料金・場所・出演者・特典を書かない。",
    "- 出演者の名義は一字一句そのまま使う。順番も変えない。",
    "- 予約リンクがある場合は URL を一字一句そのまま載せる（短縮・改変しない）。予約リンクがない場合は予約導線について書かない。",
    "- 冗長な前置きや締めの定型文を入れない。簡潔に。",
    "- 絵文字は使いすぎない（文体の手本に合わせ、なければ控えめ〜なし）。",
    "- ハッシュタグは付けない（文体の手本にハッシュタグが含まれていても付けない）。",
    "",
    "## X用（キー: x）",
    "- 読みやすさを最優先する。文字数制限に収めるために改行を削ったり、行を詰めて1行にまとめたりしない。",
    "- 文体の手本と同じ構成・改行のまま書く。文字数が超える場合の調整はシステム側で行うので、内容や改行を削らないこと。",
    "- 日付・会場・時間・料金を含め、出演者の名義を本文に入れる。",
    "",
    "## Instagram用（キー: instagram）",
    "- やや長め。改行を多めにして読みやすく。",
    "- 出演者名義は箇条書き風に並べる。",
    "- 日付・会場・開場/開演・料金を見やすく整理して含める。",
    "",
    buildStyleInstruction(format),
  ].join("\n");
}

function validateGenerated(raw: unknown): GenerateResult | null {
  const record = (raw ?? {}) as Record<string, unknown>;
  if (typeof record.x !== "string" || record.x.trim() === "") {
    return null;
  }
  if (typeof record.instagram !== "string" || record.instagram.trim() === "") {
    return null;
  }
  return { x: record.x.trim(), instagram: record.instagram.trim() };
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // ログインなしは「お試し」として扱う（プリセットの型のみ・回数は少なめ）
  const isGuest = !user;
  const guestKey = isGuest ? buildGuestKey(request) : null;
  if (isGuest && guestKey === null) {
    return errorResponse(GUEST_UNAVAILABLE_MESSAGE, 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("リクエストの形式が正しくありません。", 400);
  }

  const parsed = parseRequest(body);
  if (typeof parsed === "string") {
    return errorResponse(parsed, 400);
  }

  let format: UserFormat | null;
  if (user) {
    try {
      format = await fetchFormat(supabase, user.id);
    } catch {
      return errorResponse(
        "フォーマットの読み込みに失敗しました。もう一度お試しください。",
        500,
      );
    }
    if (format === null) {
      return errorResponse(
        "告知文のフォーマットが未登録です。設定画面から登録してください。",
        400,
      );
    }
  } else {
    const guestBody = body as Record<string, unknown>;
    const guestPresetKey = guestBody.guestPresetKey;
    if (
      typeof guestPresetKey !== "string" ||
      !GUEST_PRESET_KEYS.includes(guestPresetKey as PresetKey)
    ) {
      return errorResponse("型を選んでください。", 400);
    }
    // お試しで貼った「自分の告知文（型）」。その回の生成に使うだけで、保存もログ出力もしない。
    const rawGuestExample = guestBody.guestFormatExample ?? "";
    if (
      typeof rawGuestExample !== "string" ||
      rawGuestExample.length > GUEST_FORMAT_EXAMPLE_MAX_LENGTH
    ) {
      return errorResponse(
        `お手本の告知文が長すぎます。${GUEST_FORMAT_EXAMPLE_MAX_LENGTH}文字以内にしてください。`,
        400,
      );
    }
    const guestExample = rawGuestExample.trim();
    format =
      guestExample !== ""
        ? {
            styleType: "custom",
            presetKey: null,
            xExample: guestExample,
            instagramExample: "",
            reservationLink: "",
            xLimitEnabled: true,
          }
        : {
            styleType: "preset",
            presetKey: guestPresetKey as PresetKey,
            xExample: "",
            instagramExample: "",
            reservationLink: "",
            xLimitEnabled: true,
          };
  }

  if (guestKey !== null) {
    try {
      const isWithinGuestLimit = await consumeGuestUsage(
        supabase,
        guestKey,
        "generate",
        GUEST_GENERATE_DAILY_LIMIT,
        GUEST_GENERATE_GLOBAL_DAILY_LIMIT,
      );
      if (!isWithinGuestLimit) {
        return errorResponse(GUEST_LIMIT_MESSAGE, 429);
      }
    } catch (error) {
      console.error(
        "[generate] guest usage check failed:",
        error instanceof GuestUsageCheckError ? error.message : "unexpected error",
      );
      return errorResponse(GUEST_UNAVAILABLE_MESSAGE, 503);
    }
  } else {
    try {
      const isWithinLimit = await consumeDailyUsage(
        supabase,
        "generate",
        GENERATE_DAILY_LIMIT,
      );
      if (!isWithinLimit) {
        return errorResponse(
          `今日つくれる告知文の上限（${GENERATE_DAILY_LIMIT}回）に達しました。日付が変わるとまた使えます。`,
          429,
        );
      }
    } catch (error) {
      console.error(
        "[generate] usage check failed:",
        error instanceof UsageLimitCheckError ? error.message : "unexpected error",
      );
      return errorResponse(
        "利用回数の確認に失敗しました。少し時間をおいて、もう一度お試しください。",
        500,
      );
    }
  }

  try {
    const raw = await callGeminiJson({
      systemInstruction: buildSystemInstruction(format),
      userText: `## イベント情報\n${buildFactsBlock(parsed)}`,
      responseSchema: GENERATE_RESPONSE_SCHEMA,
      maxOutputTokens: GENERATE_MAX_OUTPUT_TOKENS,
      temperature: GENERATE_TEMPERATURE,
    });
    const result = validateGenerated(raw);
    if (result === null) {
      return errorResponse(
        "告知文をうまく作れませんでした。もう一度お試しください。",
        502,
      );
    }

    // 設定がONで、かつXの文字数制限を超えるときだけ、出演者一覧を自動で畳む
    const x =
      format.xLimitEnabled && isOverXLimit(result.x)
        ? compressPerformersForX(result.x, parsed.performerNames)
        : result.x;

    return NextResponse.json<ApiResponse<GenerateResult>>({
      success: true,
      data: { x, instagram: result.instagram },
      error: null,
    });
  } catch (error) {
    // 入力内容はログに残さない。エラー種別のみ記録する。
    console.error(
      "[generate] failed:",
      error instanceof GeminiError ? error.message : "unexpected error",
    );
    return errorResponse(
      "告知文の生成に失敗しました。少し時間をおいて、もう一度お試しください。",
      502,
    );
  }
}
