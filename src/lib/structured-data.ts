import { getSiteUrl } from "./site-url";

/**
 * Organization JSON-LD. Intentionally limited to facts we can state truthfully:
 * no address, founding date, social profiles or ratings until they are real.
 */
export function organizationJsonLd(description: string) {
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "WIDDEI",
    url,
    logo: `${url}/brand/widdei-wordmark.svg`,
    description,
    slogan: "Intelligence Beyond Human Reach.",
    knowsAbout: [
      "Industrial inspection",
      "Occupational safety",
      "Computer vision",
      "Autonomous drones",
      "Robotics",
      "Artificial intelligence",
    ],
  };
}

export function websiteJsonLd(locale: string) {
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "WIDDEI",
    url: `${url}/${locale}`,
    inLanguage: locale === "tr" ? "tr-TR" : "en-US",
  };
}
