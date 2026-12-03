"use client";

import { useEffect, useRef, type RefObject } from "react";
import { ScrollTrigger, useGSAP } from "@/components/animations/gsap";
import type { ProgressRef } from "@/types/three";

interface ScrollProgressOptions {
  start?: string;
  end?: string;
  /** Called on every update with 0‥1 progress (keep it cheap; no React state per frame). */
  onUpdate?: (progress: number) => void;
  /** Static progress used when scroll animation is disabled (e.g. reduced motion). */
  disabled?: boolean;
  staticValue?: number;
}

/**
 * ScrollAnimationController — bridges GSAP ScrollTrigger and React Three Fiber.
 * Scroll progress is written into a mutable ref that 3D components read inside
 * useFrame, so scrolling never triggers React re-renders.
 */
export function useScrollProgress(
  trigger: RefObject<HTMLElement | null>,
  {
    start = "top top",
    end = "bottom bottom",
    onUpdate,
    disabled = false,
    staticValue = 0,
  }: ScrollProgressOptions = {},
): ProgressRef {
  const progress = useRef<number>(staticValue);
  const cb = useRef(onUpdate);
  useEffect(() => {
    cb.current = onUpdate;
  }, [onUpdate]);

  useGSAP(
    () => {
      if (!trigger.current) return;
      if (disabled) {
        progress.current = staticValue;
        cb.current?.(staticValue);
        return;
      }
      const st = ScrollTrigger.create({
        trigger: trigger.current,
        start,
        end,
        onUpdate: (self) => {
          progress.current = self.progress;
          cb.current?.(self.progress);
        },
        onRefresh: (self) => {
          progress.current = self.progress;
          cb.current?.(self.progress);
        },
      });
      return () => st.kill();
    },
    { dependencies: [disabled, start, end, staticValue] },
  );

  return progress;
}

/** Frame-rate independent exponential smoothing toward a target. */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}
