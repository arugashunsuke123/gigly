"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import EventForm from "./EventForm";
import SourceTextInput from "./SourceTextInput";
import FileSourceInput from "./FileSourceInput";
import {
  INITIAL_FORM_DATA,
  type ApiResponse,
  type EventFormData,
  type ExtractedEventData,
  type GenerateResult,
  type PresetKey,
} from "@/lib/types";

import { PERFORMERS_FALLBACK_TEXT } from "@/lib/xTextLimit";

const PHASE_ORDER = ["paste", "confirm", "result"] as const;
type Phase = (typeof PHASE_ORDER)[number];

const SOURCE_MODE_ORDER = ["text", "image"] as const;
type SourceMode = (typeof SOURCE_MODE_ORDER)[number];

const SOURCE_MODE_LABELS: Record<SourceMode, string> = {
  text: "文章を貼り付け",
  image: "画像・PDFを選ぶ",
};

const PHASE_LABELS: Record<Phase, string> = {
  paste: "貼り付け",
  confirm: "確認",
  result: "完成",
};

const NETWORK_ERROR_MESSAGE =
  "通信に失敗しました。電波の良いところで、もう一度お試しください。";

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

function SourceModeTabs({
  mode,
  onChange,
}: {
  mode: SourceMode;
  onChange: (mode: SourceMode) => void;
}) {
  return (
    <div className="mb-3 flex gap-2">
      {SOURCE_MODE_ORDER.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`min-h-[44px] flex-1 rounded-xl border px-3 text-sm font-semibold transition-colors ${
            mode === option
              ? "border-orange-700 bg-orange-700 text-white"
              : "border-stone-300 bg-white text-stone-600 hover:bg-stone-50"
          }`}
        >
          {SOURCE_MODE_LABELS[option]}
        </button>
      ))}
    </div>
  );
}

function ErrorNote({ message }: { message: string }) {
  return (
    <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
      {message}
    </p>
  );
}

const COPY_FEEDBACK_DURATION_MS = 2000;

// X の公式の「投稿画面をひらく」アドレス。文が入った状態でひらくだけで、投稿するのは本人。
// 自動投稿でも連携（OAuth）でもない。文はアドレスに入って X に渡る（Gigly のサーバーは通らない）。
const X_POST_INTENT_URL = "https://x.com/intent/post";

function buildXPostUrl(text: string): string {
  return `${X_POST_INTENT_URL}?text=${encodeURIComponent(text)}`;
}

type XPostMode = "button" | "loginHint";

