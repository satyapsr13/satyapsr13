"use client";

import { motion } from "framer-motion";
import { Activity, Bike, Footprints, Gauge, HeartPulse, Mountain, Send } from "lucide-react";
import { useMemo, useState } from "react";
import { usePortfolioOverlays } from "./PortfolioProvider";

type SimDiscipline = "Run" | "Ride";
type SplitStrategy = "steady" | "negative";

const RUN_PRESETS = [
  { label: "5K PR", distance: 5, elevation: 20 },
  { label: "10K", distance: 10, elevation: 60 },
  { label: "15K Base", distance: 15, elevation: 120 },
  { label: "21.1K Half", distance: 21.1, elevation: 180 },
];

const RIDE_PRESETS = [
  { label: "20 km Spin", distance: 20, elevation: 120 },
  { label: "32.5 km Climb", distance: 32.5, elevation: 412 },
  { label: "40.2 km Loop", distance: 40.2, elevation: 220 },
  { label: "42.6 km Dawn", distance: 42.6, elevation: 540 },
  { label: "60 km Endurance", distance: 60, elevation: 620 },
];

function formatDuration(totalSeconds: number): string {
  const rounded = Math.max(0, Math.round(totalSeconds));
  const hrs = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatPace(secPerKm: number): string {
  const rounded = Math.max(180, Math.round(secPerKm));
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}:${String(secs).padStart(2, "0")} /km`;
}

export default function PaceElevationSimulator() {
  const { openMissionDispatch } = usePortfolioOverlays();
  const [discipline, setDiscipline] = useState<SimDiscipline>("Run");
  const [distance, setDistance] = useState<number>(15);
  const [elevation, setElevation] = useState<number>(120);
  const [strategy, setStrategy] = useState<SplitStrategy>("negative");

  const handleDisciplineChange = (next: SimDiscipline) => {
    setDiscipline(next);
    if (next === "Run") {
      setDistance(15);
      setElevation(120);
    } else {
      setDistance(42.6);
      setElevation(540);
    }
  };

  const sim = useMemo(() => {
    if (discipline === "Run") {
      // Anchored to real baselines: 5K @ 5:30/km (330s) and 15K @ 6:46/km (406s)
      const baseFlatPace =
        distance <= 5
          ? 330 - (5 - distance) * 4
          : distance <= 15
            ? 330 + ((distance - 5) / 10) * 76
            : 406 + (distance - 15) * 4;

      const elevPenaltyPerKm = (elevation / 100) * (12 / Math.max(1, distance / 5));
      const strategyDelta = strategy === "negative" ? -3 : 2;
      const avgPaceSec = baseFlatPace + elevPenaltyPerKm + strategyDelta;

      const firstHalfPace = strategy === "negative" ? avgPaceSec + 7 : avgPaceSec - 2;
      const secondHalfPace = strategy === "negative" ? avgPaceSec - 7 : avgPaceSec + 4;

      const totalSec = avgPaceSec * distance;
      const cadence = Math.round(Math.max(164, Math.min(184, 182 - (avgPaceSec - 330) * 0.12)));

      const hrZone =
        avgPaceSec <= 355
          ? { zone: "Zone 4", label: "Tempo / Threshold", tone: "text-amber-300" }
          : avgPaceSec <= 395
            ? { zone: "Zone 3", label: "Steady Aerobic", tone: "text-signal" }
            : { zone: "Zone 2", label: "Aerobic Base", tone: "text-uptime" };

      return {
        finishTime: formatDuration(totalSec),
        primaryPace: formatPace(avgPaceSec),
        primaryLabel: "projected pace",
        splitFirst: formatPace(firstHalfPace),
        splitSecond: formatPace(secondHalfPace),
        cadence: `${cadence} spm`,
        hrZone,
      };
    }

    // Ride: anchored to 40.2 km @ 21.5 km/h, 32.5 km @ +412m, 42.6 km @ +540m
    const baseFlatSpeed =
      distance <= 40.2
        ? 22.4 - (distance / 40.2) * 0.9
        : 21.5 - (distance - 40.2) * 0.05;
    const elevDrop = (elevation / 100) * 0.72;
    const strategyBoost = strategy === "negative" ? 0.3 : -0.15;
    const avgSpeed = Math.max(13.5, baseFlatSpeed - elevDrop + strategyBoost);

    const firstHalfSpeed = strategy === "negative" ? avgSpeed - 0.8 : avgSpeed + 0.4;
    const secondHalfSpeed = strategy === "negative" ? avgSpeed + 0.9 : avgSpeed - 0.5;
    const totalSec = (distance / avgSpeed) * 3600;
    const cadence = Math.round(Math.max(70, Math.min(92, 88 - (elevation / 100) * 1.9)));

    const hrZone =
      elevation >= 400 || avgSpeed >= 21
        ? { zone: "Zone 3–4", label: "Climb Threshold", tone: "text-amber-300" }
        : { zone: "Zone 2", label: "Endurance Cruise", tone: "text-uptime" };

    return {
      finishTime: formatDuration(totalSec),
      primaryPace: `${avgSpeed.toFixed(1)} km/h`,
      primaryLabel: "projected speed",
      splitFirst: `${firstHalfSpeed.toFixed(1)} km/h`,
      splitSecond: `${secondHalfSpeed.toFixed(1)} km/h`,
      cadence: `${cadence} rpm`,
      hrZone,
    };
  }, [discipline, distance, elevation, strategy]);

  const presets = discipline === "Run" ? RUN_PRESETS : RIDE_PRESETS;
  const distMin = discipline === "Run" ? 3 : 15;
  const distMax = discipline === "Run" ? 30 : 80;
  const distStep = discipline === "Run" ? 0.5 : 0.5;

  return (
    <div className="mt-6 rounded-2xl border border-white/[0.08] bg-obsidian/90 p-5">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.06] pb-4 md:flex-row md:items-center">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-signal">
            <Gauge className="h-3.5 w-3.5" />
            <span>sim://pace_elevation_estimator</span>
          </p>
          <h4 className="mt-1 text-base font-semibold text-white">
            Interactive Pace &amp; Elevation Simulator
          </h4>
          <p className="mt-0.5 text-xs text-zinc-400">
            Calibrated against 5K PR (5:30/km), 15K Base (1:41:38), 40.2km Ride (21.5 km/h), and +412m/+540m climbs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Simulator discipline"
            className="inline-flex rounded-xl border border-white/10 bg-panel p-1"
          >
            {(["Run", "Ride"] as const).map((d) => {
              const active = discipline === d;
              return (
                <button
                  key={d}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => handleDisciplineChange(d)}
                  className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition ${
                    active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="pace-sim-discipline"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-lg border border-signal/40 bg-signal/15"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {d === "Run" ? <Footprints className="h-3 w-3" /> : <Bike className="h-3 w-3" />}
                    {d}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              openMissionDispatch(
                discipline === "Ride" ? "cycling" : "running",
                `${distance} km · +${elevation}m (${sim.finishTime})`,
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-uptime/35 bg-uptime/10 px-3 py-2 font-mono text-[11px] text-uptime transition hover:border-uptime/60"
          >
            <Send className="h-3 w-3" />
            Challenge Target
          </button>
        </div>
      </div>

      {/* Presets + Sliders + Telemetry Outputs */}
      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          {/* Quick Presets */}
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => {
              const active = Math.abs(distance - p.distance) < 0.2 && elevation === p.elevation;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setDistance(p.distance);
                    setElevation(p.elevation);
                  }}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition ${
                    active
                      ? "border-amber-400/55 bg-amber-500/15 text-amber-200"
                      : "border-white/[0.08] bg-panel text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* Distance Slider */}
          <div>
            <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
              <label htmlFor="sim-distance" className="text-zinc-400">
                Distance
              </label>
              <span className="font-semibold tabular-nums text-white">{distance.toFixed(1)} km</span>
            </div>
            <input
              id="sim-distance"
              type="range"
              min={distMin}
              max={distMax}
              step={distStep}
              value={distance}
              aria-label="Simulated distance in kilometers"
              onChange={(e) => setDistance(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-white/10 accent-cyan-400"
            />
          </div>

          {/* Elevation Slider */}
          <div>
            <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
              <label htmlFor="sim-elevation" className="flex items-center gap-1.5 text-zinc-400">
                <Mountain className="h-3.5 w-3.5 text-amber-400" />
                Elevation Gain
              </label>
              <span className="font-semibold tabular-nums text-amber-300">+{elevation}m</span>
            </div>
            <input
              id="sim-elevation"
              type="range"
              min={0}
              max={800}
              step={20}
              value={elevation}
              aria-label="Simulated elevation gain in meters"
              onChange={(e) => setElevation(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-white/10 accent-amber-400"
            />
          </div>

          {/* Strategy Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="font-mono text-[11px] text-zinc-500">Split Pacing Strategy</span>
            <div className="inline-flex rounded-lg border border-white/10 bg-panel p-0.5 font-mono text-[11px]">
              {(
                [
                  { id: "steady", label: "Steady Aerobic" },
                  { id: "negative", label: "Negative Split" },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={strategy === s.id}
                  onClick={() => setStrategy(s.id)}
                  className={`rounded-md px-2.5 py-1 transition ${
                    strategy === s.id
                      ? "bg-uptime/15 text-uptime"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Outputs Grid */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-6">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.06]">
            <div className="bg-panel p-3.5">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                projected finish
              </dt>
              <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-white">
                {sim.finishTime}
              </dd>
            </div>
            <div className="bg-panel p-3.5">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                {sim.primaryLabel}
              </dt>
              <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-signal">
                {sim.primaryPace}
              </dd>
            </div>
            <div className="bg-panel p-3.5">
              <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                <Activity className="h-3 w-3 text-uptime" />
                est. cadence
              </dt>
              <dd className="mt-1 font-mono text-base font-semibold tabular-nums text-uptime">
                {sim.cadence}
              </dd>
            </div>
            <div className="bg-panel p-3.5">
              <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                <HeartPulse className="h-3 w-3 text-amber-400" />
                target hr zone
              </dt>
              <dd className={`mt-1 font-mono text-sm font-semibold ${sim.hrZone.tone}`}>
                {sim.hrZone.zone} · {sim.hrZone.label}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-panel/70 px-3.5 py-2.5 font-mono text-[11px]">
            <span className="text-zinc-400">
              1st Half: <span className="text-zinc-200">{sim.splitFirst}</span>
            </span>
            <span className="text-zinc-600">→</span>
            <span className="text-zinc-400">
              2nd Half: <span className="text-uptime">{sim.splitSecond}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
