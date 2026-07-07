import { createClient } from "@/lib/supabase/server";
import GeneratorApp from "./components/GeneratorApp";
import LoginScreen from "./components/LoginScreen";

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

  return <GeneratorApp userEmail={user.email ?? ""} />;
}
