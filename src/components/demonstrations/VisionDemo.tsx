"use client";

import { AlertTriangle, Droplets, HardHat, ScanLine, Shirt, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { colors } from "@/config/theme";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { FactoryIllustration } from "./FactoryIllustration";
import {
  headBox,
  LEAK_BOX,
  LEAK_PATH,
  MODULES,
  personBox,
  torsoBox,
  WORKERS,
  ZONE_POLYGON,
  type ModuleKey,
} from "./visionScene";

type Selection = ModuleKey | "all";
type Tone = "ok" | "alert" | "info" | "warn";

const toneColor: Record<Tone, string> = {
  ok: colors.signalGreen,
  alert: colors.signalRed,
  warn: colors.signalAmber,
  info: colors.cyan,
};

const icons: Record<ModuleKey, typeof Users> = {
  person: Users,
  helmet: HardHat,
  vest: Shirt,
  restricted: AlertTriangle,
  leak: Droplets,
};

/** Bounding box with corner brackets + label tag, in SVG scene units. */
function DetectionBox({
  x,
  y,
  w,
  h,
  label,
  conf,
  tone,
  delay = 0,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  conf: number;
  tone: Tone;
  delay?: number;
}) {
  const c = toneColor[tone];
  const k = Math.min(16, w / 4, h / 4);
  const text = `${label} ${conf.toFixed(2)}`;
  const tagW = text.length * 7.4 + 12;
  return (
    <motion.g
      initial={{ opacity: 0, scale: 1.06 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.2, 0.7, 0.1, 1] }}
      style={{ transformOrigin: `${x + w / 2}px ${y + h / 2}px`, transformBox: "view-box" }}
    >
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={c}
        fillOpacity={0.06}
        stroke={c}
        strokeOpacity={0.55}
        strokeWidth={1.2}
      />
      <path
        d={`M${x} ${y + k}V${y}H${x + k} M${x + w - k} ${y}H${x + w}V${y + k} M${x + w} ${y + h - k}V${y + h}H${x + w - k} M${x + k} ${y + h}H${x}V${y + h - k}`}
        stroke={c}
        strokeWidth={3}
        fill="none"
      />
      <rect x={x - 1.5} y={y - 22} width={tagW} height={20} fill={c} />
      <text
        x={x + 5}
        y={y - 8}
        fill="#080b10"
        fontFamily="var(--font-mono)"
        fontSize="12"
        fontWeight="600"
      >
        {text}
      </text>
    </motion.g>
  );
}

interface EventItem {
  key: string;
  module: ModuleKey;
  text: string;
  severity: "high" | "medium" | "info";
  time: string;
}

/**
 * Scene 04 — ISG360 interactive technology demonstration. Detections are authored
 * by hand on an illustrated frame and clearly labelled as such.
 */
