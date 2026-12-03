"use client";

import { useTranslations } from "next-intl";
import { useCallback, useRef, useState } from "react";
import { LazyFactoryScene } from "@/components/three/LazyScenes";
import { useScrollProgress } from "@/components/three/ScrollAnimationController";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const ZONE_IDS = ["A", "B", "C", "D"];

/**
 * Scene 03 — autonomous inspection. A CSS-sticky stage (native scroll stays intact)
 * whose scroll progress drives the drone route, camera angles and zone highlights.
 */
export function InspectionSection() {
  const t = useTranslations("home.inspection");
  const common = useTranslations("common");
  const steps = t.raw("steps") as Array<{ tag: string; title: string; text: string }>;
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const tele = useRef<Record<string, HTMLElement | null>>({});
  const bar = useRef<HTMLDivElement>(null);

  const onUpdate = useCallback(
    (p: number) => {
      const idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
      setActive((cur) => (cur === idx ? cur : idx));
      // Simulated telemetry, written straight to the DOM (no re-render per frame).
      const set = (k: string, v: string) => {
        const el = tele.current[k];
        if (el) el.textContent = v;
      };
      set("alt", `${(2.6 + Math.sin(p * Math.PI * 3) * 0.4).toFixed(1)} m`);
      set("spd", `${(1.2 + Math.sin(p * Math.PI) * 0.8).toFixed(1)} m/s`);
      set("zone", ZONE_IDS[idx] ?? "A");
      set("cov", `${Math.round(p * 100)}%`);
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    },
    [steps.length],
  );

  const progress = useScrollProgress(ref, { onUpdate, disabled: reduced, staticValue: 0.42 });

  return (
    <section
      ref={ref}
      id="inspection"
      aria-labelledby="inspection-title"
      className="relative h-[300svh] motion-reduce:h-auto"
    >
      <div
        className={cn(
          "relative overflow-hidden",
          "sticky top-0 h-[100svh] min-h-[600px] motion-reduce:static motion-reduce:min-h-[640px]",
        )}
      >
        <div className="absolute inset-0">
          <LazyFactoryScene
            progress={progress}
            label={t("title")}
            fallbackMessage={common("webglFallback")}
          />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(8_11_16/0.75))]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-obsidian to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-obsidian via-obsidian/70 to-transparent"
        />

        <div className="relative container-site flex h-full flex-col justify-between pt-[calc(var(--header-h)+1.5rem)] pb-8">
          <header className="max-w-xl">
            <p className="flex items-center gap-3 font-mono text-micro text-cyan uppercase">
              <span className="text-titanium/70">{t("index")}</span>
              <span aria-hidden className="h-px w-10 bg-cyan/60" />
              {t("label")}
            </p>
            <h2 id="inspection-title" className="mt-5 text-display-md">
              {t("title")}
            </h2>
            <p className="mt-5 hidden max-w-lg text-titanium/85 md:block">{t("intro")}</p>
          </header>

          <div className="grid items-end gap-6 lg:grid-cols-12">
            {/* telemetry */}
            <div className="frame-corners hidden border border-line/80 bg-obsidian/70 p-5 backdrop-blur-sm lg:col-span-4 lg:block">
              <div className="flex items-center justify-between font-mono text-[0.625rem] tracking-[0.16em] uppercase">
                <span className="text-titanium">{t("telemetry.title")}</span>
                <span className="flex items-center gap-1.5 text-cyan">
                  <span className="size-1.5 animate-pulse bg-cyan" /> SIM
                </span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 font-mono text-xs">
                {[
                  ["alt", t("telemetry.altitude"), "2.6 m"],
                  ["spd", t("telemetry.speed"), "1.2 m/s"],
                  ["zone", t("telemetry.zone"), "A"],
                  ["cov", t("telemetry.coverage"), "0%"],
                ].map(([k, label, init]) => (
                  <div key={k}>
                    <dt className="text-muted">{label}</dt>
                    <dd
                      className="mt-0.5 text-offwhite tabular-nums"
                      ref={(el) => {
                        tele.current[k!] = el;
                      }}
                    >
                      {init}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 h-px w-full bg-line">
                <div ref={bar} className="h-px origin-left scale-x-0 bg-cyan" />
              </div>
            </div>

            {/* waypoints */}
            <ol className="grid gap-px border border-line/80 bg-line/80 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
              {steps.map((s, i) => {
                const on = reduced || i === active;
                return (
                  <li
                    key={s.tag}
                    aria-current={!reduced && i === active ? "step" : undefined}
                    className={cn(
                      "bg-obsidian/85 p-4 backdrop-blur-sm transition-[opacity,background-color] duration-500 md:p-5",
                      on ? "opacity-100" : "hidden opacity-40 sm:block",
                      i === active && !reduced && "bg-graphite/90",
                    )}
                  >
                    <p
                      className={cn(
                        "font-mono text-[0.625rem] tracking-[0.16em] uppercase",
                        on ? "text-cyan" : "text-muted",
                      )}
                    >
                      {String(i + 1).padStart(2, "0")} · {s.tag}
                    </p>
                    <h3 className="mt-2 text-base text-offwhite md:text-lg">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-titanium/75">{s.text}</p>
                  </li>
                );
              })}
            </ol>
          </div>
          <Disclaimer className="mt-4">
            {common("conceptModel")} · {t("telemetry.title")}
          </Disclaimer>
        </div>
      </div>
    </section>
  );
}
