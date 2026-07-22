import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findGuide, GUIDES } from "@/lib/guides";
import GuideFigureView from "../../components/GuideFigure";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (guide === null) {
    return { title: "コラム | Gigly" };
  }
  return {
    title: `${guide.title} | Gigly`,
    description: guide.description,
    openGraph: {
      title: guide.title,
      description: guide.description,
      type: "article",
    },
  };
}

export default async function GuideArticlePage({ params }: Props) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (guide === null) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-lg px-4 py-10">
      <p className="text-xs font-semibold tracking-[0.25em] text-orange-700">
        COLUMN
      </p>
      <h1 className="mt-2 text-2xl font-extrabold leading-snug tracking-tight text-stone-900">
        {guide.title}
      </h1>
      <p className="mt-3 text-xs text-stone-400">{guide.publishedAt}</p>

      <article className="mt-8 flex flex-col gap-8">
        {guide.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="border-l-4 border-orange-700 pl-3 text-lg font-bold text-stone-900">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 24)}
                className="mt-3 text-base leading-relaxed text-stone-700"
              >
                {paragraph}
              </p>
            ))}
            {section.figure !== undefined && (
              <GuideFigureView figure={section.figure} />
            )}
          </section>
        ))}
      </article>

      <div className="mt-12 rounded-2xl bg-stone-900 p-6 text-center">
        <p className="text-base font-bold text-white">
          告知文づくり、Giglyに任せてみませんか
        </p>
        <p className="mt-2 text-sm leading-relaxed text-stone-300">
          文面や画像・PDFから、X用・Instagram用の告知文ができあがります。無料です。
        </p>
        <Link
          href="/"
          className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-orange-700 px-4 text-base font-bold text-white transition-colors hover:bg-orange-600"
        >
          Giglyを使ってみる
        </Link>
      </div>

      <p className="mt-8 border-t border-stone-200 pt-6 text-center">
        <Link
          href="/guide"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-orange-700 underline underline-offset-4"
        >
          コラム一覧へ戻る
        </Link>
      </p>
    </main>
  );
}
