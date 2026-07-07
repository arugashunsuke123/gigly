"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import EventForm from "./EventForm";
import SourceTextInput from "./SourceTextInput";
import { INITIAL_FORM_DATA, type EventFormData } from "@/lib/types";

const PHASE_ORDER = ["paste", "confirm", "result"] as const;
type Phase = (typeof PHASE_ORDER)[number];

const PHASE_LABELS: Record<Phase, string> = {
  paste: "貼り付け",
  confirm: "確認",
  result: "完成",
};

function PhaseStepper({ currentIndex }: { currentIndex: number }) {
  return (
    <ol className="mb-8 flex items-center justify-center">
      {PHASE_ORDER.map((phase, index) => (
        <li key={phase} className="flex items-center">
          {index > 0 && (
            <span
              className={`mx-2 h-px w-8 ${
                index <= currentIndex ? "bg-orange-700" : "bg-stone-300"
              }`}
            />
          )}
          <span className="flex items-center gap-1.5">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${
                index < currentIndex
                  ? "bg-orange-700 text-white"
                  : index === currentIndex
                    ? "border-2 border-orange-700 bg-white text-orange-800"
                    : "border border-stone-300 bg-white text-stone-400"
              }`}
            >
              {index < currentIndex ? "✓" : index + 1}
            </span>
            <span
              className={`text-sm font-medium ${
                index === currentIndex ? "text-stone-900" : "text-stone-400"
              }`}
            >
              {PHASE_LABELS[phase]}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function SectionTitle({ step, children }: { step: number; children: string }) {
  return (
    <div className="mb-3">
      <p className="text-xs font-semibold tracking-[0.2em] text-orange-700">
        STEP {step}
      </p>
      <h2 className="mt-1 text-xl font-bold text-stone-900">{children}</h2>
    </div>
  );
}

function ResultCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <h3 className="text-base font-bold text-stone-900">{title}</h3>
      <p className="mt-3 whitespace-pre-wrap rounded-xl bg-stone-50 px-4 py-3 text-base leading-relaxed text-stone-600">
        {body}
      </p>
    </div>
  );
}

type Props = {
  userEmail: string;
};

export default function GeneratorApp({ userEmail }: Props) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("paste");
  const [sourceText, setSourceText] = useState("");
  const [formData, setFormData] = useState<EventFormData>(INITIAL_FORM_DATA);
  const confirmSectionRef = useRef<HTMLElement>(null);
  const resultSectionRef = useRef<HTMLElement>(null);

  const phaseIndex = PHASE_ORDER.indexOf(phase);

  useEffect(() => {
    if (phase === "confirm") {
      confirmSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    if (phase === "result") {
      resultSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [phase]);

  const handleExtract = () => {
    setPhase("confirm");
  };

  const handleGenerate = () => {
    setPhase("result");
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
  };

  return (
    <main className="mx-auto w-full max-w-lg px-4 py-6">
      <div className="mb-4 flex items-center justify-between text-sm text-stone-500">
        <span className="truncate">{userEmail}</span>
        <button
          type="button"
          onClick={handleLogout}
          className="ml-3 min-h-[44px] shrink-0 px-2 underline underline-offset-4 transition-colors hover:text-orange-800"
        >
          ログアウト
        </button>
      </div>

      <header className="mb-8 border-b border-stone-200 pb-6">
        <p className="text-xs font-semibold tracking-[0.25em] text-orange-700">
          LIVE INFO → SNS POST
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
          Gigly
        </h1>
        <p className="mt-1 text-base text-stone-600">ライブ告知文メーカー</p>
        <p className="mt-3 text-base leading-relaxed text-stone-600">
          文面を貼り付けるだけで、X用・Instagram用の告知文がすぐできます。
        </p>
        <p className="mt-3 inline-block rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-600">
          入力した情報は保存されません
        </p>
      </header>

      <PhaseStepper currentIndex={phaseIndex} />

      <section className="mb-8">
        <SectionTitle step={1}>文面を貼り付ける</SectionTitle>
        <SourceTextInput
          value={sourceText}
          onChange={setSourceText}
          onExtract={handleExtract}
        />
        {phase === "paste" && (
          <button
            type="button"
            onClick={() => setPhase("confirm")}
            className="mt-3 min-h-[44px] w-full text-base font-medium text-orange-800 underline underline-offset-4"
          >
            貼り付ける文面がない方は、手で入力する
          </button>
        )}
      </section>

      {phaseIndex >= 1 && (
        <section ref={confirmSectionRef} className="mb-8 scroll-mt-4">
          <SectionTitle step={2}>内容を確認する</SectionTitle>
          <p className="mb-3 text-sm leading-relaxed text-stone-600">
            読み取った内容が正しいか確認してください。間違いがあればここで直せます。
          </p>
          {sourceText.trim() !== "" && (
            <details className="mb-3 rounded-xl border border-stone-200 bg-white">
              <summary className="cursor-pointer list-none px-4 py-3 text-base font-medium text-orange-800">
                ▸ 貼り付けた文面をもう一度見る
              </summary>
              <p className="whitespace-pre-wrap border-t border-stone-200 px-4 py-3 text-base leading-relaxed text-stone-700">
                {sourceText}
              </p>
            </details>
          )}
          <EventForm
            value={formData}
            onChange={setFormData}
            onSubmit={handleGenerate}
          />
        </section>
      )}

      {phaseIndex >= 2 && (
        <section ref={resultSectionRef} className="mb-8 scroll-mt-4">
          <SectionTitle step={3}>できあがり</SectionTitle>
          <div className="flex flex-col gap-4">
            <ResultCard
              title="X（旧Twitter）用"
              body="ここにX用の告知文が表示されます。（AIとの接続は次のステップで行います）"
            />
            <ResultCard
              title="Instagram用"
              body="ここにInstagram用の告知文が表示されます。（AIとの接続は次のステップで行います）"
            />
          </div>
        </section>
      )}
    </main>
  );
}
