"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  hasLoginError: boolean;
};

function GoogleLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export default function LoginScreen({ hasLoginError }: Props) {
  const [errorMessage, setErrorMessage] = useState(
    hasLoginError
      ? "ログインできませんでした。もう一度お試しください。"
      : "",
  );

  const handleLogin = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setErrorMessage("ログインできませんでした。もう一度お試しください。");
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-4 py-12">
      <div className="mb-10 text-center">
        <p className="text-xs font-semibold tracking-[0.25em] text-orange-700">
          LIVE INFO → SNS POST
        </p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-stone-900">
          Gigly
        </h1>
        <p className="mt-2 text-base text-stone-600">ライブ告知文メーカー</p>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <p className="text-base font-bold text-stone-900">
          はじめるには、Googleでログインしてください
        </p>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          大切なイベント情報を守るため、ログインした人だけが使えるようになっています。
        </p>
        <button
          type="button"
          onClick={handleLogin}
          className="mt-5 flex min-h-[52px] w-full items-center justify-center gap-3 rounded-xl border border-stone-300 bg-white px-4 text-base font-bold text-stone-800 transition-colors hover:bg-stone-50"
        >
          <GoogleLogo />
          Googleでログイン
        </button>
        {errorMessage !== "" && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {errorMessage}
          </p>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-stone-500">
        入力したイベント情報は告知文の生成にのみ使われ、保存されません。
      </p>
    </main>
  );
}
