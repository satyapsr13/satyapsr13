"use client";

import { motion, type Variants } from "framer-motion";
import { ArrowDownRight, Check, Compass, Copy, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { heroMetrics, profile, telemetry } from "@/lib/data";
import KudosButton from "./KudosButton";
import PacketMesh from "./PacketMesh";
import { usePortfolioOverlays } from "./PortfolioProvider";
import { CountUp, LiveDot } from "./ui";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.25 } },
};

const word: Variants = {
  hidden: { y: "110%", opacity: 0, filter: "blur(8px)" },
  show: {
    y: "0%",
    opacity: 1,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 120, damping: 18 },
  },
};

const fadeUp = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { delay, type: "spring", stiffness: 90, damping: 18 } },
});

function SplitWords({ text, className }: { text: string; className?: string }) {
  return (
    <span>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
          <motion.span variants={word} className={`inline-block ${className ?? ""}`}>
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Live-feeling uptime counter, starts when the page mounts. */
function UptimeClock() {
  const [s, setS] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setS(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return (
    <span className="tabular-nums text-zinc-500">
      t+{hh}:{mm}:{ss}
    </span>
  );
}

export function TelemetryBadge() {
  return (
    <motion.div
      variants={fadeUp(0.1)}
      className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-white/[0.08] bg-panel/80 py-1.5 pl-3 pr-4 font-mono text-[11px] text-zinc-300 backdrop-blur-md sm:text-xs"
    >
      <span className="flex items-center gap-2 text-uptime">
        <LiveDot />
        SYSTEM TELEMETRY
      </span>
      {telemetry.map((t) => (
        <span key={t.label} className="flex items-center gap-3">
          <span className="text-white/15">|</span>
          <span>
            <span className="text-uptime">{t.value}</span> {t.label}
          </span>
        </span>
      ))}
      <span className="hidden items-center gap-3 md:flex">
        <span className="text-white/15">|</span>
        <UptimeClock />
      </span>
    </motion.div>
  );
}

export default function Hero() {
  const { openResume, openMissionDispatch, copyRecruiterPitch, copiedPitch } =
    usePortfolioOverlays();

  return (
    <section id="top" className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-24">
      {/* grid + packet mesh share the same origin so packets ride the lines */}
      <div className="absolute inset-0 -z-10 mask-spotlight">
        <div className="grid-lines absolute inset-0" />
        <PacketMesh />
      </div>
      <div
        aria-hidden
        className="absolute left-1/2 top-[-20%] -z-10 h-[620px] w-[920px] -translate-x-1/2 rounded-full bg-signal/[0.07] blur-[120px]"
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto w-full max-w-6xl px-6 pb-16"
      >
        <div className="flex flex-wrap items-center gap-3">
          <TelemetryBadge />
          <motion.div variants={fadeUp(0.15)}>
            <KudosButton compact />
          </motion.div>
        </div>

        <h1 className="mt-8 text-[clamp(2.6rem,7vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white">
          <SplitWords text={profile.name} />
          <br />
          <SplitWords
            text="I build systems that"
            className="bg-gradient-to-b from-zinc-300 to-zinc-500 bg-clip-text text-transparent"
          />
          <SplitWords text="don't flinch." className="text-signal" />
        </h1>

        <motion.p variants={fadeUp(0.9)} className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-400">
          <span className="font-mono text-sm text-zinc-500">&gt; </span>
          <span className="text-zinc-200">{profile.role}</span> {profile.subRole}. {profile.summary}
        </motion.p>

        <motion.div variants={fadeUp(1.05)} className="mt-9 flex flex-wrap items-center gap-3">
          <a
            href="#architecture"
            className="group inline-flex items-center gap-2 rounded-lg bg-signal px-5 py-3 text-sm font-semibold text-obsidian transition hover:shadow-glow"
          >
            Explore the architectures
            <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
          </a>
          <button
            type="button"
            onClick={openResume}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-5 py-3 text-sm font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.05]"
          >
            <FileText className="h-4 w-4" />
            Résumé.pdf
          </button>
          <button
            type="button"
            onClick={() => void copyRecruiterPitch()}
            className="inline-flex items-center gap-2 rounded-lg border border-uptime/30 bg-uptime/10 px-4 py-3 font-mono text-xs text-uptime transition hover:border-uptime/60"
          >
            {copiedPitch ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiedPitch ? "Pitch Copied" : "Copy Recruiter Pitch"}
          </button>
          <button
            type="button"
            onClick={() => openMissionDispatch("contest")}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 font-mono text-xs text-amber-300 transition hover:border-amber-400/60"
          >
            <Compass className="h-4 w-4" />
            Challenge / Co-Pilot
          </button>
        </motion.div>

        <motion.dl
          variants={fadeUp(1.2)}
          className="mt-16 grid grid-cols-2 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.06] sm:grid-cols-4"
          style={{ gap: 1 }}
        >
          {heroMetrics.map((m) => (
            <div key={m.label} className="bg-obsidian/90 p-5 backdrop-blur">
              <dd className="font-mono text-3xl font-semibold text-white sm:text-4xl">
                <CountUp to={m.value} decimals={m.decimals ?? 0} suffix={m.suffix} />
              </dd>
              <dt className="mt-2 text-sm text-zinc-400">{m.label}</dt>
              <p className="mt-1 font-mono text-[11px] text-uptime/80">{m.detail}</p>
            </div>
          ))}
        </motion.dl>
      </motion.div>
    </section>
  );
}
