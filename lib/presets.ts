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

2026年9月20日(土)
「ネオンナイト Vol.3」

月あかりホール

出演
w/
ザ・ミッドナイツ
青い彗星
パレード楽団

OPEN/START
17:30/18:00
ADV/DOOR
前売 2,400 / 当日 2,900

ご予約こちらから
https://ticket.example.com/your-page`,
  },
  {
    key: "lively",
    name: "にぎやか",
    description: "勢いと熱量を伝える。ライブの高揚感が出る型。",
    sample: `ついに今週末!!
9/20(土)「ネオンナイト Vol.3」@月あかりホール!

ザ・ミッドナイツ / 青い彗星 / パレード楽団
最高のメンツが揃いました。

OPEN 17:30 / START 18:00
前売¥2,400 当日¥2,900

会場で待ってます!!`,
  },
  {
    key: "polite",
    name: "ていねい",
    description: "丁寧な言葉づかい。ハコや主催の公式告知向けの型。",
    sample: `9月20日(土)、月あかりホールにて「ネオンナイト Vol.3」を開催いたします。

出演はザ・ミッドナイツ、青い彗星、パレード楽団の3組です。

開場 17:30 / 開演 18:00
前売 2,400円 / 当日 2,900円

皆さまのご来場を心よりお待ちしております。`,
  },
];
