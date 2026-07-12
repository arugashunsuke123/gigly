import type { SupabaseClient } from "@supabase/supabase-js";

// 1ユーザー1日あたりの利用上限（コスト防護。日本時間で日付が変わるとリセット）
export const GENERATE_DAILY_LIMIT = 10;
// 読み取りは失敗時のやり直しがあるため、生成より多めに確保する
export const EXTRACT_DAILY_LIMIT = 30;

export type UsageAction = "extract" | "generate";

export class UsageLimitCheckError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UsageLimitCheckError";
  }
}

/**
 * 利用回数を1消費し、上限以内なら true を返す。
 * カウントの実体は Supabase の RPC（supabase/usage_counts.sql）側で管理する。
 */
export async function consumeDailyUsage(
  supabase: SupabaseClient,
  action: UsageAction,
  limit: number,
): Promise<boolean> {
  const { data, error } = await supabase.rpc("increment_usage", {
    p_action: action,
    p_limit: limit,
  });
  if (error) {
    // エラー内容にユーザー入力は含まれない（RPC名とコードのみ）
    throw new UsageLimitCheckError(error.code ?? "rpc_failed");
  }
  return data === true;
}
