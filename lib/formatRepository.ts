import type { SupabaseClient } from "@supabase/supabase-js";
import { isPresetKey } from "./presets";
import type { PresetKey, StyleType, UserFormat } from "./types";

type FormatRow = {
  style_type: string;
  preset_key: string | null;
  x_example: string | null;
  instagram_example: string | null;
  reservation_link: string | null;
  x_limit_enabled: boolean | null;
};

// 廃止済みのプリセットキーがDBに残っていた場合は「シンプル」として扱う
function toPresetKey(value: string | null): PresetKey | null {
  if (value === null) {
    return null;
  }
  return isPresetKey(value) ? value : "simple";
}

function rowToFormat(row: FormatRow): UserFormat {
  return {
    styleType: row.style_type as StyleType,
    presetKey: toPresetKey(row.preset_key),
    xExample: row.x_example ?? "",
    instagramExample: row.instagram_example ?? "",
    reservationLink: row.reservation_link ?? "",
    xLimitEnabled: row.x_limit_enabled ?? true,
  };
}

export async function fetchFormat(
  supabase: SupabaseClient,
  userId: string,
): Promise<UserFormat | null> {
  const { data, error } = await supabase
    .from("formats")
    .select(
      "style_type, preset_key, x_example, instagram_example, reservation_link, x_limit_enabled",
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
    x_limit_enabled: format.xLimitEnabled,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error(`フォーマットの保存に失敗しました: ${error.code}`);
  }
}
