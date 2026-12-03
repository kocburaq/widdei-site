"use client";

import { Activity, Camera, ClipboardList, LayoutGrid, ListChecks } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { EventsChart } from "./EventsChart";

type Tab = "overview" | "cameras" | "events" | "audit";
type CamStatus = "online" | "degraded" | "offline";
type EventType = "helmet" | "vest" | "zone" | "leak";

/* ── Representative data (clearly labelled in the UI) ─────────────────────── */
const CAMERAS: Array<{ id: string; area: string; status: CamStatus; alert?: EventType }> = [
  { id: "CAM-01", area: "Gate A", status: "online" },
  { id: "CAM-04", area: "Hall B", status: "online", alert: "helmet" },
  { id: "CAM-07", area: "Tank Farm", status: "online", alert: "leak" },
  { id: "CAM-09", area: "Press Line", status: "online", alert: "zone" },
  { id: "CAM-11", area: "Warehouse", status: "degraded" },
  { id: "CAM-14", area: "Dock 2", status: "offline" },
];
const EVENTS: Array<{
  time: string;
  cam: string;
  type: EventType;
  status: "open" | "acknowledged" | "resolved";
}> = [
  { time: "14:02", cam: "CAM-09", type: "zone", status: "open" },
  { time: "14:02", cam: "CAM-04", type: "helmet", status: "open" },
  { time: "13:58", cam: "CAM-07", type: "leak", status: "acknowledged" },
  { time: "13:41", cam: "CAM-04", type: "vest", status: "acknowledged" },
  { time: "13:15", cam: "CAM-01", type: "helmet", status: "resolved" },
  { time: "12:47", cam: "CAM-09", type: "zone", status: "resolved" },
];
const SERIES: Record<EventType, number[]> = {
  helmet: [6, 8, 5, 7, 9, 3, 2],
  vest: [4, 3, 5, 4, 6, 2, 1],
  zone: [2, 3, 1, 4, 3, 1, 0],
  leak: [0, 1, 0, 1, 0, 0, 1],
};
const AUDIT_TIMES = ["14:05", "13:52", "13:44", "12:30", "11:18"];

const statusTone: Record<CamStatus, string> = {
  online: "bg-signal-green",
  degraded: "bg-signal-amber",
  offline: "bg-signal-red",
};

function CameraTile({
  cam,
  statusLabel,
  alertLabel,
}: {
  cam: (typeof CAMERAS)[number];
  statusLabel: string;
  alertLabel?: string;
}) {
  const seed = cam.id.charCodeAt(5);
  return (
    <div className="relative border border-line bg-obsidian">
      <svg viewBox="0 0 160 90" className="block h-auto w-full" aria-hidden>
        <rect width="160" height="90" fill="#0f151c" />
        {cam.status === "offline" ? (
          <>
            {Array.from({ length: 18 }).map((_, i) => (
              <rect
                key={i}
                x="0"
                y={i * 5}
                width="160"
                height="2"
                fill="#bcc5ce"
                opacity={((i * 37) % 7) / 60}
              />
            ))}
          </>
        ) : (
          <>
            <polygon points="0,52 160,52 160,90 0,90" fill="#151d26" />
            <rect x={10 + (seed % 5) * 6} y="22" width="34" height="30" fill="#2a3542" />
            <rect x={70 + (seed % 3) * 8} y="30" width="46" height="22" fill="#222c38" />
            <rect x="124" y="14" width="22" height="38" fill="#303c4a" />
            <circle cx={60 + (seed % 4) * 9} cy="58" r="3" fill="#b8977c" />
            <rect x={56 + (seed % 4) * 9} y="61" width="8" height="12" fill="#46525f" />
            {cam.alert ? (
              <rect
                x={50 + (seed % 4) * 9}
                y="50"
                width="20"
                height="28"
                fill="none"
                stroke={cam.alert === "leak" ? "#f2b33d" : "#ff5a5f"}
                strokeWidth="1.2"
              />
            ) : null}
          </>
        )}
      </svg>
      <div className="flex items-center justify-between gap-2 px-2 py-1.5 font-mono text-[0.5625rem] tracking-wider uppercase">
        <span className="text-titanium">{cam.id}</span>
        <span className="flex items-center gap-1 text-muted">
          <span aria-hidden className={cn("size-1.5", statusTone[cam.status])} />
          {statusLabel}
        </span>
      </div>
      {cam.status === "offline" ? (
        <span className="absolute inset-x-0 top-[30%] text-center font-mono text-[0.5625rem] tracking-[0.2em] text-muted">
          NO SIGNAL
        </span>
      ) : null}
      {alertLabel ? (
        <span className="absolute top-1.5 left-1.5 bg-signal-red px-1.5 py-0.5 font-mono text-[0.5rem] tracking-wider text-obsidian uppercase">
          {alertLabel}
        </span>
      ) : null}
    </div>
  );
}

