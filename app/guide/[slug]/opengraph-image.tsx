import { ImageResponse } from "next/og";
import { findGuide, GUIDES } from "@/lib/guides";
import { loadNotoSansJP } from "@/lib/ogFont";

// コラム記事ごとのサムネイル（SNSシェア時のプレビュー画像・1200x630）
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const EYEBROW = "GIGLY COLUMN";
const BRAND_LINE = "Gigly — ライブ告知文メーカー";

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function GuideOgImage({ params }: Props) {
  const { slug } = await params;
  const guide = findGuide(slug);
  const title = guide?.title ?? "告知づくりのコラム";

  const fontData = await loadNotoSansJP(`${EYEBROW}${BRAND_LINE}${title}`);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f7f3ee",
          fontFamily: "NotoSansJP",
          padding: 72,
        }}
      >
        <div
          style={{
            fontSize: 30,
            letterSpacing: "0.3em",
            color: "#c2410c",
            fontWeight: 700,
          }}
        >
          {EYEBROW}
        </div>
        <div
          style={{
            fontSize: 60,
            fontWeight: 700,
            color: "#292524",
            lineHeight: 1.45,
            maxWidth: 1050,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: 30, color: "#57534e", fontWeight: 700 }}>
            {BRAND_LINE}
          </div>
          <div
            style={{
              width: 220,
              height: 12,
              borderRadius: 9999,
              backgroundColor: "#c2410c",
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "NotoSansJP", data: fontData, weight: 700, style: "normal" },
      ],
    },
  );
}
