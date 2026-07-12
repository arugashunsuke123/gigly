// LINE・Instagram などの「アプリ内ブラウザ」判定。
// アプリ内ブラウザでは Google ログイン（OAuth）が Google 側にブロックされるため、
// 外部ブラウザで開き直してもらう案内に使う。

export type InAppBrowserKind = "line" | "instagram" | "facebook" | "x";

export function detectInAppBrowser(
  userAgent: string,
): InAppBrowserKind | null {
  if (/ Line\//i.test(userAgent)) {
    return "line";
  }
  if (/Instagram/i.test(userAgent)) {
    return "instagram";
  }
  if (/FBAN|FBAV|FB_IAB/i.test(userAgent)) {
    return "facebook";
  }
  if (/TwitterAndroid|Twitter for iPhone/i.test(userAgent)) {
    return "x";
  }
  return null;
}

export const IN_APP_BROWSER_LABELS: Record<InAppBrowserKind, string> = {
  line: "LINE",
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X",
};

/** LINE 限定: このURLを開くと外部ブラウザ（Safari / Chrome）で開き直される */
export function buildLineExternalBrowserUrl(currentUrl: string): string {
  const url = new URL(currentUrl);
  url.searchParams.set("openExternalBrowser", "1");
  return url.toString();
}
