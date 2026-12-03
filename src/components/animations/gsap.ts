"use client";

/**
 * Single GSAP entry point. All scroll-driven animation in the site goes through
 * GSAP + ScrollTrigger (Motion is used only for small UI presence transitions).
 */
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 0.8 });
}

export { gsap, ScrollTrigger, useGSAP };
