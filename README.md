# WIDDEI — Corporate Website

Interactive, bilingual (EN/TR) corporate website for **WIDDEI**, an industrial technology startup building
autonomous inspection drones (**WIDDEI Drone Systems**) and an AI computer-vision safety platform (**ISG360**).

> Slogan (temporary): _Intelligence Beyond Human Reach._

## Stack

| Area          | Choice                                                     |
| ------------- | ---------------------------------------------------------- |
| Framework     | Next.js 16.5 (App Router, Turbopack), React 19.3           |
| Language      | TypeScript 6.0 (strict)                                    |
| Styling       | Tailwind CSS 4.3 — tokens in `src/styles/tokens.css`       |
| Scroll motion | GSAP 3.15 + ScrollTrigger (`@gsap/react`)                  |
| Micro motion  | Motion 14 (menus, tab/demo transitions only)               |
| 3D            | Three.js 0.187, React Three Fiber 9.8, Drei 10.7           |
| i18n          | next-intl 4.16 (`/en`, `/tr`)                              |
| Validation    | Zod 4 (server-side contact form)                           |
| Icons         | Lucide React                                               |
| Quality       | ESLint 9 (next core-web-vitals + TS), Prettier, Playwright |

Version notes: TypeScript is pinned to 6.0.x and ESLint to 9.x because `typescript-eslint` (via
`eslint-config-next`) does not yet support TypeScript 7 and `eslint-plugin-react` does not yet support ESLint 10.

## Getting started

```bash
npm install          # also copies the Draco decoder into public/draco
cp .env.example .env.local
npm run dev          # http://localhost:3000 → redirects to /en or /tr
```

### Scripts

| Script                     | What it does                                              |
| -------------------------- | --------------------------------------------------------- |
| `npm run dev`              | Development server                                        |
| `npm run build` / `start`  | Production build / server                                 |
| `npm run typecheck`        | `next typegen` + `tsc --noEmit`                           |
| `npm run lint`             | ESLint                                                    |
| `npm run format`           | Prettier (with Tailwind class sorting)                    |
| `npm run test:e2e`         | Playwright (builds must exist: run `npm run build` first) |
| `npm run test:e2e:install` | Installs the Playwright Chromium browser                  |
| `npm run check`            | typecheck + lint + build                                  |

## Configuration (`.env.example`)

| Variable                                                   | Purpose                                                                                                      |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                                     | Canonical origin for canonical URLs, hreflang, sitemap, OG. **Set before building.**                         |
| `PLATFORM_LOGIN_URL`                                       | ISG360 login. When empty the "Platform Login" link is **not rendered**. Read at build time for static pages. |
| `CONTACT_PUBLIC_EMAIL`                                     | Optional e-mail shown on the contact page.                                                                   |
| `CONTACT_WEBHOOK_URL` / `CONTACT_WEBHOOK_TOKEN`            | Contact delivery option A: JSON POST to your backend / automation tool.                                      |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Contact delivery option B: Resend e-mail API.                                                                |

The contact form **never simulates success**. With no delivery configured it validates input on the server and
tells the visitor plainly that the message was not sent. All secrets are read only on the server.

## Deployment

**Vercel** — import the repository, set the environment variables above, deploy. No extra config needed.

**Docker** — standalone output is enabled automatically inside the image:

```bash
docker build -t widdei-web \
  --build-arg NEXT_PUBLIC_SITE_URL=https://www.example.com \
  --build-arg PLATFORM_LOGIN_URL= .
docker run -p 3000:3000 --env-file .env.production widdei-web
```

Runtime-only values (contact delivery secrets) can be passed with `--env-file`. Build-time values
(`NEXT_PUBLIC_SITE_URL`, `PLATFORM_LOGIN_URL`) require a rebuild to change because pages are statically generated.

## Project structure

```
src/
├── app/[locale]/           pages (server components), layout, metadata, OG image
│   └── contact/actions.ts  server action (validation + delivery)
├── components/
│   ├── layout/             Navbar (Products dropdown, mobile menu), Footer, LocaleSwitcher
│   ├── ui/                 Button, Wordmark, SectionHeader, StatusBadge, FeatureGrid, PageHero…
│   ├── sections/           Home scenes 01–09 and shared page sections
│   ├── animations/         GSAP primitives: Reveal, SplitHeading, Magnetic, Parallax, DrawPath
│   ├── three/              3D architecture (see docs/ARCHITECTURE.md)
│   └── demonstrations/     ISG360 vision demo, platform preview, ecosystem diagram, contact form
├── config/                 site + routes, env (server-only), theme mirror, asset registry
├── hooks/  lib/  types/
├── messages/               en.json, tr.json (all copy)
└── styles/                 tokens.css (design tokens), globals.css
tests/                      Playwright specs
docs/                       architecture + design system docs
```

## Replacing the concept drone with the real model

1. Export GLB/GLTF (Draco or Meshopt compression supported) to `public/models/widdei-drone.glb`.
2. In `src/config/assets.ts` set `enabled: true`, adjust `scale`, `rotation`, `position`.
3. Map node-name prefixes to parts in `partNodes` (frame, camera, sensors, processing, propulsion,
   communication). Exploded view, propeller spin and highlights keep working.
4. If the file is missing or fails to load, the procedural concept model is shown automatically.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

## Content integrity rules

- Both products are labelled **in development**; capabilities are phrased as designed / in development.
- The ISG360 demo is labelled **Interactive Technology Demonstration** — detections are hand-authored, not model output.
- Dashboard data is labelled **representative**. 3D drone is labelled **concept model**.
- Industries are **target sectors**, explicitly not customer references.
- No invented customers, certifications, patents, statistics, addresses, founding dates or social links.

## Testing status

`npm run typecheck`, `npm run lint`, `npm run build` and the Playwright suite (desktop + mobile Chromium:
all pages in both locales, navigation, demos, contact validation, no-WebGL fallback, reduced motion,
SEO endpoints, translation key parity) pass locally. Core Web Vitals have **not** been measured yet — run
Lighthouse / PageSpeed against a deployed URL before quoting numbers.