export function VisionDemo({ heading }: { heading?: ReactNode }) {
  const t = useTranslations("demo");
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<Selection>("all");
  const [interacted, setInteracted] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { threshold: 0.35 });

  // Gentle auto-tour through modules until the visitor interacts.
  useEffect(() => {
    if (interacted || reduced || !inView) return;
    const order: Selection[] = ["all", ...MODULES];
    const id = window.setInterval(() => {
      setSelected((cur) => order[(order.indexOf(cur) + 1) % order.length] ?? "all");
    }, 3800);
    return () => window.clearInterval(id);
  }, [interacted, reduced, inView]);

  const show = (m: ModuleKey) => selected === "all" || selected === m;
  const L = (k: string) => t(`labels.${k}` as "labels.person");

  const events: EventItem[] = [
    {
      key: "e-zone",
      module: "restricted",
      text: t("eventTypes.zone"),
      severity: "high",
      time: "14:02:11",
    },
    {
      key: "e-helmet",
      module: "helmet",
      text: t("eventTypes.noHelmet"),
      severity: "high",
      time: "14:02:07",
    },
    {
      key: "e-vest",
      module: "vest",
      text: t("eventTypes.noVest"),
      severity: "medium",
      time: "14:01:52",
    },
    {
      key: "e-leak",
      module: "leak",
      text: t("eventTypes.leak"),
      severity: "medium",
      time: "14:01:30",
    },
    {
      key: "e-person",
      module: "person",
      text: `${t("eventTypes.person")}: 4`,
      severity: "info",
      time: "14:01:00",
    },
  ];
  const visibleEvents = events.filter((e) => show(e.module));

  const choose = (s: Selection) => {
    setInteracted(true);
    setSelected(s);
  };

  return (
    <div ref={rootRef} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {heading ? <div className="lg:col-span-12">{heading}</div> : null}

      {/* camera frame */}
      <figure className="frame-corners relative border border-line bg-obsidian-2 lg:col-span-8">
        <div className="hairline flex items-center justify-between border-b px-4 py-2.5 font-mono text-[0.625rem] tracking-[0.14em] uppercase">
          <span className="flex items-center gap-2 text-titanium">
            <span className="size-1.5 animate-pulse bg-signal-red" aria-hidden /> {t("camera")}
          </span>
          <span className="text-signal-amber">{t("simulated")}</span>
        </div>
        <div className="relative overflow-hidden">
          <svg
            viewBox="0 0 1200 675"
            className="block h-auto w-full"
            role="img"
            aria-label={`${t("badge")} — ${t("disclaimer")}`}
          >
            <FactoryIllustration />
            <AnimatePresence>
              {show("person") &&
                WORKERS.map((w, i) => {
                  const b = personBox(w);
                  return (
                    <DetectionBox
                      key={`p-${w.id}`}
                      {...b}
                      label={L("person")}
                      conf={w.conf.person}
                      tone="info"
                      delay={i * 0.06}
                    />
                  );
                })}
              {show("helmet") &&
                WORKERS.map((w, i) => {
                  const b = headBox(w);
                  return (
                    <DetectionBox
                      key={`h-${w.id}`}
                      {...b}
                      label={w.helmet ? L("helmet") : L("noHelmet")}
                      conf={w.conf.head}
                      tone={w.helmet ? "ok" : "alert"}
                      delay={0.15 + i * 0.06}
                    />
                  );
                })}
              {show("vest") &&
                WORKERS.map((w, i) => {
                  const b = torsoBox(w);
                  return (
                    <DetectionBox
                      key={`v-${w.id}`}
                      {...b}
                      label={w.vest ? L("vest") : L("noVest")}
                      conf={w.conf.torso}
                      tone={w.vest ? "ok" : "alert"}
                      delay={0.2 + i * 0.06}
                    />
                  );
                })}
              {show("restricted") ? (
                <motion.g
                  key="zone"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <polygon
                    points={ZONE_POLYGON}
                    fill={colors.signalAmber}
                    fillOpacity={0.12}
                    stroke={colors.signalAmber}
                    strokeWidth={3}
                    strokeDasharray="10 6"
                  />
                  <text
                    x="1000"
                    y="650"
                    fill={colors.signalAmber}
                    fontFamily="var(--font-mono)"
                    fontSize="13"
                    fontWeight="600"
                  >
                    {L("zone")}
                  </text>
                </motion.g>
              ) : null}
              {show("restricted") &&
                WORKERS.filter((w) => w.inZone).map((w) => (
                  <DetectionBox
                    key={`z-${w.id}`}
                    {...personBox(w)}
                    label={L("violation")}
                    conf={w.conf.zone ?? 0.9}
                    tone="alert"
                    delay={0.2}
                  />
                ))}
              {show("leak") ? (
                <motion.g
                  key="leak-poly"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <path
                    d={LEAK_PATH}
                    fill={colors.signalAmber}
                    fillOpacity={0.18}
                    stroke={colors.signalAmber}
                    strokeWidth={2}
                  />
                </motion.g>
              ) : null}
              {show("leak") ? (
                <DetectionBox
                  key="leak-box"
                  {...LEAK_BOX}
                  label={L("leak")}
                  conf={LEAK_BOX.conf}
                  tone="warn"
                  delay={0.1}
                />
              ) : null}
            </AnimatePresence>
          </svg>
          {!reduced ? (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-[10%] animate-scan bg-gradient-to-b from-transparent via-cyan/10 to-cyan/30"
            >
              <div className="absolute inset-x-0 bottom-0 h-px bg-cyan/70" />
            </div>
          ) : null}
        </div>
        <figcaption className="hairline flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
          <span className="inline-flex items-center gap-2 border border-cyan/50 px-2 py-1 font-mono text-[0.625rem] tracking-[0.14em] text-cyan uppercase">
            <ScanLine aria-hidden className="size-3" /> {t("badge")}
          </span>
          <span className="max-w-xl text-xs text-muted">{t("disclaimer")}</span>
        </figcaption>
      </figure>

      {/* controls + event log */}
      <div className="flex min-w-0 flex-col gap-6 lg:col-span-4">
        <fieldset className="min-w-0">
          <legend className="font-mono text-micro text-muted uppercase">{t("modulesLabel")}</legend>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {(["all", ...MODULES] as Selection[]).map((m) => {
              const Icon = m === "all" ? ScanLine : icons[m];
              const on = selected === m;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(m)}
                  className={cn(
                    "group flex shrink-0 items-center gap-3 border px-4 py-3 text-left text-sm transition-colors duration-300",
                    on
                      ? "border-cyan bg-cyan/10 text-offwhite"
                      : "border-line text-titanium/80 hover:border-titanium/40 hover:text-offwhite",
                  )}
                >
                  <Icon
                    aria-hidden
                    className={cn("size-4", on ? "text-cyan" : "text-muted")}
                    strokeWidth={1.5}
                  />
                  <span className="whitespace-nowrap">
                    {m === "all" ? t("all") : t(`modules.${m}`)}
                  </span>
                  {on ? (
                    <span aria-hidden className="ml-auto hidden size-1.5 bg-cyan lg:block" />
                  ) : null}
                </button>
              );
            })}
          </div>
          <p
            className="mt-4 min-h-[3rem] text-sm text-titanium/75"
            aria-live={interacted ? "polite" : "off"}
          >
            {t(`moduleDescriptions.${selected}`)}
          </p>
        </fieldset>

        <section aria-label={t("events")} className="border border-line bg-obsidian-2">
          <h3 className="hairline flex items-center justify-between border-b px-4 py-3 font-mono text-micro text-titanium uppercase">
            {t("events")}
            <span className="text-muted">{visibleEvents.length}</span>
          </h3>
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {visibleEvents.length === 0 ? (
                <li className="px-4 py-4 text-sm text-muted">{t("noEvents")}</li>
              ) : (
                visibleEvents.map((e) => (
                  <motion.li
                    key={e.key}
                    layout={!reduced}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-start gap-3 px-4 py-3"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "mt-1 h-8 w-0.5 shrink-0",
                        e.severity === "high"
                          ? "bg-signal-red"
                          : e.severity === "medium"
                            ? "bg-signal-amber"
                            : "bg-cyan",
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-offwhite">{e.text}</p>
                      <p className="mt-0.5 font-mono text-[0.625rem] tracking-wider text-muted uppercase">
                        CAM-04 · {e.time} · {t(`severity.${e.severity}`)}
                      </p>
                    </div>
                  </motion.li>
                ))
              )}
            </AnimatePresence>
          </ul>
        </section>
      </div>
    </div>
  );
}
