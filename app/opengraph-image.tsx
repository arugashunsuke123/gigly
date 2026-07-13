import { ImageResponse } from "next/og";

// SNSでリンクを共有したときに出るプレビュー画像（OGP・1200x630）
export const alt = "Gigly — 文面を貼るだけで、ライブ告知文ができあがる";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const HEADLINE = "文面を貼るだけで、";
const HEADLINE2 = "ライブ告知文ができあがる。";
const SUBTITLE = "ライブ告知文メーカー";
const FOOTER = "入力したイベント情報は保存されません";
const EYEBROW = "LIVE INFO → SNS POST";

// 使う文字だけを含む日本語フォントを Google Fonts から取得する
async function loadNotoSansJP(text: string): Promise<ArrayBuffer> {
  const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&text=${encodeURIComponent(text)}`;
  const cssResponse = await fetch(cssUrl);
  if (!cssResponse.ok) {
    throw new Error("font css fetch failed");
  }
  const css = await cssResponse.text();
  const fontUrlMatch = css.match(
    /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/,
  );
  if (fontUrlMatch === null) {
    throw new Error("font url not found in css");
  }
  const fontResponse = await fetch(fontUrlMatch[1]);
  if (!fontResponse.ok) {
    throw new Error("font file fetch failed");
  }
  return fontResponse.arrayBuffer();
}

export default async function OpengraphImage() {
  const fontData = await loadNotoSansJP(
    `${HEADLINE}${HEADLINE2}${SUBTITLE}${FOOTER}${EYEBROW}Gigly`,
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f7f3ee",
          fontFamily: "NotoSansJP",
        }}
      >
        <div
          style={{
            fontSize: 28,
            letterSpacing: "0.3em",
            color: "#c2410c",
            fontWeight: 700,
          }}
        >
          {EYEBROW}
        </div>
        <div
          style={{
            marginTop: 16,
            fontSize: 120,
            fontWeight: 700,
            color: "#292524",
          }}
        >
          Gigly
        </div>
        <div style={{ marginTop: 4, fontSize: 32, color: "#57534e" }}>
          {SUBTITLE}
        </div>
        <div
          style={{
            marginTop: 48,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            fontSize: 44,
            fontWeight: 700,
            color: "#292524",
            lineHeight: 1.5,
          }}
        >
          <div>{HEADLINE}</div>
          <div>{HEADLINE2}</div>
        </div>
        <div
          style={{
            marginTop: 48,
            padding: "14px 36px",
            borderRadius: 9999,
            backgroundColor: "#c2410c",
            color: "#ffffff",
            fontSize: 26,
            fontWeight: 700,
          }}
        >
          {FOOTER}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "NotoSansJP",
          data: fontData,
          weight: 700,
          style: "normal",
        },
      ],
    },
  );
}
