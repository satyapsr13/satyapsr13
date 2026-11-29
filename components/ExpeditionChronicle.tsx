"use client";

import { AnimatePresence, motion, useMotionTemplate, useMotionValue } from "framer-motion";
import {
  ArrowUpRight,
  Compass,
  MapPin,
  Navigation,
  Plane,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  expeditionChronicleData,
  type ExpeditionMilestone,
} from "@/src/data/data";
import { usePortfolioOverlays } from "./PortfolioProvider";

function ChronicleThumb({ milestone }: { milestone: ExpeditionMilestone }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [milestone.thumbnailSrc]);

  if (failed || !milestone.thumbnailSrc) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-obsidian font-mono text-[11px] text-zinc-500">
        {milestone.location}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={milestone.thumbnailSrc}
      alt={`${milestone.title} — ${milestone.location} (satyapsr13)`}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  );
}

function FinaleUnchartedCard({
  onPlanTrip,
}: {
  onPlanTrip: () => void;
}) {
  const { nextTripCta } = expeditionChronicleData;
  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const glow = useMotionTemplate`radial-gradient(360px circle at ${mx}px ${my}px, rgba(245,158,11,0.16), transparent 70%)`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
      className="relative pl-8 sm:pl-10"
    >
      {/* Timeline finale node */}
      <span className="absolute left-0 top-7 flex h-4 w-4 items-center justify-center rounded-full border border-amber-400/60 bg-obsidian">
        <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
      </span>

      <div
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          mx.set(e.clientX - rect.left);
          my.set(e.clientY - rect.top);
        }}
        onPointerLeave={() => {
          mx.set(-300);
          my.set(-300);
        }}
        className="group relative overflow-hidden rounded-2xl border border-dashed border-amber-500/45 bg-obsidian/90 p-6 transition-colors duration-300 hover:border-amber-400/80"
      >
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: glow }}
        />

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3 w-3" />
              {nextTripCta.bannerBadge}
            </span>
            <span className="font-mono text-[11px] text-uptime">Next Waypoint: Uncharted</span>
          </div>

          <h4 className="mt-4 text-lg font-semibold text-white sm:text-xl">
            {nextTripCta.bannerTitle}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            {nextTripCta.bannerSubtitle}
          </p>

          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={onPlanTrip}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-5 py-2.5 text-sm font-semibold text-obsidian shadow-[0_0_28px_-6px_rgba(245,158,11,0.65)] transition hover:shadow-[0_0_34px_-4px_rgba(245,158,11,0.85)]"
          >
            <Plane className="h-4 w-4" />
            <span>{nextTripCta.primaryButtonLabel}</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default function ExpeditionChronicle() {
  const { openMissionDispatch } = usePortfolioOverlays();
  const { badge, title, subtitle, nextTripCta, milestones } = expeditionChronicleData;
  const [activeId, setActiveId] = useState<string>(milestones[milestones.length - 1]?.id ?? "");

  const activeMilestone = useMemo(
    () => milestones.find((m) => m.id === activeId) ?? milestones[0],
    [milestones, activeId],
  );

  const openGeneralTripDispatch = () => {
    openMissionDispatch("trip", undefined, nextTripCta.defaultWhatsAppMessage);
  };

  const openRouteTripDispatch = (milestone: ExpeditionMilestone) => {
    openMissionDispatch("trip", `${milestone.title} (${milestone.location})`);
  };

  return (
    <div className="mb-14 rounded-2xl border border-white/[0.08] bg-panel/90 p-5 sm:p-6">
      {/* Header */}
      <div className="mb-8 border-b border-white/[0.06] pb-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-400">
          {badge}
        </p>
        <h3 className="mt-1.5 text-xl font-semibold text-white sm:text-2xl">{title}</h3>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">{subtitle}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* 1. Left Sticky Active Waypoint HUD + Primary CTA */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-obsidian/95">
            {/* Orbital Waypoint Radar Header */}
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              <span className="flex items-center gap-1.5 text-amber-300">
                <Compass className="h-3.5 w-3.5" />
                ACTIVE_WAYPOINT_HUD
              </span>
              <span className="flex items-center gap-1.5 text-signal">
                <Navigation className="h-3 w-3" />
                {activeMilestone.lat.toFixed(2)}°N, {activeMilestone.lng.toFixed(2)}°E
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeMilestone.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <div className="relative h-44 w-full overflow-hidden border-b border-white/[0.06]">
                  <ChronicleThumb milestone={activeMilestone} />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-transparent" />
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <span className="chip border-amber-500/35 bg-obsidian/80 text-amber-300 backdrop-blur-md">
                      {activeMilestone.dateLabel}
                    </span>
                    <span className="chip border-uptime/30 bg-obsidian/80 text-uptime backdrop-blur-md">
                      {activeMilestone.elevationOrBadge}
                    </span>
                  </div>
                  <div className="absolute inset-x-3 bottom-3 flex items-center gap-1.5 font-mono text-[11px] text-zinc-200">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>
                      {activeMilestone.location} · {activeMilestone.region}
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    {activeMilestone.category}
                  </p>
                  <h4 className="mt-1 text-lg font-semibold text-white">
                    {activeMilestone.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {activeMilestone.highlight}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                    <a
                      href={activeMilestone.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1 font-mono text-xs text-amber-300 transition hover:text-amber-200"
                    >
                      View Archive
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => openRouteTripDispatch(activeMilestone)}
                      className="font-mono text-[11px] text-signal transition hover:underline"
                    >
                      {nextTripCta.cardButtonLabel} →
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Sticky HUD Action Button */}
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.99 }}
            onClick={openGeneralTripDispatch}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-400/50 bg-gradient-to-r from-amber-500/20 via-amber-500/15 to-signal/15 px-5 py-3.5 font-mono text-xs font-semibold text-amber-200 shadow-[0_0_28px_-6px_rgba(245,158,11,0.45)] transition hover:border-amber-300/80 hover:text-white"
          >
            <Plane className="h-4 w-4 text-amber-300" />
            <span>{nextTripCta.primaryButtonLabel}</span>
          </motion.button>
        </div>

        {/* 2. Right Column: 2024 -> 2026 Timeline Spine + Finale Card */}
        <div className="relative lg:col-span-7">
          <div
            aria-hidden
            className="absolute bottom-8 left-[7px] top-3 w-px bg-gradient-to-b from-signal/60 via-amber-500/40 to-amber-400/70"
          />

          <div className="space-y-5">
            {milestones.map((m) => {
              const isActive = m.id === activeMilestone.id;
              return (
                <motion.article
                  key={m.id}
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  onViewportEnter={() => setActiveId(m.id)}
                  onMouseEnter={() => setActiveId(m.id)}
                  onClick={() => setActiveId(m.id)}
                  className="relative cursor-pointer pl-8 sm:pl-10"
                >
                  {/* Milestone spine dot */}
                  <span
                    className={`absolute left-0 top-6 flex h-4 w-4 items-center justify-center rounded-full border transition-colors ${
                      isActive
                        ? "border-amber-400 bg-obsidian shadow-[0_0_12px_rgba(245,158,11,0.6)]"
                        : "border-white/20 bg-obsidian"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isActive ? "bg-amber-400" : "bg-zinc-600"
                      }`}
                    />
                  </span>

                  <div
                    className={`rounded-2xl border p-4 transition-colors sm:p-5 ${
                      isActive
                        ? "border-amber-500/45 bg-obsidian/95"
                        : "border-white/[0.08] bg-obsidian/70 hover:border-white/20"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-amber-300">
                          {m.dateLabel}
                        </span>
                        <span className="text-zinc-700">·</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                          <MapPin className="h-3 w-3 text-signal" />
                          {m.location}
                        </span>
                      </div>

                      <span className="chip border-white/10 text-zinc-300">
                        {m.elevationOrBadge}
                      </span>
                    </div>

                    <h4 className="mt-2.5 text-base font-semibold text-white sm:text-lg">
                      {m.title}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{m.highlight}</p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                        {m.region}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveId(m.id);
                          openRouteTripDispatch(m);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 font-mono text-[11px] text-amber-300 transition hover:border-amber-400/70 hover:bg-amber-500/20"
                      >
                        <Plane className="h-3 w-3" />
                        {nextTripCta.cardButtonLabel}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}

            {/* 3. Chronicle Finale Banner Card */}
            <FinaleUnchartedCard onPlanTrip={openGeneralTripDispatch} />
          </div>
        </div>
      </div>
    </div>
  );
}
