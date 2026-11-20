// サーバー専用モジュール。API Route からのみ import すること。
// ログインなしの「お試し」の回数制限。カウントの実体は Supabase の RPC（supabase/guest_usage.sql）。
import { createHmac } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PresetKey } from "./types";
import type { UsageAction } from "./usageLimit";

// お試しの上限（1つの接続元・1日あたり。日本時間で日付が変わるとリセット）
export const GUEST_GENERATE_DAILY_LIMIT = 3;
// 読み取りは失敗時のやり直しがあるため、生成より多めにする
export const GUEST_EXTRACT_DAILY_LIMIT = 6;
// お試し全体の上限（1日あたり）。ふつうの利用では当たらない高さ（ユーザー決定 2026-11-20）。
// 接続元を変えながら大量に使われても、費用がここで止まる（生成1回あたり約0.1円 → 最悪でも1日300円ほど）
export const GUEST_GENERATE_GLOBAL_DAILY_LIMIT = 3000;
export const GUEST_EXTRACT_GLOBAL_DAILY_LIMIT = 6000;

export const GUEST_PRESET_KEYS: PresetKey[] = ["simple", "pop"];

export class GuestUsageCheckError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GuestUsageCheckError";
  }
}

function todayInJapan(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo" }).format(
    new Date(),
  );
}

/**
 * 接続元（IPアドレス）と日付から、元に戻せない符号を作る。
 * IPアドレスそのものは保存もログ出力もしない。符号は日ごとに変わる。
 * 接続元が分からない・鍵がない場合は null（お試しは使わせない）。
 */
export function buildGuestKey(request: Request): string | null {
  const secret = process.env.GEMINI_API_KEY;
  if (!secret) {
    return null;
  }
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip =
    forwarded.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "";
  if (ip === "") {
    return null;
  }
  return createHmac("sha256", secret)
    .update(`guest:${todayInJapan()}:${ip}`)
    .digest("hex");
}

/**
 * お試しの利用回数を1消費し、1人分・全体分とも上限以内なら true を返す。
 * SQL が未実行などで RPC が失敗したら例外（呼び出し側は「使えない」として扱う）。
 */
export async function consumeGuestUsage(
  supabase: SupabaseClient,
  guestKey: string,
  action: UsageAction,
  limit: number,
  globalLimit: number,
): Promise<boolean> {
  const { data, error } = await supabase.rpc("increment_guest_usage", {
    p_key: guestKey,
    p_action: action,
    p_limit: limit,
    p_global_limit: globalLimit,
  });
  if (error) {
    // エラー内容にユーザー入力は含まれない（RPC名とコードのみ）
    throw new GuestUsageCheckError(error.code ?? "rpc_failed");
  }
  return data === true;
}
