import Link from "next/link";
import TryShell from "./TryShell";
import HomeScreenGuide from "./HomeScreenGuide";

const STEPS = [
  {
    number: "1",
    title: "貼り付ける",
    description: "主催者からもらった日程や出演者の文面を、そのまま貼り付け。",
  },
  {
    number: "2",
    title: "確認する",
    description: "日付・会場・出演者を自動で読み取り。目で見て直すだけ。",
  },
  {
    number: "3",
    title: "できあがり",
    description: "X用とInstagram用の告知文が完成。コピーして投稿するだけ。",
  },
];

const FEATURES = [
  {
    title: "XとInstagramに出し分け",
    description:
      "短くまとめたX用と、読みやすく改行したInstagram用。それぞれに合わせた2種類を一度に作ります。",
  },
  {
    title: "コピーしてすぐ投稿",
    description:
      "できあがった文面はボタンひとつでコピー。あとは貼り付けて投稿するだけです。",
  },
];

function CtaButton({ label }: { label: string }) {
  return (
    <Link
      href="/login"
      className="flex min-h-[52px] w-full items-center justify-center rounded-xl bg-orange-700 px-6 text-base font-bold text-white shadow-sm transition-colors hover:bg-orange-800"
    >
      {label}
    </Link>
  );
}

function SamplePreview() {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 text-left shadow-sm">
      <p className="text-xs font-semibold tracking-wide text-stone-400">
        できあがりのイメージ（架空のイベントです）
      </p>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-stone-700">
        {`【🔥情報解禁🔥】

🗓️2027年3月20日(土)
「ネオンナイト Vol.3」

📍月あかりホール

👥出演
ザ・ミッドナイツ
青い彗星
パレード楽団

⏰OPEN/START 17:30/18:00
🎫前売 2,400 / 当日 2,900`}
      </p>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="mx-auto w-full max-w-lg px-4 py-12">
      <section className="text-center">
        <p className="text-xs font-semibold tracking-[0.25em] text-orange-700">
          LIVE INFO → SNS POST
        </p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-stone-900">
          Gigly
        </h1>
        <p className="mt-2 text-base text-stone-600">ライブ告知文メーカー</p>

        <h2 className="mt-8 text-2xl font-bold leading-snug text-stone-900">
          文面や画像を貼るだけで、
          <br />
          ライブ告知文ができあがる。
        </h2>
        <p className="mt-4 text-base leading-relaxed text-stone-600">
          主催者からもらったメッセージや画像・PDFを読み込ませると、X用とInstagram用の告知文をその場で作成。
          毎回の書き分けは、もう手打ちしなくて大丈夫。
        </p>

        <div className="mt-6">
          <p className="inline-flex items-center rounded-full bg-orange-100 px-4 py-2 text-sm font-bold text-orange-900">
            入力したイベント情報は保存されません
          </p>
          <p className="mt-3 text-sm text-stone-500">
            ログインなしで、このまま下で試せます
          </p>
        </div>
      </section>

      <section className="mt-8 border-t border-stone-200 pt-6">
        <TryShell />
      </section>

      <section className="mt-8 text-center">
        <CtaButton label="ログインして使う" />
        <p className="mt-3 text-sm leading-relaxed text-stone-500">
          無料です（Googleアカウントですぐ始められます）。
          <br />
          型の保存・画像やPDFの読み取り・Xの投稿画面をひらくボタンが使えます。
        </p>
      </section>

      <section className="mt-12 rounded-2xl border-2 border-orange-700 bg-white p-6">
        <p className="text-center text-xs font-semibold tracking-[0.25em] text-orange-700">
          YOUR FORMAT
        </p>
        <h2 className="mt-2 text-center text-xl font-bold leading-snug text-stone-900">
          あなたの「いつもの告知」、
          <br />
          そのまま出てきます
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-stone-600">
          過去に投稿した告知文を貼り付けて「自分の型」として登録すると、以降はずっとその型に沿って生成されます。書き出しの一言、改行の癖、項目の並び
          — 毎回のこだわりはそのままに、作る手間だけがなくなります。
        </p>
        <div className="mt-5 flex flex-col items-center gap-1.5">
          <div className="w-full rounded-xl bg-stone-100 px-4 py-3 text-center text-sm font-semibold text-stone-700">
            いつもの告知文を貼り付けて登録
          </div>
          <span aria-hidden="true" className="text-lg font-bold text-orange-700">
            ↓
          </span>
          <div className="w-full rounded-xl bg-orange-50 px-4 py-3 text-center text-sm font-bold text-orange-900">
            次からは、いつもの型で自動生成
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-stone-500">
          型づくりが面倒な方は、プリセット（シンプル／ポップ）から選ぶだけでもOK。あとから何度でも変更できます。
        </p>
      </section>

      <section className="mt-10">
        <SamplePreview />
      </section>

      <section className="mt-10 rounded-2xl bg-stone-900 p-6">
        <h2 className="text-center text-lg font-bold text-white">
          解禁前の情報も、安心。
        </h2>
        <p className="mt-2 text-center text-sm leading-relaxed text-stone-300">
          Giglyは「入力した情報を保存しない」設計です。
        </p>
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-stone-200">
          <li className="flex gap-2">
            <span className="font-bold text-orange-400">✓</span>
            入力したイベント情報は、どこにも保存されません
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-orange-400">✓</span>
            使われるのは告知文の生成、その一度きりです
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-orange-400">✓</span>
            だから情報解禁前の告知づくりにも安心して使えます
          </li>
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="text-center text-xl font-bold text-stone-900">
          使い方は3ステップ
        </h2>
        <ol className="mt-6 space-y-4">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-700 text-base font-bold text-white">
                {step.number}
              </span>
              <span>
                <span className="block text-base font-bold text-stone-900">
                  {step.title}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-stone-600">
                  {step.description}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <h2 className="text-center text-xl font-bold text-stone-900">
          Giglyのいいところ
        </h2>
        <div className="mt-6 space-y-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <h3 className="text-base font-bold text-stone-900">
                {feature.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <CtaButton label="無料ではじめる" />
      </section>

      <section className="mt-8">
        <HomeScreenGuide />
      </section>

      <footer className="mt-12 border-t border-stone-200 pt-6 text-center">
        <p className="text-sm text-stone-400">Gigly — ライブ告知文メーカー</p>
        <p className="mt-2 flex flex-wrap items-center justify-center gap-x-4">
          <Link
            href="/guide"
            className="inline-flex min-h-[44px] items-center text-sm text-stone-500 underline underline-offset-4 transition-colors hover:text-orange-800"
          >
            コラム
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[44px] items-center text-sm text-stone-500 underline underline-offset-4 transition-colors hover:text-orange-800"
          >
            ご要望・お問い合わせ
          </Link>
          <Link
            href="/privacy"
            className="inline-flex min-h-[44px] items-center text-sm text-stone-500 underline underline-offset-4 transition-colors hover:text-orange-800"
          >
            プライバシーポリシー
          </Link>
          <a
            href="https://x.com/Gigly_jp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center text-sm text-stone-500 underline underline-offset-4 transition-colors hover:text-orange-800"
          >
            X: @Gigly_jp
          </a>
          <a
            href="https://www.instagram.com/gigly_jp/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center text-sm text-stone-500 underline underline-offset-4 transition-colors hover:text-orange-800"
          >
            Instagram: @gigly_jp
          </a>
        </p>
      </footer>
    </main>
  );
}
