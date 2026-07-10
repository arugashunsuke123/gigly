import type { SupabaseClient } from "@supabase/supabase-js";
import type { PresetKey, StyleType, UserFormat } from "./types";

type FormatRow = {
  style_type: string;
  preset_key: string | null;
  x_example: string | null;
  instagram_example: string | null;
  reservation_link: string | null;
};

function rowToFormat(row: FormatRow): UserFormat {
  return {
    styleType: row.style_type as StyleType,
    presetKey: (row.preset_key as PresetKey | null) ?? null,
    xExample: row.x_example ?? "",
    instagramExample: row.instagram_example ?? "",
    reservationLink: row.reservation_link ?? "",
  };
}

export async function fetchFormat(
  supabase: SupabaseClient,
  userId: string,
): Promise<UserFormat | null> {
  const { data, error } = await supabase
    .from("formats")
    .select(
      "style_type, preset_key, x_example, instagram_example, reservation_link",
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`フォーマットの読み込みに失敗しました: ${error.code}`);
  }
  return data ? rowToFormat(data) : null;
}

export async function saveFormat(
  supabase: SupabaseClient,
  userId: string,
  format: UserFormat,
): Promise<void> {
  const { error } = await supabase.from("formats").upsert({
    user_id: userId,
    style_type: format.styleType,
    preset_key: format.presetKey,
    x_example: format.xExample,
    instagram_example: format.instagramExample,
    reservation_link: format.reservationLink,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error(`フォーマットの保存に失敗しました: ${error.code}`);
  }
}
