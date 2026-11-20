import { redirect } from "next/navigation";

// ログインなしのお試しは、トップページにそのまま置いた（2026-11-20）。
// 前に案内したアドレスが残っても開けるように、トップへ送る。
export default function TryPage() {
  redirect("/");
}
