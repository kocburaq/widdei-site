"use client";

import { Fragment, useRef, type ElementType } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { gsap, useGSAP } from "./gsap";

interface SplitHeadingProps {
  text: string;
  as?: ElementType;
  className?: string;
  /** "scroll" animates when entering viewport, "mount" animates immediately. */
  trigger?: "scroll" | "mount";
  delay?: number;
  id?: string;
}

/** Staggered word-by-word mask reveal. Words remain real text for SEO and screen readers. */
export function SplitHeading({
  text,
  as: Tag = "h2",
  className,
  trigger = "scroll",
  delay = 0,
  id,
}: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);

  useGSAP(
    () => {
      // "mount" uses CSS keyframes (runs from first paint, no pre-hydration flash).
      if (!ref.current || reduced || trigger === "mount") return;
      const inner = ref.current.querySelectorAll<HTMLElement>("[data-word]");
      gsap.from(inner, {
        yPercent: 110,
        duration: 1,
        stagger: 0.055,
        delay,
        ease: "power4.out",
        scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
      });
    },
    { scope: ref, dependencies: [reduced, text] },
  );

  return (
    <Tag ref={ref} className={cn(className)} id={id}>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-top">
            <span
              data-word
              className={cn("inline-block", trigger === "mount" && "animate-rise")}
              style={trigger === "mount" ? { animationDelay: `${delay + i * 0.055}s` } : undefined}
            >
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
