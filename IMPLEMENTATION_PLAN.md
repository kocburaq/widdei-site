# WIDDEI Website — Implementation Plan & Status

## 1. Environment findings (start)

- Empty working directory; Node.js 24.19, npm 11.17, Windows 11.
- Package versions verified on npm at build time (Dec 2026); TypeScript 6.0 / ESLint 9 chosen for plugin compatibility.

## 2. Reference synthesis

Principles taken from the referenced sites (not copied):

| Reference                        | Principle applied                                                              |
| -------------------------------- | ------------------------------------------------------------------------------ |
| Apple                            | One idea per scene, huge type, scroll-linked product storytelling              |
| NVIDIA                           | Confident technology identity, dark surfaces, a single accent colour           |
| Skydio / Flyability / ANYbotics  | Product shown in its industrial context; inspection missions as narrative      |
| Boston Dynamics / Anduril        | Restraint, engineering precision, generous negative space (civil framing only) |
| GSAP showcase / Awwwards / Godly | Scrubbed scenes, mask text reveals, magnetic CTAs — used with restraint        |

## 3. Phases

| #   | Phase                                                                           | Status |
| --- | ------------------------------------------------------------------------------- | ------ |
| 1   | Architecture, versions, folder structure                                        | Done   |
| 2   | Design tokens (CSS + TS mirror), typography, palette                            | Done   |
| 3   | Next.js + next-intl + proxy, layouts, SEO routes                                | Done   |
| 4   | Navbar (Products dropdown, mobile menu, locale, login), footer                  | Done   |
| 5   | Home scenes 01–09                                                               | Done   |
| 6   | GSAP scroll system, sticky scenes, reduced motion                               | Done   |
| 7   | 3D: SceneController, procedural drone, factory, exploded view, fallback         | Done   |
| 8   | ISG360 vision demo + platform preview + ecosystem diagram                       | Done   |
| 9   | Inner pages: Drone Systems, ISG360, Technology, Industries, R&D, About, Contact | Done   |
| 10  | Contact server action + zod + delivery adapters                                 | Done   |
| 11  | Responsive pass (375 → 1440), overflow fixes                                    | Done   |
| 12  | typecheck / lint / build / Playwright (70 tests)                                | Done   |
| 13  | Docs                                                                            | Done   |

## 4. Assumptions (documented decisions)

1. Single domain with `/en` and `/tr` prefixes; English default; shared English slugs.
2. Contact delivery via webhook or Resend; none configured → honest "not sent" state.
3. Platform Login hidden until `PLATFORM_LOGIN_URL` is set (read at build time for static pages).
4. Ecosystem diagram implemented in SVG rather than WebGL (accessibility, no extra GPU context).
5. Scroll pinning via CSS sticky, not GSAP pin-spacers.
6. No external photos/models; all visuals procedural or hand-authored SVG (see ASSET_CREDITS.md).
7. Turkish copy is written natively for tone; product names, slogans and CTA headline stay in English as brand lines.

## 5. Open items / next steps

- Final logo → replace `Wordmark` + `src/app/icon.svg` + `public/brand/`.
- Real drone GLB → `src/config/assets.ts` (see README).
- Production domain → `NEXT_PUBLIC_SITE_URL`; then measure Core Web Vitals (Lighthouse / CrUX) — not yet measured.
- Contact delivery provider + privacy notice / KVKK text reviewed by counsel.
- Optional: localized Turkish URL slugs, Open Graph images per page, analytics (consent-aware).
- Optional: shared rate-limit store (in-memory limiter is per instance).
