import type { PresetKey } from "./types";

export type Preset = {
  key: PresetKey;
  name: string;
  description: string;
  sample: string;
};

export const PRESETS: Preset[] = [
  {
    key: "simple",
    name: "シンプル",
    description: "情報を整理して短く。飾らない定番の型。",
    sample: `【情報解禁】

2027年3月20日(土)
「ネオンナイト Vol.3」

月あかりホール

出演
Qoonelu
ザ・ミッドナイツ
青い彗星
パレード楽団

OPEN/START
17:30/18:00
ADV/DOOR
前売 2,400 / 当日 2,900

ご予約はこちらから
https://ticket.example.com/your-page`,
  },
  {
    key: "pop",
    name: "ポップ",
    description: "絵文字つきでにぎやか。パッと目を引く型。",
    sample: `【🔥情報解禁🔥】

🗓️2027年3月20日(土)
「ネオンナイト Vol.3」

📍月あかりホール

👥出演
Qoonelu
ザ・ミッドナイツ
青い彗星
パレード楽団

⏰OPEN/START
17:30/18:00
🎫ADV/DOOR
前売 2,400 / 当日 2,900

ご予約はこちらから
https://ticket.example.com/your-page`,
  },
];

export function isPresetKey(value: string): value is PresetKey {
  return PRESETS.some((preset) => preset.key === value);
}
