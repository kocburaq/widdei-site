/**
 * Brand + navigation configuration. Anything that is not translated copy lives here.
 * The wordmark and slogans are temporary until the final brand identity is approved.
 */
export const siteConfig = {
  name: "WIDDEI",
  slogan: "Intelligence Beyond Human Reach.",
  alternativeMessages: [
    "Engineering the Future of Industrial Intelligence.",
    "Autonomous Inspection. Intelligent Safety.",
    "See Beyond Human Limits.",
    "One Ecosystem. Complete Visibility.",
  ],
} as const;

export const routes = {
  home: "/",
  drone: "/drone-systems",
  isg360: "/isg360",
  technology: "/technology",
  industries: "/industries",
  rnd: "/research-development",
  about: "/about",
  contact: "/contact",
} as const;

export type RouteKey = keyof typeof routes;
export type AppPathname = (typeof routes)[RouteKey];

/** Every page that should appear in the sitemap, in priority order. */
export const sitemapRoutes: { key: RouteKey; priority: number }[] = [
  { key: "home", priority: 1 },
  { key: "drone", priority: 0.9 },
  { key: "isg360", priority: 0.9 },
  { key: "technology", priority: 0.8 },
  { key: "industries", priority: 0.7 },
  { key: "rnd", priority: 0.6 },
  { key: "about", priority: 0.6 },
  { key: "contact", priority: 0.7 },
];

export const contactIntents = ["demo", "pilot", "contact"] as const;
export type ContactIntent = (typeof contactIntents)[number];
