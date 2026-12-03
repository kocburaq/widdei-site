"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import {
  createContext,
  Suspense,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { detectInitialQuality, dprForTier, isWebGLAvailable } from "@/lib/webgl";
import type { QualityTier } from "@/types/three";
import { SceneErrorBoundary } from "./SceneErrorBoundary";
import { SceneFallback } from "./SceneFallback";

interface SceneState {
  tier: QualityTier;
  reducedMotion: boolean;
  visible: boolean;
}

const SceneContext = createContext<SceneState>({
  tier: "medium",
  reducedMotion: false,
  visible: true,
});

/** Quality tier, reduced-motion flag and visibility for anything rendered inside a SceneCanvas. */
export function useSceneState() {
  return useContext(SceneContext);
}

const order: QualityTier[] = ["low", "medium", "high"];

interface SceneCanvasProps {
  children: ReactNode;
  className?: string;
  camera?: CanvasProps["camera"];
  /** Accessible description of the scene (canvas is decorative for AT otherwise). */
  label: string;
  fallbackMessage: string;
  /** Mount distance from the viewport; the canvas is unmounted beyond it to free the WebGL context. */
  mountMargin?: string;
}

/**
 * SceneController — the single place that owns WebGL lifecycle rules:
 *  • lazy-mounts the <Canvas> only near the viewport and unmounts it when far away
 *    (keeps at most ~2 live WebGL contexts on long pages);
 *  • pauses the render loop (frameloop="never") while off-screen;
 *  • clamps device-pixel-ratio by quality tier and adapts it at runtime;
 *  • falls back to a static illustration without WebGL or on any scene error.
 */
export function SceneCanvas({
  children,
  className,
  camera = { position: [0, 0.6, 5.2], fov: 35, near: 0.1, far: 100 },
  label,
  fallbackMessage,
  mountMargin = "60% 0px",
}: SceneCanvasProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const near = useInView(ref, { rootMargin: mountMargin });
  const visible = useInView(ref, { rootMargin: "0px" });
  const [support, setSupport] = useState<boolean | null>(null);
  const [tier, setTier] = useState<QualityTier>("medium");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Capability detection must run on the client after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupport(isWebGLAvailable());
    setTier(detectInitialQuality());
  }, []);

  const state = useMemo(() => ({ tier, reducedMotion, visible }), [tier, reducedMotion, visible]);
  const fallback = <SceneFallback message={fallbackMessage} />;
  const step = (dir: 1 | -1) =>
    setTier((t) => order[Math.min(order.length - 1, Math.max(0, order.indexOf(t) + dir))] ?? t);

  return (
    <div
      ref={ref}
      className={cn("relative h-full w-full", className)}
      role="img"
      aria-label={label}
    >
      {support === false || failed ? (
        fallback
      ) : support && near ? (
        <SceneErrorBoundary fallback={fallback} onError={() => setFailed(true)}>
          <SceneContext.Provider value={state}>
            <Canvas
              camera={camera}
              dpr={dprForTier[tier]}
              frameloop={visible ? "always" : "never"}
              gl={{
                antialias: tier !== "low",
                alpha: true,
                powerPreference: "high-performance",
                stencil: false,
              }}
              shadows={false}
              aria-hidden
              tabIndex={-1}
            >
              <PerformanceMonitor
                onIncline={() => step(1)}
                onDecline={() => step(-1)}
                flipflops={3}
                onFallback={() => setTier("low")}
              />
              <Suspense fallback={null}>{children}</Suspense>
            </Canvas>
          </SceneContext.Provider>
        </SceneErrorBoundary>
      ) : null}
    </div>
  );
}
