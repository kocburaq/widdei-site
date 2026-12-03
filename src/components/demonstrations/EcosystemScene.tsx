"use client";

import { Bell, Cpu, Factory, LayoutDashboard, Plane, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useState, type KeyboardEvent } from "react";
import { DrawPath } from "@/components/animations/DrawPath";
import { colors } from "@/config/theme";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const NODES = [
  { key: "environment", icon: Factory },
  { key: "capture", icon: Plane },
  { key: "edge", icon: Cpu },
  { key: "platform", icon: LayoutDashboard },
  { key: "alerts", icon: Bell },
  { key: "operators", icon: Users },
] as const;
type NodeKey = (typeof NODES)[number]["key"];

interface Layout {
  w: number;
  h: number;
  node: { w: number; h: number };
  pos: (i: number) => { x: number; y: number };
  link: (i: number) => string;
  feedback: string;
  feedbackLabel: { x: number; y: number; anchor: "middle" | "start" };
}

const horizontal: Layout = {
  w: 1200,
  h: 330,
  node: { w: 168, h: 108 },
  pos: (i) => ({ x: 16 + i * 197, y: 70 }),
  link: (i) => `M${16 + i * 197 + 168} 124 H${16 + (i + 1) * 197}`,
  feedback: "M1084 178 V262 Q1084 290 1056 290 H325 Q297 290 297 262 V178",
  feedbackLabel: { x: 690, y: 312, anchor: "middle" },
};

const vertical: Layout = {
  w: 360,
  h: 860,
  node: { w: 240, h: 96 },
  pos: (i) => ({ x: 20, y: 16 + i * 140 }),
  link: (i) => `M140 ${16 + i * 140 + 96} V${16 + (i + 1) * 140}`,
  feedback: "M260 764 H316 Q336 764 336 744 V220 Q336 200 316 200 H260",
  feedbackLabel: { x: 344, y: 480, anchor: "start" },
};

/**
 * EcosystemScene — animated system architecture: Industrial Environment → Drone &
 * Cameras → Edge AI → WIDDEI Platform → Alerts & Analytics → Industrial Operators,
 * with a feedback loop for mission planning. Built in SVG (crisp, accessible and
 * free of an extra WebGL context).
 */
