"use client";

import { animate, AnimatePresence, motion, useInView, useMotionValue } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Award,
  Bike,
  ChevronDown,
  Cpu,
  Flame,
  Footprints,
  Mountain,
  Send,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  stravaTelemetryData,
  type StravaActivityDiscipline,
  type StravaFeaturedActivity,
} from "@/src/data/data";
import PaceElevationSimulator from "./PaceElevationSimulator";
import { usePortfolioOverlays } from "./PortfolioProvider";

const DISCIPLINE_FILTERS: Array<"All" | StravaActivityDiscipline> = [
  "All",
  "Run",
  "Ride",
  "Recovery",
];

const DISCIPLINE_COLOR: Record<
  StravaActivityDiscipline,
  { stroke: string; glow: string; badge: string; text: string }
> = {
  Run: {
    stroke: "#10B981",
    glow: "rgba(16,185,129,0.45)",
    badge: "border-uptime/35 bg-uptime/10 text-uptime",
    text: "text-uptime",
  },
  Ride: {
    stroke: "#F59E0B",
    glow: "rgba(245,158,11,0.45)",
    badge: "border-amber-500/35 bg-amber-500/10 text-amber-300",
    text: "text-amber-300",
  },
  Recovery: {
    stroke: "#06B6D4",
    glow: "rgba(6,182,212,0.4)",
    badge: "border-signal/35 bg-signal/10 text-signal",
    text: "text-signal",
  },
};

function AnimatedRouteTrace({
  d,
  stroke,
  glow,
  replaySignal,
}: {
  d: string;
  stroke: string;
  glow: string;
  replaySignal: number;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const inView = useInView(svgRef, { once: true, margin: "-40px" });
  const pathLength = useMotionValue(0);

  useEffect(() => {
    if (!inView) return;
    pathLength.set(0);
    const controls = animate(pathLength, 1, { duration: 1.05, ease: "easeOut" });
    return () => controls.stop();
  }, [inView, replaySignal, pathLength]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 120 95"
      className="h-20 w-28 shrink-0 overflow-visible"
      aria-hidden
    >
      <path
        d={d}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <motion.path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={2.5}
        strokeLinecap="round"
        style={{
          pathLength,
          filter: `drop-shadow(0 0 6px ${glow})`,
        }}
      />
    </svg>
  );
}

function ActivityCard({ activity }: { activity: StravaFeaturedActivity }) {
  const [replay, setReplay] = useState(0);
  const theme = DISCIPLINE_COLOR[activity.discipline];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      onMouseEnter={() => setReplay((r) => r + 1)}
      className="group flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-obsidian/90 p-4 transition-colors hover:border-white/[0.18]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className={`chip ${theme.badge}`}>{activity.discipline}</span>
          <h4 className="mt-2.5 text-sm font-semibold text-white">{activity.title}</h4>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">{activity.note}</p>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-panel/80 p-2">
          <AnimatedRouteTrace
            d={activity.svgRoutePath}
            stroke={theme.stroke}
            glow={theme.glow}
            replaySignal={replay}
          />
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.06]">
        <div className="bg-panel px-2.5 py-2">
          <dd className="font-mono text-xs font-semibold text-white">{activity.distance}</dd>
          <dt className="font-mono text-[10px] text-zinc-500">distance</dt>
        </div>
        <div className="bg-panel px-2.5 py-2">
          <dd className="font-mono text-xs font-semibold text-zinc-200">{activity.movingTime}</dd>
          <dt className="font-mono text-[10px] text-zinc-500">moving</dt>
        </div>
        <div className="bg-panel px-2.5 py-2">
          <dd className={`truncate font-mono text-xs font-semibold ${theme.text}`}>
            {activity.paceOrElevation}
          </dd>
          <dt className="font-mono text-[10px] text-zinc-500">
            {activity.discipline === "Ride" ? "output" : "pace"}
          </dt>
        </div>
      </dl>
    </motion.article>
  );
}

