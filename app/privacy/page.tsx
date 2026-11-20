import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "プライバシーポリシー | Gigly",
  description: "Gigly（ライブ告知文メーカー）のプライバシーポリシー",
};

const SECTIONS = [
  {
    title: "1. 取り扱う情報",
    body: [
      "Gigly は、サービスの提供のために次の情報を取り扱います。",
      "・アカウント情報: メールアドレス、または Google アカウントの基本情報（メールアドレス・プロフィール）。ログインのために保存します。",
      "・告知文の型: あなたが登録した過去の告知文（公開済みのもの）と、いつもの予約リンク。次回以降の生成に使うために保存します。",
      "・利用回数: 1日あたりの利用回数制限のため、「どの日に何回使ったか」の数字だけを記録します。",
      "・ログインなしのお試しの利用回数: 回数制限のため、接続元（IPアドレス）と日付から作った、元に戻せない符号と、その日の回数だけを記録します。IPアドレスそのものは保存しません。符号は日ごとに変わり、記録は7日ほどで消します。お試しで貼り付けた告知文（型）は、その回の生成に使うだけで保存しません。",
      "・お問い合わせ内容: お問い合わせフォームから送信された内容を保存します。",
    ],
  },
  {
    title: "2. イベント情報は保存しません",
    body: [
      "貼り付けた文面や確認フォームに入力したイベント情報（日程・会場・出演者・料金など）は、告知文の生成にのみ使われ、サーバーやデータベースには保存されません。生成が終わった時点で破棄されます。",
      "情報解禁前のイベントにも安心してご利用いただけるよう、「そもそも保存しない」設計にしています。",
    ],
  },
  {
    title: "3. 外部サービスへの送信",
    body: [
      "告知文の生成のため、入力されたイベント情報と告知文の型は Google の文章生成サービス（Gemini）に送信されます。送信された情報がモデルの学習に使われないプランで運用しています。",
      "このほか、ログイン・データ保存に Supabase、サイトの配信に Vercel を利用しています。",
      "取り扱う情報を第三者に販売・提供することはありません。",
    ],
  },
  {
    title: "4. Cookie について",
    body: [
      "ログイン状態を維持するために Cookie を使用します。広告や行動追跡のための Cookie は使用していません。",
    ],
  },
  {
    title: "5. 情報の削除",
    body: [
      "アカウントと保存された情報（告知文の型など）の削除を希望される場合は、お問い合わせフォームからご連絡ください。すみやかに対応します。",
    ],
  },
  {
    title: "6. ポリシーの変更",
    body: [
      "本ポリシーを変更する場合は、このページでお知らせします。",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-lg px-4 py-10">
      <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
        プライバシーポリシー
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-stone-600">
        Gigly（ライブ告知文メーカー）は、個人が運営するサービスです。
        お預かりする情報を最小限にすることを設計の原則としています。
      </p>

      <div className="mt-8 flex flex-col gap-8">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="text-lg font-bold text-stone-900">
              {section.title}
            </h2>
            {section.body.map((paragraph) => (
              <p
                key={paragraph}
                className="mt-2 text-sm leading-relaxed text-stone-700"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>

      <p className="mt-10 text-sm text-stone-500">制定日: 2026年7月13日</p>

      <p className="mt-8 border-t border-stone-200 pt-6 text-center">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-orange-700 underline underline-offset-4"
        >
          トップページへ戻る
        </Link>
      </p>
    </main>
  );
}
