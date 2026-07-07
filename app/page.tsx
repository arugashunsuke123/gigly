import { createClient } from "@/lib/supabase/server";
import { fetchFormat } from "@/lib/formatRepository";
import AppShell from "./components/AppShell";
import LoginScreen from "./components/LoginScreen";
import type { UserFormat } from "@/lib/types";

type Props = {
  searchParams: Promise<{ login_error?: string }>;
};

export default async function Home({ searchParams }: Props) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const params = await searchParams;
    return <LoginScreen hasLoginError={params.login_error === "1"} />;
  }

  let initialFormat: UserFormat | null = null;
  try {
    initialFormat = await fetchFormat(supabase, user.id);
  } catch {
    // 読み込みに失敗した場合は未登録として扱い、初期設定画面を出す
    initialFormat = null;
  }

  return <AppShell userEmail={user.email ?? ""} initialFormat={initialFormat} />;
}