export default function StravaTelemetry() {
  const { openMissionDispatch } = usePortfolioOverlays();
  const [discipline, setDiscipline] = useState<"All" | StravaActivityDiscipline>("All");
  const [archOpen, setArchOpen] = useState(false);
  const [hoveredWeek, setHoveredWeek] = useState<string | null>(null);

  const {
    profileUrl,
    badge,
    title,
    subtitle,
    headlineMetrics,
    challengeBadges,
    weeklyRhythm,
    featuredActivities,
    architectureNote,
  } = stravaTelemetryData;

  const kpis = useMemo(
    () => [
      { label: "ACTIVE_STREAK", value: headlineMetrics.activeStreak, icon: Flame, tone: "text-amber-300" },
      { label: "ACTIVITIES", value: headlineMetrics.totalActivities, icon: Activity, tone: "text-signal" },
      { label: "BEST_15K", value: headlineMetrics.best15K, icon: Footprints, tone: "text-uptime" },
      { label: "BEST_5K_PACE", value: headlineMetrics.best5KPace, icon: Timer, tone: "text-uptime" },
      { label: "PEAK_CLIMB", value: headlineMetrics.peakClimb, icon: Mountain, tone: "text-amber-300" },
    ],
    [headlineMetrics],
  );

  const maxWeeklyMins = useMemo(
    () => Math.max(...weeklyRhythm.map((w) => w.activeMins), 1),
    [weeklyRhythm],
  );

  const filteredActivities = useMemo(() => {
    if (discipline === "All") return featuredActivities;
    return featuredActivities.filter((a) => a.discipline === discipline);
  }, [discipline, featuredActivities]);

  const activeWeekData = useMemo(
    () => weeklyRhythm.find((w) => w.week === hoveredWeek) ?? weeklyRhythm[weeklyRhythm.length - 1],
    [weeklyRhythm, hoveredWeek],
  );

  const syncMode = discipline === "Ride" ? "cycling" : "running";

  return (
    <div className="mb-14 rounded-2xl border border-white/[0.08] bg-panel/90 p-5 sm:p-6">
      {/* Header row */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/[0.06] pb-5 md:flex-row md:items-center">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-uptime">
            {badge}
          </p>
          <h3 className="mt-1.5 text-xl font-semibold text-white sm:text-2xl">{title}</h3>
          <p className="mt-1 max-w-2xl text-sm text-zinc-400">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={() => openMissionDispatch(syncMode)}
            className="inline-flex items-center gap-2 rounded-xl border border-uptime/40 bg-uptime/15 px-3.5 py-2 font-mono text-xs font-semibold text-uptime transition hover:border-uptime/70 hover:bg-uptime/20"
          >
            <Send className="h-3.5 w-3.5" />
            Sync Run / Ride
          </button>

          <a
            href={profileUrl}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-obsidian px-3.5 py-2 font-mono text-xs text-zinc-300 transition hover:border-amber-400/50 hover:text-amber-300"
          >
            <span>Strava</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>

      {/* Top KPI Strip (5 headline metrics) */}
      <dl className="mb-5 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-obsidian/90 px-4 py-3.5">
              <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                <Icon className={`h-3 w-3 ${kpi.tone}`} />
                {kpi.label}
              </dt>
              <dd className={`mt-1.5 font-mono text-sm font-semibold ${kpi.tone}`}>{kpi.value}</dd>
            </div>
          );
        })}
      </dl>

      {/* Challenge Badges + Collapsible Architecture Pill */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {challengeBadges.map((b) => (
            <span
              key={b.id}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 font-mono text-xs text-amber-200 shadow-[0_0_20px_-8px_rgba(245,158,11,0.5)]"
            >
              {b.icon === "bike" ? (
                <Bike className="h-3.5 w-3.5 text-amber-300" />
              ) : (
                <Flame className="h-3.5 w-3.5 text-amber-300" />
              )}
              <span>{b.title}</span>
              <span className="inline-flex items-center gap-1 rounded bg-uptime/20 px-1.5 py-0.5 text-[10px] text-uptime">
                <Award className="h-2.5 w-2.5" />
                {b.status}
              </span>
            </span>
          ))}
        </div>

        <button
          type="button"
          aria-expanded={archOpen}
          onClick={() => setArchOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-obsidian px-3 py-1.5 font-mono text-[11px] text-zinc-300 transition hover:border-signal/50 hover:text-signal"
        >
          <Cpu className="h-3.5 w-3.5 text-signal" />
          <span>How It&apos;s Engineered</span>
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${archOpen ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Collapsible Architecture Note */}
      <AnimatePresence initial={false}>
        {archOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="mb-6 overflow-hidden"
          >
            <div className="rounded-2xl border border-signal/30 bg-obsidian/95 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-mono text-xs font-semibold text-signal">
                  <ShieldCheck className="h-4 w-4" />
                  {architectureNote.title}
                </p>
                <span className="chip border-white/10 text-zinc-400">route: /api/strava</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                {architectureNote.summary}
              </p>
              <ul className="mt-3 grid gap-2 md:grid-cols-3">
                {architectureNote.pillars.map((pillar) => (
                  <li
                    key={pillar}
                    className="rounded-xl border border-white/[0.06] bg-panel/80 p-3 font-mono text-[11px] leading-relaxed text-zinc-400"
                  >
                    {pillar}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 8-Week Rhythm Chart + Filterable Activity Cards */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: 8-Week Rhythm Bar Chart */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-obsidian/90 p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                8-Week Volume Trend
              </p>
              <span className="font-mono text-[11px] text-uptime">
                {activeWeekData.week} · {activeWeekData.activeMins}m active
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-3 font-mono text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-uptime" />
                Run ({activeWeekData.runKm} km)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-amber-400" />
                Ride ({activeWeekData.rideKm} km)
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-44 items-end gap-2.5 border-b border-white/[0.08] pb-2">
            {weeklyRhythm.map((w, idx) => {
              const totalPct = Math.max(14, (w.activeMins / maxWeeklyMins) * 100);
              const totalKm = Math.max(1, w.runKm + w.rideKm);
              const runPct = (w.runKm / totalKm) * 100;
              const ridePct = 100 - runPct;
              const isSelected = activeWeekData.week === w.week;

              return (
                <button
                  key={w.week}
                  type="button"
                  onMouseEnter={() => setHoveredWeek(w.week)}
                  onFocus={() => setHoveredWeek(w.week)}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none"
                >
                  <div
                    className={`flex w-full flex-col justify-end overflow-hidden rounded-t-md border transition-colors ${
                      isSelected ? "border-white/30" : "border-white/[0.06]"
                    }`}
                    style={{ height: `${totalPct}%` }}
                  >
                    <motion.div
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.55, delay: idx * 0.05, ease: "easeOut" }}
                      style={{ height: `${ridePct}%`, transformOrigin: "bottom" }}
                      className="w-full bg-amber-400/80 transition-opacity group-hover:bg-amber-400"
                    />
                    <motion.div
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.55, delay: idx * 0.05 + 0.06, ease: "easeOut" }}
                      style={{ height: `${runPct}%`, transformOrigin: "bottom" }}
                      className="w-full bg-uptime/85 transition-opacity group-hover:bg-uptime"
                    />
                  </div>
                  <span
                    className={`font-mono text-[10px] ${
                      isSelected ? "text-white" : "text-zinc-500"
                    }`}
                  >
                    {w.week}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-3 font-mono text-[10px] text-zinc-500">
            Hover any week bar to inspect run/ride volume · GPS start/end points stripped
          </p>
        </div>

        {/* Right: Filterable Privacy-Sanitized Activity Cards */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="tablist" aria-label="Filter Strava activities" className="flex flex-wrap gap-1.5">
              {DISCIPLINE_FILTERS.map((f) => {
                const active = discipline === f;
                return (
                  <button
                    key={f}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setDiscipline(f)}
                    className={`relative rounded-xl border px-3 py-1.5 font-mono text-xs transition-colors ${
                      active
                        ? "border-uptime/45 text-uptime"
                        : "border-white/[0.08] bg-obsidian text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="strava-filter-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-uptime/15"
                      />
                    )}
                    <span className="relative z-10">{f}</span>
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[11px] text-zinc-500">
              {filteredActivities.length} highlighted logs
            </span>
          </div>

          <motion.div layout className="grid gap-3 sm:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredActivities.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* Interactive Pace & Elevation Simulator */}
      <PaceElevationSimulator />
    </div>
  );
}
