import { notFound } from "next/navigation";
import DevPreviewClient from "./DevPreviewClient";

// 開発環境専用のUI確認ページ。本番ビルドでは404を返す。
export default function DevPreviewPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }
  return <DevPreviewClient />;
}
