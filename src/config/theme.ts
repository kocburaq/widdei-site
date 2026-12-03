/**
 * Design tokens mirrored for JavaScript consumers (Three.js materials, SVG charts).
 * CSS source of truth: src/styles/tokens.css — keep values identical.
 */
export const colors = {
  obsidian: "#080b10",
  obsidian2: "#0c1117",
  graphite: "#18212b",
  graphite2: "#111821",
  steel: "#263240",
  line: "#1f2a36",
  titanium: "#bcc5ce",
  muted: "#8592a0",
  cyan: "#00b8e6",
  cyanSoft: "#5fd3f0",
  offwhite: "#f4f6f8",
  signalGreen: "#3ddc97",
  signalAmber: "#f2b33d",
  signalRed: "#ff5a5f",
} as const;

/**
 * Categorical chart palette for the dark surface (#0c1117), validated with the
 * dataviz six-checks script (lightness band, chroma, CVD ΔE, normal-vision ΔE, contrast).
 * Fixed order — assign by entity, never cycle. Signal colours stay reserved for status.
 */
export const chartSeries = ["#00a3d1", "#e76624", "#9887ef", "#d28e05"] as const;

export const motion = {
  ease: "power3.out",
  easeInOut: "power2.inOut",
  durationFast: 0.35,
  duration: 0.8,
  durationSlow: 1.2,
  stagger: 0.06,
} as const;
