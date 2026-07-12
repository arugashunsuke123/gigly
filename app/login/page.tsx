import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LoginScreen from "../components/LoginScreen";

type Props = {
  searchParams: Promise<{ login_error?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/");
  }

  const params = await searchParams;
  return <LoginScreen hasLoginError={params.login_error === "1"} />;
}