/**
 * Scene 05 — ISG360 management panel preview. A marketing-site product preview with
 * representative data; not the real ISG360 application.
 */
export function PlatformPreview() {
  const t = useTranslations("platform");
  const reduced = useReducedMotion();
  const [tab, setTab] = useState<Tab>("overview");
  const typeLabel = (k: EventType) => t(`types.${k}`);
  const days = t.raw("days") as string[];
  const audit = t.raw("audit") as string[];

  const tabs: Array<{ key: Tab; icon: typeof LayoutGrid }> = [
    { key: "overview", icon: LayoutGrid },
    { key: "cameras", icon: Camera },
    { key: "events", icon: ListChecks },
    { key: "audit", icon: ClipboardList },
  ];

  const kpis = [
    { label: t("kpi.openViolations"), value: "7", tone: "text-signal-red" },
    { label: t("kpi.camerasOnline"), value: "4/6", tone: "text-offwhite" },
    { label: t("kpi.eventsToday"), value: "41", tone: "text-offwhite" },
    { label: t("kpi.avgResponse"), value: "4m 12s", tone: "text-offwhite" },
  ];

  return (
    <Reveal
      className="frame-corners border border-line bg-obsidian-2 shadow-[0_40px_120px_-40px_rgb(0_184_230/0.18)]"
      y={48}
    >
      {/* window chrome */}
      <div
        data-reveal
        className="hairline flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3"
      >
        <div className="flex items-center gap-3">
          <span className="font-display text-sm tracking-[0.2em] text-offwhite">ISG360</span>
          <span className="hidden font-mono text-[0.625rem] tracking-[0.14em] text-muted uppercase sm:inline">
            / {t("badge")}
          </span>
        </div>
        <span className="inline-flex items-center gap-2 border border-signal-amber/50 px-2 py-1 font-mono text-[0.625rem] tracking-[0.14em] text-signal-amber uppercase">
          <Activity aria-hidden className="size-3" /> {t("disclaimer").split(".")[0]}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[13rem_minmax(0,1fr)]">
        <div
          role="tablist"
          aria-label="ISG360"
          data-reveal
          className="hairline flex overflow-x-auto border-b md:flex-col md:border-r md:border-b-0"
        >
          {tabs.map(({ key, icon: Icon }) => (
            <button
              key={key}
              role="tab"
              type="button"
              id={`pp-tab-${key}`}
              aria-selected={tab === key}
              aria-controls={`pp-panel-${key}`}
              onClick={() => setTab(key)}
              className={cn(
                "flex shrink-0 items-center gap-3 px-4 py-3 text-left text-sm transition-colors",
                tab === key
                  ? "bg-graphite text-offwhite md:shadow-[inset_2px_0_0_var(--color-cyan)]"
                  : "text-titanium/70 hover:text-offwhite",
              )}
            >
              <Icon
                aria-hidden
                className={cn("size-4", tab === key ? "text-cyan" : "text-muted")}
                strokeWidth={1.5}
              />
              {t(`tabs.${key}`)}
            </button>
          ))}
        </div>

        <div className="min-h-[30rem] p-4 md:p-6" data-reveal>
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              id={`pp-panel-${tab}`}
              role="tabpanel"
              aria-labelledby={`pp-tab-${tab}`}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {tab === "overview" ? (
                <div className="grid gap-4">
                  <dl className="grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-4">
                    {kpis.map((k) => (
                      <div key={k.label} className="bg-obsidian-2 p-4">
                        <dt className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
                          {k.label}
                        </dt>
                        <dd
                          className={cn(
                            "mt-2 font-display text-2xl tabular-nums md:text-3xl",
                            k.tone,
                          )}
                        >
                          {k.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div className="grid gap-4 xl:grid-cols-5">
                    <div className="xl:col-span-3">
                      <p className="mb-2 font-mono text-[0.625rem] tracking-[0.14em] text-titanium uppercase">
                        {t("cameraGrid")}
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {CAMERAS.map((c) => (
                          <CameraTile
                            key={c.id}
                            cam={c}
                            statusLabel={t(`status.${c.status}`)}
                            alertLabel={c.alert ? typeLabel(c.alert) : undefined}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="xl:col-span-2">
                      <p className="mb-2 font-mono text-[0.625rem] tracking-[0.14em] text-titanium uppercase">
                        {t("liveViolations")}
                      </p>
                      <ul className="divide-y divide-line border border-line">
                        {EVENTS.filter((e) => e.status !== "resolved").map((e, i) => (
                          <li key={i} className="flex items-center gap-3 px-3 py-2.5">
                            <span
                              aria-hidden
                              className={cn(
                                "h-7 w-0.5",
                                e.status === "open" ? "bg-signal-red" : "bg-signal-amber",
                              )}
                            />
                            <div className="flex-1">
                              <p className="text-sm text-offwhite">{typeLabel(e.type)}</p>
                              <p className="font-mono text-[0.5625rem] tracking-wider text-muted uppercase">
                                {e.cam} · {e.time} · {t(`eventStatus.${e.status}`)}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="border border-line p-4">
                    <EventsChart
                      title={t("eventsByType")}
                      days={days}
                      series={(Object.keys(SERIES) as EventType[]).map((k) => ({
                        key: k,
                        label: typeLabel(k),
                        values: SERIES[k],
                      }))}
                    />
                  </div>
                </div>
              ) : null}

              {tab === "cameras" ? (
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                  {CAMERAS.map((c) => (
                    <div key={c.id}>
                      <CameraTile
                        cam={c}
                        statusLabel={t(`status.${c.status}`)}
                        alertLabel={c.alert ? typeLabel(c.alert) : undefined}
                      />
                      <p className="mt-1.5 text-xs text-muted">{c.area}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              {tab === "events" ? (
                <div className="overflow-x-auto">
                  <p className="mb-3 font-mono text-[0.625rem] tracking-[0.14em] text-titanium uppercase">
                    {t("eventHistory")}
                  </p>
                  <table className="w-full min-w-[28rem] text-left text-sm">
                    <thead className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
                      <tr className="hairline border-b">
                        <th scope="col" className="py-2 font-normal">
                          {t("columns.time")}
                        </th>
                        <th scope="col" className="py-2 font-normal">
                          {t("columns.camera")}
                        </th>
                        <th scope="col" className="py-2 font-normal">
                          {t("columns.type")}
                        </th>
                        <th scope="col" className="py-2 font-normal">
                          {t("columns.status")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {EVENTS.map((e, i) => (
                        <tr key={i} className="hairline border-b">
                          <td className="py-3 font-mono text-xs text-titanium tabular-nums">
                            {e.time}
                          </td>
                          <td className="py-3 font-mono text-xs text-titanium">{e.cam}</td>
                          <td className="py-3 text-offwhite">{typeLabel(e.type)}</td>
                          <td className="py-3">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 font-mono text-[0.625rem] tracking-wider uppercase",
                                e.status === "open"
                                  ? "text-signal-red"
                                  : e.status === "acknowledged"
                                    ? "text-signal-amber"
                                    : "text-signal-green",
                              )}
                            >
                              <span aria-hidden className="size-1.5 bg-current" />
                              {t(`eventStatus.${e.status}`)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}

              {tab === "audit" ? (
                <div>
                  <p className="mb-3 font-mono text-[0.625rem] tracking-[0.14em] text-titanium uppercase">
                    {t("auditTitle")}
                  </p>
                  <ol className="hairline relative border-l">
                    {audit.map((a, i) => (
                      <li key={a} className="relative py-3 pl-6">
                        <span
                          aria-hidden
                          className="absolute top-[1.15rem] -left-[3px] size-1.5 bg-cyan"
                        />
                        <p className="font-mono text-[0.625rem] tracking-wider text-muted">
                          {AUDIT_TIMES[i]}
                        </p>
                        <p className="mt-0.5 text-sm text-offwhite">{a}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p data-reveal className="hairline border-t px-4 py-3 text-xs text-muted">
        {t("disclaimer")}
      </p>
    </Reveal>
  );
}
