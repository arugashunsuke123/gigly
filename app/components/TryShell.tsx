"use client";

import { useState } from "react";
import Link from "next/link";
import GeneratorApp from "./GeneratorApp";
import { PRESETS } from "@/lib/presets";
import { GUEST_FORMAT_EXAMPLE_MAX_LENGTH } from "@/lib/guestLimits";
import type { PresetKey } from "@/lib/types";

type Selection = PresetKey | "custom";

// ログインなしの「お試し」。トップページにそのまま置く。
// 型は、プリセット（シンプル／ポップ）か、その場で貼った自分の告知文（保存しない）から選べる。
// 型の保存・画像やPDFの読み取り・Xの投稿画面をひらくボタンは、ログインした人だけ。
export default function TryShell() {
  const [selection, setSelection] = useState<Selection>(PRESETS[0].key);
  const [formatExample, setFormatExample] = useState("");

  const isCustom = selection === "custom";
  const trimmedExample = formatExample.trim();
  const usesCustomFormat = isCustom && trimmedExample !== "";
  const presetKey: PresetKey = isCustom ? PRESETS[0].key : selection;

  return (
    <div className="text-left">
      <div className="mb-6">
        <p className="mb-2 text-sm font-semibold text-stone-700">
          告知文の型をえらぶ
        </p>
        <div className="flex gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => setSelection(preset.key)}
              aria-pressed={selection === preset.key}
              className={`min-h-[44px] flex-1 rounded-xl border px-3 py-2 text-left transition-colors ${
                selection === preset.key
                  ? "border-orange-700 bg-orange-50"
                  : "border-stone-300 bg-white hover:bg-stone-50"
              }`}
            >
              <span className="block text-base font-bold text-stone-900">
                {preset.name}
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-stone-600">
                {preset.description}
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setSelection("custom")}
          aria-pressed={isCustom}
          className={`mt-2 min-h-[44px] w-full rounded-xl border px-3 py-2 text-left transition-colors ${
            isCustom
              ? "border-orange-700 bg-orange-50"
              : "border-stone-300 bg-white hover:bg-stone-50"
          }`}
        >
          <span className="block text-base font-bold text-stone-900">
            自分の告知文をお手本にする
          </span>
          <span className="mt-0.5 block text-xs leading-relaxed text-stone-600">
            前に投稿した告知文を貼ると、その書き方のまま作ります。
          </span>
        </button>

        {isCustom && (
          <div className="mt-2 rounded-xl border border-stone-200 bg-white p-4">
            <p className="rounded-lg bg-orange-50 px-3 py-2 text-sm leading-relaxed text-orange-900">
              すでに公開済みの告知文を貼り付けてください。解禁前の情報は入れないでください。
            </p>
            <label className="mt-3 block">
              <span className="text-sm font-semibold text-stone-700">
                前に投稿した告知文
              </span>
              <textarea
                value={formatExample}
                onChange={(event) => setFormatExample(event.target.value)}
                rows={6}
                maxLength={GUEST_FORMAT_EXAMPLE_MAX_LENGTH}
                placeholder="過去にXやInstagramへ投稿した告知文を、そのまま貼り付け"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base leading-relaxed text-stone-900 placeholder:text-stone-400 focus:border-orange-700 focus:outline-none"
              />
            </label>
            <p className="mt-2 text-xs leading-relaxed text-stone-500">
              ここに貼った型は、今回つくるときに使うだけで保存されません。空のままなら「シンプル」で作ります。
              <Link
                href="/login"
                className="font-medium text-orange-800 underline underline-offset-4"
              >
                ログイン
              </Link>
              すると型を保存できて、次からは貼らなくて済みます。
            </p>
          </div>
        )}
      </div>

      <GeneratorApp
        usualReservationLink=""
        guestPresetKey={presetKey}
        guestFormatExample={usesCustomFormat ? trimmedExample : ""}
        hidesHeader
      />

      <p className="mt-2 text-sm leading-relaxed text-stone-500">
        ログインなしでは1日3回まで作れます。型の保存と、画像・PDFの読み取りは、ログインすると使えます（無料）。
      </p>
    </div>
  );
}
