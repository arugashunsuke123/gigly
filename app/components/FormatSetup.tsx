"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { saveFormat } from "@/lib/formatRepository";
import { PRESETS } from "@/lib/presets";
import type { PresetKey, UserFormat } from "@/lib/types";

type Selection = PresetKey | "custom";

type Props = {
  initialFormat: UserFormat | null;
  onSaved: (format: UserFormat) => void;
  onCancel?: () => void;
};

const textareaClassName =
  "mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base leading-relaxed placeholder:text-stone-400 focus:border-orange-700 focus:outline-none";

function initialSelection(format: UserFormat | null): Selection {
  if (!format) return "simple";
  if (format.styleType === "custom") return "custom";
  return format.presetKey ?? "simple";
}

export default function FormatSetup({
  initialFormat,
  onSaved,
  onCancel,
}: Props) {
  const [selection, setSelection] = useState<Selection>(
    initialSelection(initialFormat),
  );
  const [xExample, setXExample] = useState(initialFormat?.xExample ?? "");
  const [instagramExample, setInstagramExample] = useState(
    initialFormat?.instagramExample ?? "",
  );
  const [reservationLink, setReservationLink] = useState(
    initialFormat?.reservationLink ?? "",
  );
  const [xLimitEnabled, setXLimitEnabled] = useState(
    initialFormat?.xLimitEnabled ?? true,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isFirstSetup = initialFormat === null;

  const handleSave = async () => {
    if (
      selection === "custom" &&
      xExample.trim() === "" &&
      instagramExample.trim() === ""
    ) {
      setErrorMessage(
        "お手本にする告知文を、XかInstagramのどちらか1つ以上貼り付けてください。",
      );
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setErrorMessage(
          "ログインが切れています。ページを開き直してください。",
        );
        return;
      }

      const format: UserFormat =
        selection === "custom"
          ? {
              styleType: "custom",
              presetKey: null,
              xExample: xExample.trim(),
              instagramExample: instagramExample.trim(),
              reservationLink: reservationLink.trim(),
              xLimitEnabled,
            }
          : {
              styleType: "preset",
              presetKey: selection,
              xExample: "",
              instagramExample: "",
              reservationLink: reservationLink.trim(),
              xLimitEnabled,
            };

      await saveFormat(supabase, user.id, format);
      onSaved(format);
    } catch {
      setErrorMessage(
        "保存できませんでした。通信環境を確認して、もう一度お試しください。",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-[0.2em] text-orange-700">
          {isFirstSetup ? "はじめの設定" : "型の変更"}
        </p>
        <h2 className="mt-1 text-xl font-bold text-stone-900">
          告知文の「型」を選んでください
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          生成される告知文の雰囲気が決まります。あとからいつでも変更できます。
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {PRESETS.map((preset) => {
          const isSelected = selection === preset.key;
          return (
            <button
              key={preset.key}
              type="button"
              onClick={() => setSelection(preset.key)}
              className={`rounded-2xl border-2 bg-white p-4 text-left transition-colors ${
                isSelected
                  ? "border-orange-700 shadow-sm"
                  : "border-stone-200 hover:border-stone-300"
              }`}
            >
              <span className="flex items-center justify-between">
                <span className="text-base font-bold text-stone-900">
                  {preset.name}
                </span>
                {isSelected && (
                  <span className="rounded-full bg-orange-700 px-2.5 py-0.5 text-xs font-bold text-white">
                    選択中
                  </span>
                )}
              </span>
              <span className="mt-1 block text-sm text-stone-600">
                {preset.description}
              </span>
              {isSelected && (
                <span className="mt-3 block whitespace-pre-wrap rounded-xl bg-stone-50 px-3 py-2 text-sm leading-relaxed text-stone-600">
                  {preset.sample}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setSelection("custom")}
          className={`rounded-2xl border-2 bg-white p-4 text-left transition-colors ${
            selection === "custom"
              ? "border-orange-700 shadow-sm"
              : "border-stone-200 hover:border-stone-300"
          }`}
        >
          <span className="flex items-center justify-between gap-2">
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-base font-bold text-stone-900">
                自分の告知文をお手本にする
              </span>
              <span className="rounded-full border border-orange-300 bg-orange-50 px-2 py-0.5 text-xs font-bold text-orange-800">
                おすすめ
              </span>
            </span>
            {selection === "custom" && (
              <span className="shrink-0 rounded-full bg-orange-700 px-2.5 py-0.5 text-xs font-bold text-white">
                選択中
              </span>
            )}
          </span>
          <span className="mt-1 block text-sm text-stone-600">
            過去に投稿した告知文を貼り付けると、その口調や改行の癖に寄せて生成します。
          </span>
        </button>
      </div>

      {selection === "custom" && (
        <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-4">
          <p className="rounded-lg bg-orange-50 px-3 py-2 text-sm leading-relaxed text-orange-900">
            すでに公開済みの告知文を貼り付けてください。解禁前の情報は入れないでください。
          </p>
          <label className="mt-4 block">
            <span className="text-sm font-semibold text-stone-700">
              Xに投稿した告知文
            </span>
            <textarea
              value={xExample}
              onChange={(event) => setXExample(event.target.value)}
              rows={5}
              placeholder="過去にXへ投稿した告知文を、そのまま貼り付け"
              className={textareaClassName}
            />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-semibold text-stone-700">
              Instagramに投稿した告知文
            </span>
            <textarea
              value={instagramExample}
              onChange={(event) => setInstagramExample(event.target.value)}
              rows={7}
              placeholder="過去にInstagramへ投稿した告知文を、そのまま貼り付け"
              className={textareaClassName}
            />
          </label>
          <p className="mt-2 text-sm text-stone-500">
            どちらか1つだけでも大丈夫です。
          </p>
        </div>
      )}

      <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-4">
        <label className="block">
          <span className="text-sm font-semibold text-stone-700">
            いつもの予約リンク（あれば）
          </span>
          <input
            type="url"
            value={reservationLink}
            onChange={(event) => setReservationLink(event.target.value)}
            placeholder="例: https://ticket.example.com/your-page"
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base placeholder:text-stone-400 focus:border-orange-700 focus:outline-none"
          />
        </label>
        <p className="mt-2 text-sm leading-relaxed text-stone-500">
          毎回使っている予約フォームやチケットページのURL。登録しておくと、告知文をつくるときにワンタップで入れられます。
        </p>
      </div>

      <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-4">
        <label className="flex min-h-[44px] cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={xLimitEnabled}
            onChange={(event) => setXLimitEnabled(event.target.checked)}
            className="mt-0.5 h-6 w-6 shrink-0 accent-orange-700"
          />
          <span>
            <span className="block text-sm font-semibold text-stone-700">
              X用は文字数制限（全角140字）に収める
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-stone-500">
              制限を超えるときは、出演者の並びを「w/出演者多数（フライヤー参照）」に自動で置き換えます。長文投稿できるアカウント（X
              Premiumなど）の方はチェックを外してください。
            </span>
          </span>
        </label>
      </div>

      {errorMessage !== "" && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={isSaving}
        className="mt-5 min-h-[56px] w-full rounded-xl bg-orange-700 px-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-orange-800 disabled:bg-stone-300"
      >
        {isSaving
          ? "保存しています…"
          : isFirstSetup
            ? "この型ではじめる"
            : "この型に変更する"}
      </button>

      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="mt-3 min-h-[44px] w-full text-base font-medium text-stone-500 underline underline-offset-4 transition-colors hover:text-stone-700"
        >
          変更せずにもどる
        </button>
      )}
    </div>
  );
}
