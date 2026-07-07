import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { ApiResponse, ExtractedEventData } from "@/lib/types";

const MAX_SOURCE_TEXT_LENGTH = 2000;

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

  const sourceText = (body as { sourceText?: unknown }).sourceText;
  if (typeof sourceText !== "string" || sourceText.trim() === "") {
    return errorResponse("文面を貼り付けてください。", 400);
  }
  if (sourceText.length > MAX_SOURCE_TEXT_LENGTH) {
    return errorResponse(
      `文面が長すぎます。${MAX_SOURCE_TEXT_LENGTH}文字以内にしてください。`,
      400,
    );
  }

  // ステップ6で Gemini による読み取りに差し替えるダミー応答
  const extracted: ExtractedEventData = {
    eventName: "ネオンナイト Vol.3",
    date: "2026-09-20",
    openTime: "17:30",
    startTime: "18:00",
    venue: "月あかりホール",
    advanceTicketPrice: "¥2,400",
    doorTicketPrice: "¥2,900",
    performerNames: ["ザ・ミッドナイツ", "青い彗星", "パレード楽団"],
  };

  return NextResponse.json<ApiResponse<ExtractedEventData>>({
    success: true,
    data: extracted,
    error: null,
  });
}
