import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TryShell from "../components/TryShell";

export const metadata: Metadata = {
  title: "ログインなしで試す | Gigly",
  description:
    "ログインなしで、ライブ告知文づくりを試せます。文面を貼り付けるだけで、X用・Instagram用の告知文ができあがります。入力したイベント情報は保存されません。",
};

// ログインなしの「お試し」。ログイン済みの人は、いつもの画面へ。
export default async function TryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/");
  }

  return <TryShell />;
}
