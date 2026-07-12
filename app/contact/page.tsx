import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ContactForm from "../components/ContactForm";

export default async function ContactPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto w-full max-w-lg px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
          お問い合わせ
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          ご要望・不具合の報告など、なんでもお送りください。
          今後の改善の参考にさせていただきます。
        </p>
      </div>

      <ContactForm userId={user.id} />

      <p className="mt-8 text-center">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-orange-700 underline underline-offset-4"
        >
          生成画面へ戻る
        </Link>
      </p>
    </main>
  );
}
