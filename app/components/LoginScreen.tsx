"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  buildLineExternalBrowserUrl,
  detectInAppBrowser,
  IN_APP_BROWSER_LABELS,
  type InAppBrowserKind,
} from "@/lib/inAppBrowser";

type Props = {
  hasLoginError: boolean;
};

type Mode = "login" | "signup";

const MIN_PASSWORD_LENGTH = 6;

const inputClassName =
  "mt-1.5 w-full min-h-[48px] rounded-xl border border-stone-300 bg-white px-4 py-3 text-base placeholder:text-stone-400 focus:border-orange-700 focus:outline-none";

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

function friendlyAuthError(message: string): string {
  if (message.includes("Invalid login credentials")) {
    return "メールアドレスかパスワードが違います。";
  }
  if (message.includes("Email not confirmed")) {
    return "確認メールのリンクをまだ開いていないようです。メールを確認してください。";
  }
  if (message.includes("already registered")) {
    return "このメールアドレスは登録済みです。「ログイン」に切り替えてください。";
  }
  return "うまくいきませんでした。もう一度お試しください。";
}

// サーバー描画時は null（バナーなし）、クライアントで判定結果に置き換わる
const subscribeNoop = () => () => {};
function useInAppBrowser(): InAppBrowserKind | null {
  return useSyncExternalStore(
    subscribeNoop,
    () => detectInAppBrowser(navigator.userAgent),
    () => null,
  );
}

function InAppBrowserNotice({ kind }: { kind: InAppBrowserKind }) {
  // このコンポーネントはクライアント判定後にしか描画されないので window に触れてよい
  const lineUrl =
    kind === "line" ? buildLineExternalBrowserUrl(window.location.href) : "";

  return (
    <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4">
      <p className="text-sm font-bold text-amber-900">
        {IN_APP_BROWSER_LABELS[kind]}のアプリ内ブラウザで開いています
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-amber-900">
        この画面では Google
        ログインが使えません（Googleの仕様です）。SafariやChromeで開き直すと、すべての機能が使えます。
      </p>
      {kind === "line" && lineUrl !== "" ? (
        <a
          href={lineUrl}
          className="mt-3 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-amber-600 px-4 text-base font-bold text-white transition-colors hover:bg-amber-700"
        >
          Safari / Chrome で開き直す
        </a>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-amber-800">
          画面の右上か右下にあるメニュー（「…」や共有ボタン）から「ブラウザで開く」を選んでください。
        </p>
      )}
      <p className="mt-2 text-sm leading-relaxed text-amber-800">
        このまま使う場合は、メールアドレスでの登録・ログインをご利用ください。
      </p>
    </div>
  );
}

export default function LoginScreen({ hasLoginError }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(
    hasLoginError ? "ログインできませんでした。もう一度お試しください。" : "",
  );
  const [infoMessage, setInfoMessage] = useState("");
  const inAppBrowser = useInAppBrowser();

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    setErrorMessage("");
    setInfoMessage("");
  };

  const validateInputs = (): string => {
    if (!email.includes("@")) {
      return "メールアドレスを正しく入力してください。";
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      return `パスワードは${MIN_PASSWORD_LENGTH}文字以上にしてください。`;
    }
    return "";
  };

  const handleEmailSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateInputs();
    if (validationError !== "") {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    setInfoMessage("");

    const supabase = createClient();

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      setIsSubmitting(false);
      if (error) {
        setErrorMessage(friendlyAuthError(error.message));
        return;
      }
      router.refresh();
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
      },
    });
    setIsSubmitting(false);
    if (error) {
      setErrorMessage(friendlyAuthError(error.message));
      return;
    }
    if (data.session) {
      router.refresh();
      return;
    }
    setInfoMessage(
      "確認メールを送りました。メールの中のリンクを開いてから、この画面で「ログイン」してください。",
    );
  };

  const handleGoogleLogin = async () => {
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

      {inAppBrowser !== null && <InAppBrowserNotice kind={inAppBrowser} />}

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`min-h-[44px] flex-1 rounded-lg text-base font-bold transition-colors ${
              mode === "login"
                ? "bg-white text-stone-900 shadow-sm"
                : "text-stone-500"
            }`}
          >
            ログイン
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`min-h-[44px] flex-1 rounded-lg text-base font-bold transition-colors ${
              mode === "signup"
                ? "bg-white text-stone-900 shadow-sm"
                : "text-stone-500"
            }`}
          >
            新規登録
          </button>
        </div>

        <form onSubmit={handleEmailSubmit} className="mt-5">
          <label className="block">
            <span className="text-sm font-semibold text-stone-700">
              メールアドレス
            </span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="例: mail@example.com"
              autoComplete="email"
              className={inputClassName}
            />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-semibold text-stone-700">
              パスワード
            </span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={`${MIN_PASSWORD_LENGTH}文字以上`}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              className={inputClassName}
            />
          </label>
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-5 min-h-[52px] w-full rounded-xl bg-orange-700 px-4 text-base font-bold text-white shadow-sm transition-colors hover:bg-orange-800 disabled:bg-stone-300"
          >
            {isSubmitting
              ? "少しお待ちください…"
              : mode === "login"
                ? "ログインする"
                : "登録してはじめる"}
          </button>
        </form>

        {errorMessage !== "" && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {errorMessage}
          </p>
        )}
        {infoMessage !== "" && (
          <p className="mt-4 rounded-lg bg-orange-50 px-3 py-2 text-sm leading-relaxed text-orange-900">
            {infoMessage}
          </p>
        )}

        {inAppBrowser === null && (
          <>
            <div className="mt-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-stone-200" />
              <span className="text-sm text-stone-400">または</span>
              <span className="h-px flex-1 bg-stone-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              className="mt-5 flex min-h-[52px] w-full items-center justify-center gap-3 rounded-xl border border-stone-300 bg-white px-4 text-base font-bold text-stone-800 transition-colors hover:bg-stone-50"
            >
              <GoogleLogo />
              Googleでログイン
            </button>
          </>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-stone-500">
        入力したイベント情報は告知文の生成にのみ使われ、保存されません。
      </p>

      <p className="mt-4 flex items-center justify-center gap-4 text-center">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-orange-700 underline underline-offset-4"
        >
          Giglyについて
        </Link>
        <Link
          href="/privacy"
          className="inline-flex min-h-[44px] items-center text-sm text-stone-500 underline underline-offset-4"
        >
          プライバシーポリシー
        </Link>
      </p>
    </main>
  );
}
