"use client";

import { animate, motion, useInView, useMotionValue } from "framer-motion";
import { ArrowUpRight, BookOpen, ShieldCheck, Smartphone, Star } from "lucide-react";
import { useEffect, useRef } from "react";
import { profile, rishteyy } from "@/lib/data";
import { usePortfolioOverlays } from "./PortfolioProvider";
import { SectionHeading, SpotlightCard } from "./ui";

/** Tiny SVG "stability" sparkline — crash rate pinned near zero. */
function StabilityLine() {
  const pts = [8, 6, 7, 4, 5, 3, 3, 2, 2, 1.5, 1.2, 1, 1, 0.8, 0.8, 0.7];
  const w = 260;
  const h = 56;
  const max = 10;
  const d = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${(i / (pts.length - 1)) * w} ${h - (p / max) * h}`)
    .join(" ");
  const svgRef = useRef<SVGSVGElement>(null);
  const inView = useInView(svgRef, { once: true });
  const pathLength = useMotionValue(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(pathLength, 1, { duration: 1.6, ease: "easeOut" });
    return () => controls.stop();
  }, [inView, pathLength]);

  return (
    <svg ref={svgRef} viewBox={`0 0 ${w} ${h}`} className="h-14 w-full" aria-hidden>
      <defs>
        <linearGradient id="stab" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L ${w} ${h} L 0 ${h} Z`} fill="url(#stab)" />
      <motion.path
        d={d}
        fill="none"
        stroke="#10B981"
        strokeWidth={1.5}
        style={{ pathLength }}
      />
    </svg>
  );
}

export default function Projects() {
  const { openCaseStudy } = usePortfolioOverlays();

  return (
    <section id="projects" className="relative scroll-mt-24 py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          index="03"
          eyebrow="Selected Work"
          title="Owning the whole path — from queue to pixel."
          lede="The backend is only half the system. I also own the client architecture that sits on top of it."
        />

        <div className="grid gap-4 lg:grid-cols-5">
          {/* Rishteyy */}
          <motion.div
            className="lg:col-span-3"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ type: "spring", stiffness: 70, damping: 18 }}
          >
            <SpotlightCard className="h-full p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow">Google Play · Production</p>
                  <h3 className="mt-3 text-2xl font-semibold text-white">{rishteyy.name}</h3>
                  <p className="text-zinc-400">{rishteyy.tagline}</p>
                </div>
                <span className="chip border-amber-400/30 text-amber-300">
                  <Star className="h-3 w-3 fill-current" /> {rishteyy.rating}
                </span>
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.06] sm:grid-cols-4">
                {rishteyy.metrics.map((m) => (
                  <div key={m.label} className="bg-panel p-4">
                    <dd className="font-mono text-2xl font-semibold text-white">{m.value}</dd>
                    <dt className="mt-1 font-mono text-[11px] text-zinc-500">{m.label}</dt>
                  </div>
                ))}
              </dl>

              <ul className="mt-6 space-y-2.5">
                {rishteyy.bullets.map((b) => (
                  <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-zinc-400">
                    <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-signal" />
                    {b}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-5">
                <div className="flex flex-wrap gap-1.5">
                  {rishteyy.stack.map((s) => (
                    <span key={s} className="chip">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => openCaseStudy("rishteyy-scale")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-signal/30 bg-signal/10 px-3 py-1.5 font-mono text-xs text-signal transition hover:border-signal/60 hover:bg-signal/15"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Case Study
                  </button>
                  <a
                    href={profile.links.rishteyy}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-1 font-mono text-xs text-signal"
                  >
                    view on play store
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Flutter ownership */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ type: "spring", stiffness: 70, damping: 18, delay: 0.08 }}
          >
            <SpotlightCard className="flex h-full flex-col p-6 sm:p-8" color="16,185,129">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-uptime/10 text-uptime">
                    <Smartphone className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-white">Flutter Architecture</p>
                    <p className="font-mono text-[11px] text-zinc-500">Yufin Merchant + 2 more</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openCaseStudy("rishteyy-scale")}
                  className="rounded-lg border border-uptime/30 bg-uptime/10 px-2.5 py-1 font-mono text-[11px] text-uptime transition hover:border-uptime/60"
                >
                  deep dive ↗
                </button>
              </div>

              <div className="mt-8">
                <p className="font-mono text-5xl font-semibold text-uptime">99.9%</p>
                <p className="mt-1 text-sm text-zinc-400">crash-free across 3 production apps</p>
              </div>

              <div className="mt-6">
                <StabilityLine />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-600">
                  <span>crash rate ↓</span>
                  <span>illustrative</span>
                </div>
              </div>

              <ul className="mt-auto space-y-2 pt-6 font-mono text-xs text-zinc-400">
                {["10K+ MAU", "Clean Architecture · BLoC", "Resilient offline sync"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-uptime" />
                    {t}
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
