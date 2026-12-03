# Technical Architecture

## Rendering model

- **Server components by default.** Pages, layout, footer, section headers and all copy render on the server
  (SSG for every page and locale via `generateStaticParams`). This keeps HTML crawlable and LCP text-based.
- **Client islands** only where interaction or animation is needed: navbar, GSAP primitives, 3D scenes,
  demonstrations, contact form.
- **Contact page** is rendered per request (`connection()`) so the integration notice reflects runtime config.
- `src/proxy.ts` (Next 16's renamed middleware) handles locale detection and `/en` · `/tr` prefixes.

## Internationalisation

- `src/i18n/routing.ts` — locales `en` (default) and `tr`, prefix always.
- All copy lives in `src/messages/{en,tr}.json`. Message keys are type-checked via `src/types/i18n.d.ts`
  (English is the source schema). `tests/i18n.spec.ts` asserts both files have identical keys.
- URL slugs are shared between locales (e.g. `/tr/drone-systems`) — simpler routing; localized slugs can be
  added later with next-intl `pathnames` without touching components.
- `lib/metadata.ts` builds title/description, canonical and hreflang (`en`, `tr`, `x-default`) per page.

## Animation architecture

| Concern                    | Tool                           | Where                                |
| -------------------------- | ------------------------------ | ------------------------------------ |
| Scroll reveals, text split | GSAP + ScrollTrigger           | `components/animations/*`            |
| Scroll → 3D progress       | ScrollTrigger → mutable ref    | `three/ScrollAnimationController.ts` |
| First-paint hero reveal    | CSS keyframes (`animate-rise`) | Hero, `SplitHeading trigger="mount"` |
| UI presence (menus, tabs)  | Motion `AnimatePresence`       | Navbar, demos                        |
| SVG flow lines             | SMIL `animateMotion`           | `EcosystemScene`                     |

Rules: one library per animation; scroll never triggers React re-renders per frame (progress is written to
refs and read in `useFrame`, telemetry text is written straight to DOM nodes).

**Pinned scenes** use CSS `position: sticky` inside a taller section (Inspection: 300svh, Engineering: 260svh)
instead of GSAP pin-spacers, so native scrolling, anchor links and mobile address-bar behaviour are untouched.

**Reduced motion** (`prefers-reduced-motion: reduce`): CSS variants collapse pinned sections from first paint
(`motion-reduce:h-auto`), GSAP reveals are skipped, 3D scenes render a static pose, auto-tours stop and
global CSS shortens transitions.

## 3D architecture (`src/components/three`)

| Component                         | Responsibility                                                                                                                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SceneController` (`SceneCanvas`) | WebGL lifecycle: lazy mount near viewport, unmount when far, `frameloop="never"` off-screen, DPR clamp per quality tier, `PerformanceMonitor` adaptive tier, WebGL detection, error boundary → fallback |
| `SceneFallback`                   | Static SVG concept drone (no WebGL / scene error)                                                                                                                                                       |
| `DroneModel`                      | Single entry for rendering the drone: GLB from registry or procedural fallback                                                                                                                          |
| `ProceduralDrone`                 | Low-poly concept airframe built from primitives, grouped into 6 parts                                                                                                                                   |
| `GLTFDrone`                       | Loads GLB (Draco/Meshopt), maps node names → parts for explode/spin                                                                                                                                     |
| `droneParts.ts`                   | Shared part contract: explode offsets, label anchors, easing                                                                                                                                            |
| `DroneLighting`                   | Key / rim / fill + local Lightformer environment (no CDN HDRs)                                                                                                                                          |
| `DroneCameraRig`                  | Pointer parallax (window-level) + scroll dolly, damped                                                                                                                                                  |
| `DroneScene`                      | Scene 01 hero                                                                                                                                                                                           |
| `FactoryScene`                    | Scene 03 facility, route spline, cinematic camera keys, zones                                                                                                                                           |
| `ScanEffect`                      | `ScanRings` floor pulses, `ScanFrustum` camera FOV pyramid with sweep plane                                                                                                                             |
| `DroneExplodedView`               | Scene 06 exploded view; projects part anchors to DOM callouts                                                                                                                                           |
| `ScrollAnimationController`       | `useScrollProgress()` bridge + `damp()` helper                                                                                                                                                          |
| `LazyScenes`                      | `next/dynamic` (ssr:false) entry points → Three.js loaded only when needed                                                                                                                              |
| `EcosystemScene`                  | Scene 07 system architecture, deliberately SVG (in `demonstrations/`) to avoid an extra WebGL context and stay accessible                                                                               |

### Performance measures

- Three.js / R3F are code-split and never part of the server bundle or first JS of non-3D pages.
- At most ~2 WebGL contexts alive on the home page (scenes mount within 60–100 % of viewport distance).
- DPR clamped: low `[1, 1.25]`, medium `[1, 1.5]`, high `[1, 1.75]`; initial tier from cores, memory,
  pointer type, Save-Data; refined at runtime.
- Low tier: no contact shadows, fewer segments/racks, no antialias.
- Materials/geometries created imperatively are disposed on unmount; R3F disposes JSX resources.
- Text-based LCP; fonts self-hosted by `next/font` with `display: swap` and `latin-ext` for Turkish.

### Lint note

`react-hooks/immutability` and `react-hooks/refs` (React Compiler rules) are disabled **only** for
`src/components/three/**`: mutating Three.js objects inside `useFrame` is the intended R3F pattern.

## Known third-party notice

R3F 9.8 still uses `THREE.Clock`, which three 0.187 marks as deprecated; a one-time console warning may
appear in development. It is not an error and will disappear when R3F switches to `THREE.Timer`.
