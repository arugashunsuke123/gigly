import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/guides";

const SITE_URL = "https://www.gigly-band.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/try`, priority: 0.9 },
    { url: `${SITE_URL}/guide`, priority: 0.8 },
    { url: `${SITE_URL}/privacy`, priority: 0.3 },
  ];

  const guidePages: MetadataRoute.Sitemap = GUIDES.map((guide) => ({
    url: `${SITE_URL}/guide/${guide.slug}`,
    lastModified: guide.publishedAt,
    priority: 0.7,
  }));

  return [...staticPages, ...guidePages];
}
