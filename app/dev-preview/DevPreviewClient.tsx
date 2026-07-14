"use client";

import { useState } from "react";
import FormatSetup from "../components/FormatSetup";
import GeneratorApp from "../components/GeneratorApp";
import AdCard from "../components/AdCard";
import { RESULT_SCREEN_AD } from "@/lib/ads";

type Screen = "generator" | "format";

export default function DevPreviewClient() {
  const [screen, setScreen] = useState<Screen>("generator");

  return (
    <main className="mx-auto w-full max-w-lg px-4 py-6">
      <div className="mb-4 flex gap-2 rounded-lg bg-amber-100 p-2 text-sm">
        <span className="font-bold text-amber-900">開発プレビュー:</span>
        <button
          type="button"
          onClick={() => setScreen("generator")}
          className={screen === "generator" ? "font-bold underline" : ""}
        >
          生成画面
        </button>
        <button
          type="button"
          onClick={() => setScreen("format")}
          className={screen === "format" ? "font-bold underline" : ""}
        >
          型の設定
        </button>
      </div>

      {screen === "generator" ? (
        <>
          <GeneratorApp usualReservationLink="https://ticket.example.com/very-long-reservation-page-url-for-layout-check" />
          {/* 結果画面に出る広告カードのレイアウト確認用 */}
          <div className="mt-8 border-t border-dashed border-amber-400 pt-4">
            <p className="mb-2 text-xs font-bold text-amber-700">
              広告カードプレビュー（結果画面の一番下に表示される）
            </p>
            <AdCard ad={RESULT_SCREEN_AD} />
          </div>
        </>
      ) : (
        <FormatSetup
          initialFormat={null}
          onSaved={() => setScreen("generator")}
        />
      )}
    </main>
  );
}
