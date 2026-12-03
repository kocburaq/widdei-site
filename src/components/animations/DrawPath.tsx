"use client";

import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "./gsap";

/** Animates SVG strokes marked with [data-draw] as the SVG scrolls into view. */
export function DrawPath({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (!ref.current || reduced) return;
      const paths = ref.current.querySelectorAll<SVGGeometryElement>("[data-draw]");
      paths.forEach((p) => {
        const len = p.getTotalLength?.() ?? 0;
        if (!len) return;
        gsap.fromTo(
          p,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 1.6,
            ease: "power2.inOut",
            scrollTrigger: { trigger: ref.current, start: "top 80%", once: true },
            onComplete: () => {
              p.style.strokeDasharray = "";
            },
          },
        );
      });
    },
    { scope: ref, dependencies: [reduced] },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