export function EcosystemScene() {
  const t = useTranslations("ecosystem");
  const reduced = useReducedMotion();
  const [active, setActive] = useState<NodeKey>("platform");

  const onKey = (e: KeyboardEvent, key: NodeKey) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setActive(key);
    }
  };

  const renderDiagram = (L: Layout, className: string) => (
    <DrawPath className={className}>
      <svg
        viewBox={`0 0 ${L.w} ${L.h}`}
        className="block h-auto w-full"
        role="group"
        aria-label={t("flowLabel")}
      >
        <defs>
          <marker
            id={`eco-arrow-${L.w}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" fill={colors.cyan} />
          </marker>
        </defs>

        {/* links */}
        {NODES.slice(0, -1).map((_, i) => {
          const d = L.link(i);
          return (
            <g key={`l-${i}`}>
              <path
                data-draw
                d={d}
                stroke={colors.titanium}
                strokeOpacity={0.35}
                strokeWidth={1.5}
                fill="none"
                markerEnd={`url(#eco-arrow-${L.w})`}
              />
              {!reduced ? (
                <circle r="3.5" fill={colors.cyan}>
                  <animateMotion
                    dur="2.4s"
                    repeatCount="indefinite"
                    path={d}
                    begin={`${i * 0.4}s`}
                  />
                </circle>
              ) : null}
            </g>
          );
        })}

        {/* feedback loop */}
        <path
          d={L.feedback}
          stroke={colors.cyan}
          strokeOpacity={0.5}
          strokeDasharray="5 6"
          strokeWidth={1.2}
          fill="none"
          markerEnd={`url(#eco-arrow-${L.w})`}
        />
        {!reduced ? (
          <circle r="3" fill={colors.cyanSoft}>
            <animateMotion dur="5s" repeatCount="indefinite" path={L.feedback} />
          </circle>
        ) : null}
        <text
          x={L.feedbackLabel.x}
          y={L.feedbackLabel.y}
          textAnchor={L.feedbackLabel.anchor}
          fill={colors.muted}
          fontFamily="var(--font-mono)"
          fontSize="11"
          letterSpacing="1.5"
          writingMode={L === vertical ? "vertical-rl" : undefined}
        >
          {t("feedback").toUpperCase()}
        </text>

        {/* nodes */}
        {NODES.map(({ key, icon: Icon }, i) => {
          const p = L.pos(i);
          const on = active === key;
          return (
            <g
              key={key}
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={t(`nodes.${key}.title`)}
              onClick={() => setActive(key)}
              onMouseEnter={() => setActive(key)}
              onFocus={() => setActive(key)}
              onKeyDown={(e) => onKey(e, key)}
              className="cursor-pointer outline-none [&:focus-visible>rect:first-child]:stroke-[3]"
            >
              <rect
                x={p.x}
                y={p.y}
                width={L.node.w}
                height={L.node.h}
                fill={on ? "#0f2a35" : colors.obsidian2}
                stroke={on ? colors.cyan : colors.line}
                strokeWidth={on ? 1.5 : 1}
                style={{ transition: "fill .3s, stroke .3s" }}
              />
              <path
                d={`M${p.x} ${p.y + 12}V${p.y}H${p.x + 12}`}
                stroke={colors.cyan}
                strokeWidth={2}
                fill="none"
              />
              <text
                x={p.x + 14}
                y={p.y + 24}
                fill={on ? colors.cyan : colors.muted}
                fontFamily="var(--font-mono)"
                fontSize="11"
                letterSpacing="1.5"
              >
                {String(i + 1).padStart(2, "0")}
              </text>
              <Icon
                x={p.x + L.node.w - 36}
                y={p.y + 12}
                width={22}
                height={22}
                color={on ? colors.cyan : colors.titanium}
                strokeWidth={1.4}
                aria-hidden
              />
              <text
                x={p.x + 14}
                y={p.y + L.node.h - 34}
                fill={colors.offwhite}
                fontFamily="var(--font-display)"
                fontSize="15"
              >
                {t(`nodes.${key}.title`)
                  .split(" ")
                  .reduce<string[]>((lines, w) => {
                    const last = lines[lines.length - 1];
                    if (last && (last + " " + w).length <= 16)
                      lines[lines.length - 1] = last + " " + w;
                    else lines.push(w);
                    return lines;
                  }, [])
                  .map((line, li) => (
                    <tspan key={li} x={p.x + 14} dy={li === 0 ? 0 : 18}>
                      {line}
                    </tspan>
                  ))}
              </text>
              {on && !reduced ? (
                <rect
                  x={p.x}
                  y={p.y}
                  width={L.node.w}
                  height={L.node.h}
                  fill="none"
                  stroke={colors.cyan}
                  strokeOpacity={0.4}
                >
                  <animate
                    attributeName="stroke-opacity"
                    values="0.5;0;0.5"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </rect>
              ) : null}
            </g>
          );
        })}
      </svg>
    </DrawPath>
  );

  const idx = NODES.findIndex((n) => n.key === active);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-12">
        {renderDiagram(horizontal, "hidden md:block")}
        {renderDiagram(vertical, "mx-auto max-w-sm md:hidden")}
      </div>
      <div className="lg:col-span-6 lg:col-start-4" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className={cn("frame-corners border border-line bg-obsidian-2 p-6 text-center")}
          >
            <p className="font-mono text-micro text-cyan uppercase">
              {String(idx + 1).padStart(2, "0")} / {String(NODES.length).padStart(2, "0")}
            </p>
            <h3 className="mt-3 text-2xl">{t(`nodes.${active}.title`)}</h3>
            <p className="mt-3 text-titanium/80">{t(`nodes.${active}.text`)}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
