"use client";

import { useState } from "react";
import { chartSeries } from "@/config/theme";

export interface EventsChartProps {
  days: string[];
  series: Array<{ key: string; label: string; values: number[] }>;
  title: string;
}

const W = 960;
const H = 230;
const PAD = { top: 12, right: 8, bottom: 26, left: 28 };

/**
 * Stacked bar chart — events by type per day. Representative data only.
 * Thin marks, 2px surface gaps between segments, recessive grid, legend + hover
 * tooltip + screen-reader table (identity is never colour alone).
 */
export function EventsChart({ days, series, title }: EventsChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const totals = days.map((_, i) => series.reduce((s, x) => s + (x.values[i] ?? 0), 0));
  const max = Math.ceil(Math.max(...totals, 1) / 5) * 5;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const band = innerW / days.length;
  const barW = Math.min(26, band * 0.5);
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const ticks = [0, max / 2, max];

  return (
    <figure className="relative">
      <figcaption className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-[0.625rem] tracking-[0.14em] text-titanium uppercase">
          {title}
        </span>
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {series.map((s, i) => (
            <li key={s.key} className="flex items-center gap-1.5 text-[0.6875rem] text-titanium/80">
              <span aria-hidden className="size-2" style={{ background: chartSeries[i] }} />
              {s.label}
            </li>
          ))}
        </ul>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-3 block h-auto w-full"
        aria-hidden
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((tk) => (
          <g key={tk}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(tk)}
              y2={y(tk)}
              stroke="#bcc5ce"
              strokeOpacity={tk === 0 ? 0.3 : 0.08}
            />
            <text
              x={PAD.left - 8}
              y={y(tk) + 3}
              textAnchor="end"
              fontSize="9"
              fill="#8592a0"
              fontFamily="var(--font-mono)"
            >
              {tk}
            </text>
          </g>
        ))}
        {days.map((d, i) => {
          const cx = PAD.left + band * i + band / 2;
          let acc = 0;
          return (
            <g key={d}>
              {/* generous hit target */}
              <rect
                x={cx - band / 2}
                y={PAD.top}
                width={band}
                height={innerH}
                fill={hover === i ? "#bcc5ce" : "transparent"}
                fillOpacity={hover === i ? 0.04 : 0}
                onMouseEnter={() => setHover(i)}
              />
              {series.map((s, si) => {
                const v = s.values[i] ?? 0;
                const top = y(acc + v);
                const bottom = y(acc);
                acc += v;
                const h = Math.max(0, bottom - top - (si > 0 ? 2 : 0));
                return v > 0 ? (
                  <rect
                    key={s.key}
                    x={cx - barW / 2}
                    y={top}
                    width={barW}
                    height={h}
                    rx={si === series.length - 1 ? 2 : 0}
                    fill={chartSeries[si]}
                    pointerEvents="none"
                  />
                ) : null;
              })}
              <text
                x={cx}
                y={H - 8}
                textAnchor="middle"
                fontSize="9"
                fill="#8592a0"
                fontFamily="var(--font-mono)"
              >
                {d}
              </text>
            </g>
          );
        })}
      </svg>
      {hover !== null ? (
        <div
          className="pointer-events-none absolute top-8 z-10 min-w-36 border border-line bg-obsidian/95 px-3 py-2 text-xs shadow-xl"
          style={{
            left: `${((PAD.left + band * hover + band / 2) / W) * 100}%`,
            transform:
              hover > days.length / 2 ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
          }}
        >
          <p className="font-mono text-[0.625rem] tracking-wider text-muted uppercase">
            {days[hover]}
          </p>
          <ul className="mt-1 space-y-0.5">
            {series.map((s, i) => (
              <li key={s.key} className="flex items-center justify-between gap-4 text-titanium">
                <span className="flex items-center gap-1.5">
                  <span aria-hidden className="size-2" style={{ background: chartSeries[i] }} />
                  {s.label}
                </span>
                <span className="text-offwhite tabular-nums">{s.values[hover]}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">—</th>
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.map((d, i) => (
            <tr key={d}>
              <th scope="row">{d}</th>
              {series.map((s) => (
                <td key={s.key}>{s.values[i]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
