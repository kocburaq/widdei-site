import type { QualityTier } from "@/types/three";

let cachedSupport: boolean | null = null;

/** Detects WebGL2/WebGL support once per page load without leaking a context. */
export function isWebGLAvailable(): boolean {
  if (cachedSupport !== null) return cachedSupport;
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl2") as WebGL2RenderingContext | null) ??
      (canvas.getContext("webgl") as WebGLRenderingContext | null);
    cachedSupport = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cachedSupport = false;
  }
  return cachedSupport;
}

/** Initial quality guess; refined at runtime by drei's PerformanceMonitor. */
export function detectInitialQuality(): QualityTier {
  if (typeof window === "undefined") return "medium";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 768;
  const saveData =
    (nav as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

  if (saveData || cores <= 4 || memory <= 2 || (coarse && small)) return "low";
  if (coarse || cores <= 6 || memory <= 4) return "medium";
  return "high";
}

export const dprForTier: Record<QualityTier, [number, number]> = {
  low: [1, 1.25],
  medium: [1, 1.5],
  high: [1, 1.75],
};
