import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const now = new Date();

  return [
    { url: base, lastModified: now, priority: 1 },
    { url: `${base}/services`, lastModified: now, priority: 0.85 },
    { url: `${base}/work`, lastModified: now, priority: 0.85 },
    { url: `${base}/about`, lastModified: now, priority: 0.75 },
    { url: `${base}/contact`, lastModified: now, priority: 0.9 }
  ];
}
