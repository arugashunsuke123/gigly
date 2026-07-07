import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { ApiResponse, GenerateResult } from "@/lib/types";

const MAX_FIELD_LENGTH = 100;
const MAX_PERFORMER_COUNT = 10;

type GenerateRequest = {
  eventName: string;
  date: string;
  openTime: string;
  startTime: string;
  venue: string;
  advanceTicketPrice: string;
  doorTicketPrice: string;
  performerNames: string[];
};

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

  const performerNames = record.performerNames;
  if (
    !Array.isArray(performerNames) ||
    performerNames.length > MAX_PERFORMER_COUNT ||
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
    performerNames: performerNames.filter((name) => name.trim() !== ""),
  };
}

// ステップ7で Gemini による生成に差し替えるダミー実装
function buildDummyResult(input: GenerateRequest): GenerateResult {
  const performersLine = input.performerNames.join(" / ");
  const timeLine =
    input.openTime !== "" || input.startTime !== ""
      ? `OPEN ${input.openTime} / START ${input.startTime}`
      : "";
  const priceLine =
    input.advanceTicketPrice !== "" || input.doorTicketPrice !== ""
      ? `前売 ${input.advanceTicketPrice} / 当日 ${input.doorTicketPrice}`
      : "";

  const x = [
    `【${input.eventName}】`,
    `${input.date} at ${input.venue}`,
    timeLine,
    priceLine,
    performersLine !== "" ? `出演: ${performersLine}` : "",
    "",
    "（これはダミーの告知文です。次のステップでAIが生成します）",
  ]
    .filter((line) => line !== "")
    .join("\n");

  const instagram = [
    `${input.eventName}`,
    "",
    `${input.date}`,
    `${input.venue}`,
    timeLine,
    priceLine,
    "",
    "出演:",
    ...input.performerNames.map((name) => `・${name}`),
    "",
    "（これはダミーの告知文です。次のステップでAIが生成します）",
  ]
    .filter((line, index, lines) => !(line === "" && lines[index - 1] === ""))
    .join("\n");

  return { x, instagram };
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

  const parsed = parseRequest(body);
  if (typeof parsed === "string") {
    return errorResponse(parsed, 400);
  }

  return NextResponse.json<ApiResponse<GenerateResult>>({
    success: true,
    data: buildDummyResult(parsed),
    error: null,
  });
}
