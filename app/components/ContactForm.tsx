"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  FEEDBACK_CATEGORIES,
  MAX_FEEDBACK_LENGTH,
  saveFeedback,
  type FeedbackCategory,
} from "@/lib/feedbackRepository";

type Props = {
  userId: string;
};

export default function ContactForm({ userId }: Props) {
  const [category, setCategory] = useState<FeedbackCategory>("要望");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = message.trim();
    if (trimmed === "") {
      setErrorMessage("内容を入力してください。");
      return;
    }
    if (trimmed.length > MAX_FEEDBACK_LENGTH) {
      setErrorMessage(
        `内容が長すぎます。${MAX_FEEDBACK_LENGTH}文字以内にしてください。`,
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const supabase = createClient();
      await saveFeedback(supabase, userId, category, trimmed);
      setIsDone(true);
    } catch {
      setErrorMessage(
        "送信できませんでした。少し時間をおいて、もう一度お試しください。",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isDone) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm">
        <p className="text-lg font-bold text-stone-900">送信しました</p>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          ありがとうございます！いただいた内容はサービスの改善に活かします。
        </p>
        <button
          type="button"
          onClick={() => {
            setIsDone(false);
            setMessage("");
          }}
          className="mt-5 min-h-[44px] px-3 text-sm font-semibold text-orange-700 underline underline-offset-4"
        >
          続けて送る
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
    >
      <fieldset>
        <legend className="text-sm font-semibold text-stone-700">種類</legend>
        <div className="mt-2 flex gap-2">
          {FEEDBACK_CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`min-h-[44px] flex-1 rounded-xl border text-base font-bold transition-colors ${
                category === item
                  ? "border-orange-700 bg-orange-50 text-orange-800"
                  : "border-stone-300 bg-white text-stone-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-5 block">
        <span className="text-sm font-semibold text-stone-700">
          内容（必須）
        </span>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={6}
          maxLength={MAX_FEEDBACK_LENGTH}
          placeholder="例: 生成した告知文をあとから見返せるようにしてほしい"
          className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base leading-relaxed placeholder:text-stone-400 focus:border-orange-700 focus:outline-none"
        />
      </label>

      {errorMessage !== "" && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-5 min-h-[52px] w-full rounded-xl bg-orange-700 px-4 text-base font-bold text-white shadow-sm transition-colors hover:bg-orange-800 disabled:bg-stone-300"
      >
        {isSubmitting ? "送信しています…" : "送信する"}
      </button>
    </form>
  );
}
