import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://www.gigly-band.com";
const SITE_TITLE = "Gigly — ライブ告知文メーカー";
const SITE_DESCRIPTION =
  "文面や画像・PDFを貼るだけで、X用・Instagram用のライブ告知文ができあがる。入力したイベント情報は保存されないので、解禁前の告知づくりにも安心。";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "Gigly",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  verification: {
    google: "kWMMPP8etqyKkvOgml2wLfFOcjJ_v-zB_5KIyG5anUo",
  },
};

// Google検索の「サイト名」に「Vercel」ではなく「Gigly」を表示させるための構造化データ
// https://developers.google.com/search/docs/appearance/site-names
const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Gigly",
  alternateName: "ライブ告知文メーカー Gigly",
  url: SITE_URL,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_JSON_LD) }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
