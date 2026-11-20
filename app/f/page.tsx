import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LandingPage from "../components/LandingPage";

// チラシの QR コード専用の入口（2026-11-20）。
// 中身はトップと同じ。アドレスだけ分けて、「チラシから来た人の数」をページごとの表示回数で数える。
// 検索には出さない（トップと同じ中身なので）。
export const metadata: Metadata = {
  robots: { index: false, follow: true },
  alternates: { canonical: "/" },
};

export default async function FlyerEntryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/");
  }

  return <LandingPage />;
}
