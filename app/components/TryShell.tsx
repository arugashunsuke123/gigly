"use client";

import { useState } from "react";
import Link from "next/link";
import GeneratorApp from "./GeneratorApp";
import { PRESETS } from "@/lib/presets";
import type { PresetKey } from "@/lib/types";

// ログインなしの「お試し」画面。プリセットの型を選んで、文章の貼り付けから告知文を作れる。
// 自分の型の登録・画像やPDFの読み取りは、ログインした人だけ。
export default function TryShell() {
  const [presetKey, setPresetKey] = useState<PresetKey>(PRESETS[0].key);

  return (
    <main className="mx-auto w-full max-w-lg px-4 py-6">
      <div className="mb-6 rounded-2xl border border-stone-200 bg-white p-4">
        <p className="text-sm font-bold text-stone-900">
          ログインなしのお試しです
        </p>
        <p className="mt-1 text-sm leading-relaxed text-stone-600">
          1日3回まで作れます。自分の型の登録と、画像・PDFの読み取りは、ログインすると使えます（無料）。
        </p>
        <Link
          href="/login"
          className="mt-2 inline-flex min-h-[44px] items-center text-sm font-medium text-orange-800 underline underline-offset-4"
        >
          ログインして使う
        </Link>
      </div>

      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold text-stone-700">
          告知文の型をえらぶ
        </p>
        <div className="flex gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => setPresetKey(preset.key)}
              aria-pressed={presetKey === preset.key}
              className={`min-h-[44px] flex-1 rounded-xl border px-3 py-2 text-left transition-colors ${
                presetKey === preset.key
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
      </div>

      <GeneratorApp usualReservationLink="" guestPresetKey={presetKey} />

      <p className="mt-10 border-t border-stone-200 pt-6 text-center">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center text-sm text-stone-500 underline underline-offset-4 transition-colors hover:text-orange-800"
        >
          Gigly のトップへ
        </Link>
      </p>
    </main>
  );
}
