"use client";

import { useTranslations } from "next-intl";
import { useCallback, useMemo, useRef, useState } from "react";
import { LazyDroneExplodedView } from "@/components/three/LazyScenes";
import { useScrollProgress } from "@/components/three/ScrollAnimationController";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { DRONE_PARTS, type DronePartKey } from "@/types/three";

interface EngineeringSectionProps {
  index?: string;
  label?: string;
  title?: string;
  intro?: string;
}

/**
 * Scene 06 — scroll-driven exploded view. 0–12 %: assembled, 12–45 %: separating,
 * 45–100 %: each subsystem highlighted in turn.
 */
export function EngineeringSection(props: EngineeringSectionProps) {
  const t = useTranslations("home.engineering");
  const partsT = useTranslations("parts");
  const common = useTranslations("common");
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const explode = useRef(reduced ? 1 : 0);
  const [active, setActive] = useState<DronePartKey | null>(null);
  const [labels, setLabels] = useState(false);
  const labelRefs = useRef<Partial<Record<DronePartKey, HTMLElement | null>>>({});

  const onUpdate = useCallback((p: number) => {
    explode.current = Math.min(1, Math.max(0, (p - 0.12) / 0.33));
    setLabels((cur) => (cur === explode.current > 0.55 ? cur : explode.current > 0.55));
    const idx =
      p < 0.45
        ? -1
        : Math.min(DRONE_PARTS.length - 1, Math.floor(((p - 0.45) / 0.55) * DRONE_PARTS.length));
    const next = idx < 0 ? null : (DRONE_PARTS[idx] ?? null);
    setActive((cur) => (cur === next ? cur : next));
  }, []);

  const progress = useScrollProgress(ref, { onUpdate, disabled: reduced, staticValue: 1 });
  const names = useMemo(
    () =>
      Object.fromEntries(DRONE_PARTS.map((p) => [p, partsT(`${p}.name`)])) as Record<
        DronePartKey,
        string
      >,
    [partsT],
  );

  return (
    <section
      ref={ref}
      id="engineering"
      aria-labelledby="engineering-title"
      className="relative h-[260svh] motion-reduce:h-auto motion-reduce:py-[var(--spacing-section)]"
    >
      <div className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden motion-reduce:static motion-reduce:h-auto">
        <div
          aria-hidden
          className="tech-grid-fine absolute inset-0 [mask-image:radial-gradient(ellipse_at_65%_50%,black,transparent_70%)] opacity-60"
        />
        <div className="relative container-site grid h-full items-center gap-6 pt-[var(--header-h)] lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-5">
            <p className="flex items-center gap-3 font-mono text-micro text-cyan uppercase">
              <span className="text-titanium/70">{props.index ?? t("index")}</span>
              <span aria-hidden className="h-px w-10 bg-cyan/60" />
              {props.label ?? t("label")}
            </p>
            <h2 id="engineering-title" className="mt-5 text-display-md">
              {props.title ?? t("title")}
            </h2>
            <p className="mt-5 hidden max-w-md text-titanium/80 md:block">
              {props.intro ?? t("intro")}
            </p>
            <ul className="hairline mt-8 grid grid-cols-2 border-t border-l sm:grid-cols-3 lg:grid-cols-2">
              {DRONE_PARTS.map((part, i) => (
                <li
                  key={part}
                  className={cn(
                    "hairline border-r border-b p-3 transition-colors duration-500 md:p-4",
                    active === part ? "bg-graphite" : "",
                  )}
                >
                  <p
                    className={cn(
                      "font-mono text-[0.625rem] tracking-[0.14em]",
                      active === part ? "text-cyan" : "text-muted",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3
                    className={cn(
                      "mt-1 text-sm md:text-base",
                      active === part ? "text-cyan" : "text-offwhite",
                    )}
                  >
                    {names[part]}
                  </h3>
                </li>
              ))}
            </ul>
            <p
              className="mt-4 hidden min-h-[2.75rem] max-w-md text-sm text-titanium/75 sm:block"
              aria-live="polite"
            >
              {active ? partsT(`${active}.text`) : null}
            </p>
            <StatusBadge status="concept" label={common("conceptModel")} className="mt-4" />
          </div>
          <div className="relative order-1 h-[36svh] lg:order-2 lg:col-span-7 lg:h-[78svh]">
            <LazyDroneExplodedView
              explode={explode}
              progress={progress}
              activePart={active}
              labelRefs={labelRefs}
              label={`${props.title ?? t("title")} — ${common("conceptModel")}`}
              fallbackMessage={common("webglFallback")}
            />
            {/* Technical callouts positioned from 3D anchors by the scene */}
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 hidden overflow-hidden transition-opacity duration-500 sm:block",
                labels || reduced ? "opacity-100" : "opacity-0",
              )}
            >
              {DRONE_PARTS.map((part) => (
                <div
                  key={part}
                  ref={(el) => {
                    labelRefs.current[part] = el;
                  }}
                  style={{ visibility: "hidden" }}
                  className={cn(
                    "absolute top-0 left-0 flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] whitespace-nowrap uppercase will-change-transform",
                    active === part ? "text-cyan" : "text-titanium/80",
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rotate-45 border",
                      active === part ? "border-cyan bg-cyan" : "border-titanium/70",
                    )}
                  />
                  <span className="border-l border-titanium/30 bg-obsidian/70 px-2 py-1">
                    {names[part]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
