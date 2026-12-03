import type { MetadataRoute } from "next";
import { sitemapRoutes } from "@/config/site";
import { routing } from "@/i18n/routing";
import { localizedPath } from "@/lib/metadata";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const now = new Date();
  return sitemapRoutes.flatMap(({ key, priority }) =>
    routing.locales.map((locale) => ({
      url: `${base}${localizedPath(locale, key)}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((l) => [l, `${base}${localizedPath(l, key)}`]),
        ),
      },
    })),
  );
}
