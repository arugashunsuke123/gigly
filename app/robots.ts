import type { MetadataRoute } from "next";

const SITE_URL = "https://gigly-teal.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // ログイン後の生成画面・APIは検索結果に出しても意味がないため除外
        disallow: ["/api/", "/auth/", "/dev-preview"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
