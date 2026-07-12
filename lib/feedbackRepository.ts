import type { SupabaseClient } from "@supabase/supabase-js";

export const FEEDBACK_CATEGORIES = ["要望", "不具合", "その他"] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export const MAX_FEEDBACK_LENGTH = 2000;

export function isFeedbackCategory(value: string): value is FeedbackCategory {
  return (FEEDBACK_CATEGORIES as readonly string[]).includes(value);
}

/** 問い合わせを1件保存する（RLSにより本人名義のinsertのみ許可）。 */
export async function saveFeedback(
  supabase: SupabaseClient,
  userId: string,
  category: FeedbackCategory,
  message: string,
): Promise<void> {
  const { error } = await supabase.from("feedbacks").insert({
    user_id: userId,
    category,
    message,
  });
  if (error) {
    // ログに内容を残さないよう、エラーコードだけを伝える
    throw new Error(error.code ?? "insert_failed");
  }
}