function ResultCard({
  title,
  body,
  note,
  xPostMode,
}: {
  title: string;
  body: string;
  note?: string;
  /** X用のカードだけに渡す。"button"＝投稿画面をひらくボタン（ログインした人）、"loginHint"＝ログインの案内（お試し） */
  xPostMode?: XPostMode;
}) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(body);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      setCopyState("idle");
    }, COPY_FEEDBACK_DURATION_MS);
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-bold text-stone-900">{title}</h3>
        <button
          type="button"
          onClick={handleCopy}
          className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors ${
            copyState === "copied"
              ? "border-orange-700 bg-orange-700 text-white"
              : "border-orange-700 bg-white text-orange-800 hover:bg-orange-50"
          }`}
        >
          {copyState === "copied" ? "コピーしました" : "コピーする"}
        </button>
      </div>
      {copyState === "failed" && (
        <p className="mt-2 text-sm text-red-700">
          コピーできませんでした。文章を長押しして選択・コピーしてください。
        </p>
      )}
      <p className="mt-3 whitespace-pre-wrap [overflow-wrap:anywhere] rounded-xl bg-stone-50 px-4 py-3 text-base leading-relaxed text-stone-700">
        {body}
      </p>
      {note !== undefined && (
        <p className="mt-2 text-xs leading-relaxed text-stone-500">{note}</p>
      )}
      {xPostMode === "button" && (
        <div className="mt-4 border-t border-stone-200 pt-4">
          <a
            href={buildXPostUrl(body)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-stone-900 px-4 text-base font-bold text-white transition-colors hover:bg-stone-700"
          >
            Xの投稿画面をひらく
          </a>
          <p className="mt-2 text-xs leading-relaxed text-stone-500">
            この文が入った状態でXがひらきます。Xで投稿ボタンを押すまで、投稿はされません。まだ出さない告知は、「コピーする」で手元に置いておけます。
          </p>
        </div>
      )}
      {xPostMode === "loginHint" && (
        <p className="mt-4 border-t border-stone-200 pt-3 text-sm leading-relaxed text-stone-600">
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center font-medium text-orange-800 underline underline-offset-4"
          >
            ログインする
          </Link>
          と、型を保存できて、ここからXの投稿画面もそのままひらけます。
        </p>
      )}
    </div>
  );
}

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = (await response.json()) as ApiResponse<T>;
  if (!result.success || result.data === null) {
    throw new Error(result.error ?? NETWORK_ERROR_MESSAGE);
  }
  return result.data;
}

export default function GeneratorApp({
  usualReservationLink,
  isXLimitEnabled = true,
  guestPresetKey,
  guestFormatExample = "",
  hidesHeader = false,
}: {
  usualReservationLink: string;
  isXLimitEnabled?: boolean;
  /** ログインなしのお試しのときだけ渡す。選んだプリセットの型で生成する（文章の貼り付けのみ） */
  guestPresetKey?: PresetKey;
  /** お試しで貼った「自分の告知文（型）」。空でなければ、プリセットのかわりにこれを手本にする（保存しない） */
  guestFormatExample?: string;
  /** トップページに埋めこむときは、画面の上の見出しを出さない */
  hidesHeader?: boolean;
}) {
  const isGuest = guestPresetKey !== undefined;
  const [phase, setPhase] = useState<Phase>("paste");
  const [sourceMode, setSourceMode] = useState<SourceMode>("text");
  const [sourceText, setSourceText] = useState("");
  const [extractedFilePreview, setExtractedFilePreview] = useState<
    { kind: "image"; url: string } | { kind: "pdf"; fileName: string } | null
  >(null);
  const [formData, setFormData] = useState<EventFormData>(() => ({
    ...INITIAL_FORM_DATA,
    reservationLink: usualReservationLink,
  }));
  const [extractedReservationLink, setExtractedReservationLink] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");
  const [result, setResult] = useState<GenerateResult | null>(null);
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

  const applyExtracted = (extracted: ExtractedEventData) => {
    setExtractedReservationLink(extracted.reservationLink);
    setFormData({
      eventName: extracted.eventName,
      date: extracted.date,
      openTime: extracted.openTime,
      startTime: extracted.startTime,
      venue: extracted.venue,
      advanceTicketPrice: extracted.advanceTicketPrice,
      doorTicketPrice: extracted.doorTicketPrice,
      otherTicketInfo: extracted.otherTicketInfo,
      reservationLink:
        extracted.reservationLink !== ""
          ? extracted.reservationLink
          : usualReservationLink,
      performers:
        extracted.performerNames.length > 0
          ? extracted.performerNames.map((name, index) => ({
              id: `performer-extracted-${index + 1}`,
              name,
            }))
          : INITIAL_FORM_DATA.performers,
    });
    setPhase("confirm");
  };

  const handleExtract = async () => {
    setIsExtracting(true);
    setExtractError("");
    setExtractedFilePreview(null);
    try {
      const extracted = await postJson<ExtractedEventData>("/api/extract", {
        sourceText,
      });
      applyExtracted(extracted);
    } catch (error) {
      setExtractError(
        error instanceof Error ? error.message : NETWORK_ERROR_MESSAGE,
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleExtractFile = async (file: {
    mimeType: string;
    data: string;
    fileName?: string;
  }) => {
    setIsExtracting(true);
    setExtractError("");
    setSourceText("");
    try {
      const extracted = await postJson<ExtractedEventData>("/api/extract", {
        file: { mimeType: file.mimeType, data: file.data },
      });
      setExtractedFilePreview(
        file.mimeType === "application/pdf"
          ? { kind: "pdf", fileName: file.fileName ?? "" }
          : { kind: "image", url: `data:${file.mimeType};base64,${file.data}` },
      );
      applyExtracted(extracted);
    } catch (error) {
      setExtractError(
        error instanceof Error ? error.message : NETWORK_ERROR_MESSAGE,
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const validateForm = (): string => {
    if (formData.eventName.trim() === "") {
      return "イベント名を入力してください。";
    }
    if (formData.date.trim() === "") {
      return "日付を入力してください。";
    }
    if (formData.venue.trim() === "") {
      return "会場名を入力してください。";
    }
    return "";
  };

  const handleGenerate = async () => {
    const validationError = validateForm();
    if (validationError !== "") {
      setGenerateError(validationError);
      return;
    }

    setIsGenerating(true);
    setGenerateError("");
    try {
      const generated = await postJson<GenerateResult>("/api/generate", {
        eventName: formData.eventName,
        date: formData.date,
        openTime: formData.openTime,
        startTime: formData.startTime,
        venue: formData.venue,
        advanceTicketPrice: formData.advanceTicketPrice,
        doorTicketPrice: formData.doorTicketPrice,
        otherTicketInfo: formData.otherTicketInfo,
        reservationLink: formData.reservationLink.trim(),
        performerNames: formData.performers
          .map((performer) => performer.name.trim())
          .filter((name) => name !== ""),
        ...(isGuest ? { guestPresetKey, guestFormatExample } : {}),
      });
      setResult(generated);
      setPhase("result");
      resultSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      setGenerateError(
        error instanceof Error ? error.message : NETWORK_ERROR_MESSAGE,
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div>
      {!hidesHeader && (
        <header className="mb-8 border-b border-stone-200 pb-6">
          <p className="text-xs font-semibold tracking-[0.25em] text-orange-700">
            LIVE INFO → SNS POST
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
            Gigly
          </h1>
          <p className="mt-1 text-base text-stone-600">ライブ告知文メーカー</p>
          <p className="mt-3 text-base leading-relaxed text-stone-600">
            {isGuest
              ? "貼り付けた文面から、X用・Instagram用の告知文がすぐできます。"
              : "文面や画像・PDFから、X用・Instagram用の告知文がすぐできます。"}
          </p>
          <p className="mt-3 inline-block rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-600">
            入力した情報は保存されません
          </p>
        </header>
      )}

      <PhaseStepper currentIndex={phaseIndex} />

      <section className="mb-8">
        <SectionTitle step={1}>
          {isGuest ? "文面を貼り付ける" : "文面や画像を貼り付ける"}
        </SectionTitle>
        {!isGuest && (
          <SourceModeTabs mode={sourceMode} onChange={setSourceMode} />
        )}
        {isGuest || sourceMode === "text" ? (
          <SourceTextInput
            value={sourceText}
            onChange={setSourceText}
            onExtract={handleExtract}
            isExtracting={isExtracting}
          />
        ) : (
          <FileSourceInput
            onExtract={handleExtractFile}
            isExtracting={isExtracting}
          />
        )}
        {extractError !== "" && <ErrorNote message={extractError} />}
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
            <details className="group mb-3 rounded-xl border border-stone-200 bg-white">
              <summary className="cursor-pointer list-none px-4 py-3 text-base font-medium text-orange-800">
                <span className="mr-1 inline-block transition-transform group-open:rotate-90">
                  ▸
                </span>
                貼り付けた文面をもう一度見る
              </summary>
              <p className="whitespace-pre-wrap [overflow-wrap:anywhere] border-t border-stone-200 px-4 py-3 text-base leading-relaxed text-stone-700">
                {sourceText}
              </p>
            </details>
          )}
          {extractedFilePreview !== null && (
            <details className="group mb-3 rounded-xl border border-stone-200 bg-white">
              <summary className="cursor-pointer list-none px-4 py-3 text-base font-medium text-orange-800">
                <span className="mr-1 inline-block transition-transform group-open:rotate-90">
                  ▸
                </span>
                アップロードしたファイルをもう一度見る
              </summary>
              <div className="border-t border-stone-200 px-4 py-3">
                {extractedFilePreview.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element -- 端末内のデータURLプレビューのため next/image は不要
                  <img
                    src={extractedFilePreview.url}
                    alt="アップロードした画像"
                    className="max-h-64 w-full rounded-xl object-contain"
                  />
                ) : (
                  <p className="text-base text-stone-700">
                    選択したファイル: {extractedFilePreview.fileName}
                  </p>
                )}
              </div>
            </details>
          )}
          <EventForm
            value={formData}
            onChange={setFormData}
            onSubmit={handleGenerate}
            isGenerating={isGenerating}
            usualReservationLink={usualReservationLink}
            extractedReservationLink={extractedReservationLink}
          />
          {generateError !== "" && <ErrorNote message={generateError} />}
        </section>
      )}

      {phaseIndex >= 2 && result !== null && (
        <section ref={resultSectionRef} className="mb-8 scroll-mt-4">
          <SectionTitle step={3}>できあがり</SectionTitle>
          <div className="flex flex-col gap-4">
            <ResultCard
              title="X（旧Twitter）用"
              body={result.x}
              xPostMode={isGuest ? "loginHint" : "button"}
              note={
                !isXLimitEnabled
                  ? undefined
                  : result.x.includes(PERFORMERS_FALLBACK_TEXT)
                    ? `出演者が多くXの文字数制限を超えたため、出演者の並びを「${PERFORMERS_FALLBACK_TEXT}」に置き換えました。`
                    : `出演者が多くXの文字数制限（全角140字）を超える場合は、出演者の並びが自動で「${PERFORMERS_FALLBACK_TEXT}」に置き換わります。`
              }
            />
            <ResultCard title="Instagram用" body={result.instagram} />
          </div>
        </section>
      )}
    </div>
  );
}
