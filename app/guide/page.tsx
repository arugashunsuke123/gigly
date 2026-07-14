import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "コラム | Gigly",
  description:
    "ライブ告知文の書き方、Xの文字数制限との付き合い方、解禁前情報の扱い方など、バンドマン・イベント主催者向けの実用コラム。",
};

export default function GuideListPage() {
  return (
    <main className="mx-auto w-full max-w-lg px-4 py-10">
      <div className="text-center">
        <p className="text-xs font-semibold tracking-[0.25em] text-orange-700">
          COLUMN
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-stone-900">
          告知づくりのコラム
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600">
          ライブ告知文の書き方や、SNSごとのコツをまとめています。
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        {GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guide/${guide.slug}`}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-colors hover:border-orange-700"
          >
            <h2 className="text-base font-bold leading-relaxed text-stone-900">
              {guide.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              {guide.description}
            </p>
            <p className="mt-3 text-xs text-stone-400">{guide.publishedAt}</p>
          </Link>
        ))}
      </div>

      <p className="mt-10 border-t border-stone-200 pt-6 text-center">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-orange-700 underline underline-offset-4"
        >
          Gigly のトップへ戻る
        </Link>
      </p>
    </main>
  );
}
