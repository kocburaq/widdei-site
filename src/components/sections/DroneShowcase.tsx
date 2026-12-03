"use client";

import { useTranslations } from "next-intl";
import { LazyDroneScene } from "@/components/three/LazyScenes";
import { StatusBadge } from "@/components/ui/StatusBadge";

/** Framed 3D concept drone used as the Drone Systems page hero visual. */
export function DroneShowcase() {
  const common = useTranslations("common");
  return (
    <div className="frame-corners relative aspect-[4/3] w-full border border-line bg-obsidian-2/60">
      <div aria-hidden className="tech-grid-fine absolute inset-0 opacity-70" />
      <LazyDroneScene
        layout="center"
        label={common("conceptModel")}
        fallbackMessage={common("webglFallback")}
      />
      <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between font-mono text-[0.625rem] tracking-[0.14em] text-muted uppercase">
        <span>WD-01 / CONCEPT</span>
        <span>SCALE 1:12</span>
      </div>
      <StatusBadge
        status="concept"
        label={common("conceptModel")}
        className="absolute bottom-4 left-4 bg-obsidian/70"
      />
    </div>
  );
}
