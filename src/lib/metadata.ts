import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routes, type RouteKey } from "@/config/site";
import { routing, type Locale } from "@/i18n/routing";
import { getSiteUrl } from "./site-url";

type MetaKey =
  "home" | "drone" | "isg360" | "technology" | "industries" | "rnd" | "about" | "contact";

export function localizedPath(locale: Locale, key: RouteKey): string {
  const path = routes[key];
  return `/${locale}${path === "/" ? "" : path}`;
}

/** Canonical + hreflang alternates for a route. */
export function alternatesFor(locale: Locale, key: RouteKey): Metadata["alternates"] {
  const base = getSiteUrl();
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = `${base}${localizedPath(l, key)}`;
  languages["x-default"] = `${base}${localizedPath(routing.defaultLocale, key)}`;
  return { canonical: `${base}${localizedPath(locale, key)}`, languages };
}

/** Page metadata built from translation files: title, description, canonical, OG, Twitter. */
export async function buildPageMetadata(
  locale: Locale,
  key: RouteKey,
  metaKey: MetaKey = key as MetaKey,
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta" });
  const title = t(`${metaKey}.title`);
  const description = t(`${metaKey}.description`);
  const url = `${getSiteUrl()}${localizedPath(locale, key)}`;

  return {
    title: key === "home" ? { absolute: title } : title,
    description,
    alternates: alternatesFor(locale, key),
    openGraph: {
      type: "website",
      siteName: "WIDDEI",
      title,
      description,
      url,
      locale: locale === "tr" ? "tr_TR" : "en_US",
      alternateLocale: locale === "tr" ? ["en_US"] : ["tr_TR"],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
