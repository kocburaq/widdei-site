# Design System

Source of truth: `src/styles/tokens.css` (Tailwind v4 `@theme`). JS mirror for WebGL/SVG: `src/config/theme.ts`.

## Direction

Premium industrial technology · cinematic storytelling · minimalist engineering. Dark obsidian surfaces,
hairline rules instead of floating rounded cards, corner-bracket frames borrowed from technical drawings,
mono micro-labels for indices and telemetry, one accent colour (cyan) used sparingly.
Avoided: neon glows, heavy gradients, glassmorphism, rounded SaaS cards, game-HUD aesthetics, military cues.

## Colour

| Token        | Value               | Use                                  |
| ------------ | ------------------- | ------------------------------------ |
| `obsidian`   | `#080B10`           | page background                      |
| `obsidian-2` | `#0C1117`           | panels                               |
| `graphite`   | `#18212B`           | active / hover surfaces              |
| `line`       | `#1F2A36`           | hairlines                            |
| `titanium`   | `#BCC5CE`           | body text                            |
| `muted`      | `#8592A0`           | secondary text (≈6.2:1 on obsidian)  |
| `offwhite`   | `#F4F6F8`           | headings                             |
| `cyan`       | `#00B8E6`           | accent, focus ring, primary button   |
| `signal-*`   | green / amber / red | **status only** (detections, alerts) |

Chart series (dark surface, validated with the dataviz six-check script — lightness, chroma, CVD ΔE,
normal-vision ΔE, contrast all pass): `#00A3D1`, `#E76624`, `#9887EF`, `#D28E05`, fixed order.

## Typography

- Display: **Space Grotesk** (`font-display`) — `text-display-xl/lg/md` fluid clamp scales.
- Body: **Inter** (`font-sans`) — `text-lead` for intros.
- Technical: **JetBrains Mono** (`font-mono`) — `text-micro` uppercase tracking 0.14em.

## Spacing & layout

`--spacing-section` (fluid vertical rhythm), `--spacing-gutter`, `container-site` utility (88rem max).
Radii are near-zero (`--radius-xs/sm`) by intent.

## Components

`Button`/`ButtonLink` (primary, secondary, ghost), `SectionHeader` (index + label rule + split title),
`StatusBadge` (in development / planned / research / concept), `Disclaimer`, `FeatureGrid` (spec-sheet grid),
`PageHero`, `Wordmark` (temporary typographic logo — swap in one place).

## Motion

Ease `--ease-industrial` (`cubic-bezier(.2,.7,.1,1)`), GSAP default `power3.out`, 0.8s. Reveals lift 28px;
headlines mask-reveal per word. Everything respects `prefers-reduced-motion`.
