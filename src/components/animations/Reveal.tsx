"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "./gsap";

interface RevealProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Children matching this selector are animated in sequence; otherwise the wrapper itself. */
  selector?: string;
  stagger?: number;
  y?: number;
  delay?: number;
  start?: string;
  id?: string;
}

/** Fades + lifts content into view once when it enters the viewport. */
export function Reveal({
  children,
  as: Tag = "div",
  className,
  selector = "[data-reveal]",
  stagger = 0.08,
  y = 28,
  delay = 0,
  start = "top 85%",
  id,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || reduced) return;
      const items = root.querySelectorAll<HTMLElement>(selector);
      const targets = items.length ? Array.from(items) : [root];
      gsap.from(targets, {
        autoAlpha: 0,
        y,
        duration: 0.9,
        stagger,
        delay,
        ease: "power3.out",
        scrollTrigger: { trigger: root, start, once: true },
      });
    },
    { scope: ref, dependencies: [reduced] },
  );

  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  );
}
