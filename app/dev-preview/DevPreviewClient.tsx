"use client";

import { useState } from "react";
import FormatSetup from "../components/FormatSetup";
import GeneratorApp from "../components/GeneratorApp";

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
        <GeneratorApp usualReservationLink="https://ticket.example.com/very-long-reservation-page-url-for-layout-check" />
      ) : (
        <FormatSetup
          initialFormat={null}
          onSaved={() => setScreen("generator")}
        />
      )}
    </main>
  );
}
