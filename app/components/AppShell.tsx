"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import FormatSetup from "./FormatSetup";
import GeneratorApp from "./GeneratorApp";
import HomeScreenGuide from "./HomeScreenGuide";
import type { UserFormat } from "@/lib/types";

type Props = {
  userEmail: string;
  initialFormat: UserFormat | null;
};

export default function AppShell({ userEmail, initialFormat }: Props) {
  const router = useRouter();
  const [format, setFormat] = useState<UserFormat | null>(initialFormat);
  const [isEditingFormat, setIsEditingFormat] = useState(false);

  const showsFormatSetup = format === null || isEditingFormat;

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
  };

  return (
    <main className="mx-auto w-full max-w-lg px-4 py-6">
      <div className="mb-6 flex items-center justify-between text-sm text-stone-500">
        <span className="truncate">{userEmail}</span>
        <div className="flex shrink-0 items-center gap-1">
          {!showsFormatSetup && (
            <button
              type="button"
              onClick={() => setIsEditingFormat(true)}
              className="min-h-[44px] px-2 underline underline-offset-4 transition-colors hover:text-orange-800"
            >
              型の設定
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[44px] px-2 underline underline-offset-4 transition-colors hover:text-orange-800"
          >
            ログアウト
          </button>
        </div>
      </div>

      {showsFormatSetup ? (
        <FormatSetup
          initialFormat={format}
          onSaved={(savedFormat) => {
            setFormat(savedFormat);
            setIsEditingFormat(false);
          }}
          onCancel={
            format !== null ? () => setIsEditingFormat(false) : undefined
          }
        />
      ) : (
        <GeneratorApp
          usualReservationLink={format?.reservationLink ?? ""}
          isXLimitEnabled={format?.xLimitEnabled ?? true}
        />
      )}

      <div className="mt-10">
        <HomeScreenGuide />
      </div>

      <p className="mt-6 border-t border-stone-200 pt-6 text-center">
        <Link
          href="/contact"
          className="inline-flex min-h-[44px] items-center text-sm text-stone-500 underline underline-offset-4 transition-colors hover:text-orange-800"
        >
          ご要望・お問い合わせ
        </Link>
      </p>
    </main>
  );
}
