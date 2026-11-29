"use client";

import {
  AnimatePresence,
  LayoutGroup,
  animate,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import { BookOpen, Flame, Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  VIEW_H,
  VIEW_W,
  pipelineIcon,
  pipelines,
  toneHex,
  type ArchEdge,
  type ArchNode,
  type Pipeline,
  type Tone,
} from "@/lib/architectures";
import { usePortfolioOverlays } from "./PortfolioProvider";
import { CountUp, LiveDot, SectionHeading } from "./ui";

/* ───────────────────────── geometry ───────────────────────── */

type Pt = { x: number; y: number };

function cubicMid(p0: Pt, p1: Pt, p2: Pt, p3: Pt): Pt {
  return {
    x: (p0.x + 3 * p1.x + 3 * p2.x + p3.x) / 8,
    y: (p0.y + 3 * p1.y + 3 * p2.y + p3.y) / 8,
  };
}

function edgeGeometry(a: Pt, b: Pt, shape: ArchEdge["shape"]) {
  if (shape === "loop-below") {
    const p0 = { x: a.x, y: a.y + 26 };
    const p1 = { x: a.x, y: a.y + 92 };
    const p2 = { x: b.x, y: b.y + 92 };
    const p3 = { x: b.x, y: b.y + 26 };
    return {
      d: `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`,
      mid: cubicMid(p0, p1, p2, p3),
    };
  }
  const mx = (a.x + b.x) / 2;
  const p1 = { x: mx, y: a.y };
  const p2 = { x: mx, y: b.y };
  return {
    d: `M ${a.x} ${a.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${b.x} ${b.y}`,
    mid: cubicMid(a, p1, p2, b),
  };
}

const isActive = (modes: string[] | undefined, mode: string) => !modes || modes.includes(mode);

/* ───────────────────────── diagram ───────────────────────── */

function Diagram({
  pipeline,
  mode,
  selected,
  onSelect,
  spike,
}: {
  pipeline: Pipeline;
  mode: string;
  selected: string;
  onSelect: (id: string) => void;
  spike: boolean;
}) {
  const reduce = useReducedMotion();
  const byId = useMemo(() => Object.fromEntries(pipeline.nodes.map((n) => [n.id, n])), [pipeline]);

  return (
    <div className="thin-scroll -mx-2 overflow-x-auto px-2 pb-2">
      <div className="relative mx-auto min-w-[760px]" style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}>
        {spike && (
          <div className="pointer-events-none absolute right-2 top-2 z-20 inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-rose-300 backdrop-blur-md">
            <Flame className="h-3 w-3 animate-pulse text-rose-400" />
            <span>10K RPS SPIKE · {pipeline.id === "rewards" ? "REDLOCK CONTENTION + DLX ROUTING" : "BURST LOAD"}</span>
          </div>
        )}
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <filter id="packet-glow" x="-200%" y="-200%" width="500%" height="500%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {pipeline.edges.map((e) => {
            const a = byId[e.from];
            const b = byId[e.to];
            const { d, mid } = edgeGeometry(a, b, e.shape);
            const active = isActive(e.modes, mode);
            const touching = e.from === selected || e.to === selected;
            const isDlxEdge = e.to === "dlx" || e.from === "dlx";
            const hex = spike && isDlxEdge ? toneHex.rose : toneHex[e.tone];
            const packetCount = spike ? Math.max(e.packets * 3, isDlxEdge ? 4 : 5) : e.packets;
            const dur = spike ? Math.max(0.38, e.dur * 0.45) : e.dur;
            return (
              <g key={e.id}>
                <path d={d} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={1.5} />
                <motion.path
                  d={d}
                  fill="none"
                  stroke={hex}
                  strokeLinecap="round"
                  strokeDasharray={active ? "4 8" : "2 7"}
                  className={active ? (dur > 3 ? "animate-dash-slow" : "animate-dash") : ""}
                  initial={false}
                  animate={{
                    opacity: active ? (spike || touching ? 0.95 : 0.55) : 0.08,
                    strokeWidth: active && (spike || touching) ? 2.2 : 1.5,
                  }}
                  transition={{ duration: 0.4 }}
                />
                {active &&
                  !reduce &&
                  Array.from({ length: packetCount }).map((_, i) => (
                    <circle key={`${e.id}-${mode}-${spike ? "s" : "n"}-${i}`} r={spike && isDlxEdge ? 3.5 : e.tone === "rose" ? 3.2 : 2.8} fill={hex} filter="url(#packet-glow)">
                      <animateMotion
                        dur={`${dur}s`}
                        begin={`-${((i * dur) / packetCount).toFixed(2)}s`}
                        repeatCount="indefinite"
                        path={d}
                      />
                    </circle>
                  ))}
                {e.label && (
                  <motion.text
                    x={mid.x}
                    y={mid.y - 8}
                    textAnchor="middle"
                    className="font-mono"
                    fontSize={11}
                    fill={hex}
                    stroke="#111114"
                    strokeWidth={5}
                    style={{ paintOrder: "stroke" }}
                    initial={false}
                    animate={{ opacity: active ? 1 : 0.15 }}
                  >
                    {spike && isDlxEdge && e.to === "dlx" ? "failed job → DLX" : e.label}
                  </motion.text>
                )}
              </g>
            );
          })}
        </svg>

        {pipeline.nodes.map((n) => (
          <NodeChip
            key={n.id}
            node={n}
            pipelineId={pipeline.id}
            active={isActive(n.modes, mode)}
            selected={selected === n.id}
            spike={spike}
            onSelect={() => onSelect(n.id)}
          />
        ))}
      </div>
    </div>
  );
}

function NodeChip({
  node,
  pipelineId,
  active,
  selected,
  spike,
  onSelect,
}: {
  node: ArchNode;
  pipelineId: string;
  active: boolean;
  selected: boolean;
  spike: boolean;
  onSelect: () => void;
}) {
  const Icon = node.icon;
  const isContended = spike && active && (node.id === "redlock" || node.id === "dlx");
  const hex = isContended ? toneHex.amber : toneHex[node.tone];
  return (
    <div
      className="absolute"
      style={{
        left: `${(node.x / VIEW_W) * 100}%`,
        top: `${(node.y / VIEW_H) * 100}%`,
        transform: "translate(-50%, -50%)",
      }}
    >
      <motion.button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        animate={{
          opacity: active ? 1 : 0.32,
          filter: active ? "grayscale(0)" : "grayscale(1)",
          boxShadow: isContended
            ? ["0 0 0 1px rgba(245,158,11,0.5)", "0 0 24px 0 rgba(245,158,11,0.35)", "0 0 0 1px rgba(245,158,11,0.5)"]
            : "none",
        }}
        transition={
          isContended
            ? { duration: 1.1, repeat: Infinity }
            : { type: "spring", stiffness: 300, damping: 24 }
        }
        className="relative flex w-[134px] items-center gap-2.5 rounded-xl border border-white/[0.09] bg-panel px-2.5 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-signal"
      >
        {selected && (
          <motion.span
            layoutId={`node-ring-${pipelineId}`}
            className="absolute -inset-px rounded-xl"
            style={{ boxShadow: `0 0 0 1px ${hex}, 0 0 28px -6px ${hex}` }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          />
        )}
        <span
          className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{ background: `${hex}1A`, color: hex }}
        >
          <Icon className="h-4 w-4" />
        </span>
        <span className="relative min-w-0">
          <span className="block truncate text-[12.5px] font-semibold text-zinc-100">{node.label}</span>
          <span className="block truncate font-mono text-[10px] text-zinc-500">
            {isContended && node.id === "redlock"
              ? "contention guard"
              : isContended && node.id === "dlx"
                ? "absorbing retries"
                : node.sub}
          </span>
        </span>
      </motion.button>
    </div>
  );
}

/* ───────────────────────── panels ───────────────────────── */

function NodeDetail({ node }: { node: ArchNode }) {
  const hex = toneHex[node.tone];
  const Icon = node.icon;
  return (
    <div className="card h-full p-6">
      <p className="eyebrow mb-4 text-zinc-500">inspect://node</p>
      <AnimatePresence mode="wait">
        <motion.div
          key={node.id}
          initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
          transition={{ duration: 0.25 }}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: `${hex}1A`, color: hex }}>
              <Icon className="h-5 w-5" />
            </span>
            <h4 className="text-lg font-semibold text-white">{node.detail.title}</h4>
          </div>
          <p className="mt-4 leading-relaxed text-zinc-400">{node.detail.body}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {node.detail.tags.map((t) => (
              <span key={t} className="chip" style={{ borderColor: `${hex}40`, color: hex }}>
                {t}
              </span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const REPLAY_SCALE = 0.4; // replay at 2.5× real time

function LatencyRace({ spike }: { spike: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [run, setRun] = useState(0);
  const [legacy, setLegacy] = useState(0);
  const [fast, setFast] = useState(0);

  useEffect(() => {
    if (!inView) return;
    setLegacy(0);
    setFast(0);
    const c1 = animate(0, 1, { duration: 9 * REPLAY_SCALE, ease: "linear", onUpdate: setLegacy });
    const c2 = animate(0, 1, { duration: 1.5 * REPLAY_SCALE, ease: "linear", onUpdate: setFast });
    return () => {
      c1.stop();
      c2.stop();
    };
  }, [inView, run, spike]);

  const rows = [
    {
      label: spike ? "Legacy DB query (10K RPS)" : "Legacy DB query",
      progress: legacy,
      max: 9,
      range: spike ? "timeout / saturated" : "8–10s",
      tone: (spike ? "rose" : "amber") as Tone,
    },
    {
      label: spike ? "Meilisearch index (10K RPS)" : "Meilisearch index",
      progress: fast,
      max: 1.5,
      range: "1–2s",
      tone: "emerald" as Tone,
    },
  ];

  return (
    <div ref={ref} className="card h-full p-6">
      <div className="mb-5 flex items-center justify-between gap-2">
        <p className="eyebrow text-zinc-500">trace://search_latency</p>
        <div className="flex items-center gap-2">
          {spike && (
            <span className="rounded-md border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] text-rose-300">
              10K RPS BURST
            </span>
          )}
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition hover:border-signal/50 hover:text-signal"
          >
            {legacy >= 1 ? <RotateCcw className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            replay
          </button>
        </div>
      </div>

      <div className="space-y-5">
        {rows.map((r) => {
          const hex = toneHex[r.tone];
          const done = r.progress >= 1;
          return (
            <div key={r.label}>
              <div className="mb-2 flex items-baseline justify-between font-mono text-xs">
                <span className="text-zinc-300">{r.label}</span>
                <span style={{ color: hex }} className="tabular-nums">
                  {done ? r.range : `${(r.progress * r.max).toFixed(1)}s`}
                </span>
              </div>
              <div className="relative h-2.5 overflow-hidden rounded-full bg-white/[0.05]">
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    width: `${r.progress * (r.max / 10) * 100}%`,
                    background: `linear-gradient(90deg, ${hex}55, ${hex})`,
                    boxShadow: `0 0 12px ${hex}80`,
                  }}
                />
              </div>
            </div>
          );
        })}
        <div className="flex justify-between font-mono text-[10px] text-zinc-600">
          <span>0s</span>
          <span>5s</span>
          <span>10s</span>
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between border-t border-white/[0.06] pt-5">
        <div>
          <p className="font-mono text-4xl font-semibold text-uptime">
            −<CountUp to={80} suffix="%" />
          </p>
          <p className="mt-1 text-sm text-zinc-500">query response latency</p>
        </div>
        <p className="max-w-[150px] text-right font-mono text-[10px] leading-relaxed text-zinc-600">
          representative replay at 2.5× speed
        </p>
      </div>
    </div>
  );
}

type Sim = {
  queue: number[];
  holders: number[];
  processed: number;
  doubleSpends: number;
  contentionBlocks: number;
  dlxRetries: number;
  flash: boolean;
};

const SEED_ID = 4821;
const freshSim = (): Sim => ({
  queue: Array.from({ length: 6 }, (_, i) => SEED_ID + i),
  holders: [],
  processed: 0,
  doubleSpends: 0,
  contentionBlocks: 0,
  dlxRetries: 0,
  flash: false,
});

function LockSimulator({ mode, spike }: { mode: string; spike: boolean }) {
  const nextId = useRef(SEED_ID + 6);
  const make = () => nextId.current++;
  const [sim, setSim] = useState<Sim>(freshSim);
  const locked = mode === "locked";

  useEffect(() => {
    nextId.current = SEED_ID + 6;
    setSim(freshSim());
    const intervalMs = spike ? 320 : locked ? 700 : 750;
    const id = setInterval(() => {
      setSim((s) => {
        const take = locked ? 1 : spike ? 3 : 2 + (Math.random() < 0.35 ? 1 : 0);
        const incoming = spike ? take + 1 : take;
        const done = s.holders.length;
        const holders = s.queue.slice(0, take);
        const queue = [...s.queue.slice(take), ...Array.from({ length: incoming }, make)].slice(0, spike ? 12 : 6);
        // Without a lock, concurrent writers on the same wallet race; some collide.
        const collided = !locked && holders.length > 1 && Math.random() < (spike ? 0.85 : 0.6);
        const blocked = locked && spike ? Math.floor(Math.random() * 4) + 2 : locked ? 1 : 0;
        const dlx = spike && Math.random() < 0.55 ? 1 : 0;
        return {
          queue,
          holders,
          processed: s.processed + done,
          doubleSpends: s.doubleSpends + (collided ? holders.length - 1 : 0),
          contentionBlocks: s.contentionBlocks + blocked,
          dlxRetries: s.dlxRetries + dlx,
          flash: collided || (spike && locked && dlx > 0),
        };
      });
    }, intervalMs);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked, spike]);

  const holdHex = locked ? toneHex.emerald : toneHex.rose;
  const drift = sim.doubleSpends * 10;

  return (
    <div className="card h-full p-6">
      <div className="mb-5 flex items-center justify-between gap-2">
        <p className="eyebrow text-zinc-500">sim://wallet:u_1042</p>
        <span className="flex items-center gap-2 font-mono text-[11px]" style={{ color: holdHex }}>
          <LiveDot color={locked ? "bg-uptime" : "bg-rose-500"} />
          {spike ? (locked ? "10K RPS · GUARDED" : "10K RPS · RACING") : locked ? "LOCK GUARDED" : "UNGUARDED"}
        </span>
      </div>

      <LayoutGroup>
        <div className="flex items-stretch gap-3">
          <motion.div
            animate={{
              borderColor: sim.flash
                ? locked
                  ? "rgba(245,158,11,0.8)"
                  : "rgba(244,63,94,0.8)"
                : `${holdHex}55`,
              backgroundColor: sim.flash
                ? locked
                  ? "rgba(245,158,11,0.12)"
                  : "rgba(244,63,94,0.12)"
                : "rgba(255,255,255,0.02)",
            }}
            className="flex min-h-[64px] w-[112px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed p-2"
          >
            <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">
              {locked ? "lock held" : "writers"}
            </span>
            <div className="flex flex-col gap-1">
              {sim.holders.map((id) => (
                <Token key={id} id={id} hex={holdHex} />
              ))}
            </div>
          </motion.div>
          <div className="flex min-w-0 flex-1 flex-wrap content-center gap-1.5 overflow-hidden">
            {sim.queue.map((id) => (
              <Token key={id} id={id} hex={spike ? toneHex.amber : toneHex.zinc} />
            ))}
          </div>
        </div>
      </LayoutGroup>

      <dl className={`mt-6 grid gap-px overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.06] ${spike ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
        <Stat label="committed" value={sim.processed} hex={toneHex.cyan} />
        <Stat label="double-spends" value={sim.doubleSpends} hex={sim.doubleSpends ? toneHex.rose : toneHex.emerald} />
        {spike ? (
          <>
            <Stat label="redlock blocks" value={sim.contentionBlocks} hex={toneHex.amber} />
            <Stat label="dlx safe retries" value={sim.dlxRetries} hex={toneHex.emerald} />
          </>
        ) : (
          <Stat label="ledger drift" value={`₱${drift}`} hex={drift ? toneHex.rose : toneHex.emerald} />
        )}
      </dl>
      <p className="mt-4 text-sm leading-relaxed text-zinc-500">
        {spike
          ? locked
            ? "Under 10K RPS contention, Redis RedLock serializes hot wallet writes while failed downstream jobs safely route to RabbitMQ DLX for backoff retry."
            : "Under 10K RPS without RedLock, concurrent writers collide on the same balance and corrupt ledger state."
          : locked
            ? "One holder per wallet key. Every other request waits its turn, so balances never diverge."
            : "Concurrent writers read the same balance and both commit. Toggle RedLock to see it go to zero."}
      </p>
      <p className="mt-2 font-mono text-[10px] text-zinc-600">illustrative simulation · ₱10 per txn</p>
    </div>
  );
}

function Token({ id, hex }: { id: number; hex: string }) {
  return (
    <motion.span
      layoutId={`tok-${id}`}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="rounded-md border px-1.5 py-0.5 font-mono text-[10px]"
      style={{ borderColor: `${hex}66`, color: hex, background: `${hex}12` }}
    >
      txn#{id}
    </motion.span>
  );
}

function Stat({ label, value, hex }: { label: string; value: number | string; hex: string }) {
  return (
    <div className="bg-panel px-3 py-3">
      <dd className="font-mono text-xl font-semibold tabular-nums" style={{ color: hex }}>
        {value}
      </dd>
      <dt className="mt-0.5 font-mono text-[10px] text-zinc-500">{label}</dt>
    </div>
  );
}

/* ───────────────────────── section ───────────────────────── */

export default function ArchitectureExplorer() {
  const [pid, setPid] = useState<Pipeline["id"]>("search");
  const [spike, setSpike] = useState(false);
  const { openCaseStudy } = usePortfolioOverlays();
  const pipeline = pipelines.find((p) => p.id === pid)!;
  const [modes, setModes] = useState<Record<string, string>>(() =>
    Object.fromEntries(pipelines.map((p) => [p.id, p.defaultMode])),
  );
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(pipelines.map((p) => [p.id, p.defaultNode])),
  );
  const mode = modes[pid];
  const node = pipeline.nodes.find((n) => n.id === selected[pid]) ?? pipeline.nodes[0];
  const studyId = pid === "search" ? "meilisearch-catalog" : "yuspin-redlock";

  return (
    <section id="architecture" className="relative scroll-mt-24 py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          index="01"
          eyebrow="System Architecture Explorer"
          title={
            <>
              Two production pipelines. <span className="text-zinc-500">Click any node.</span>
            </>
          }
          lede="Real systems I designed and shipped at CogitX AI. Toggle the mode to compare before and after, then inspect individual components."
        />

        {/* pipeline tabs + 10K RPS spike simulator */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" className="inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-panel p-1">
            {pipelines.map((p) => {
              const Icon = pipelineIcon[p.id];
              const on = p.id === pid;
              return (
                <button
                  key={p.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setPid(p.id)}
                  className={`relative flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                    on ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId="arch-tab"
                      className="absolute inset-0 rounded-lg border border-signal/30 bg-signal/10"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <Icon className={`relative h-4 w-4 ${on ? "text-signal" : ""}`} />
                  <span className="relative">
                    <span className="mr-2 font-mono text-[10px] text-zinc-500">{p.code}</span>
                    {p.tab}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={spike}
            onClick={() => setSpike((s) => !s)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 font-mono text-xs transition ${
              spike
                ? "border-rose-500/50 bg-rose-500/15 text-rose-200 shadow-[0_0_24px_-6px_rgba(244,63,94,0.5)]"
                : "border-white/[0.09] bg-panel text-zinc-300 hover:border-amber-500/40 hover:text-amber-300"
            }`}
          >
            <Flame className={`h-3.5 w-3.5 ${spike ? "animate-pulse text-rose-400" : "text-amber-400"}`} />
            {spike ? "10K RPS Spike Active" : "Simulate 10K RPS Spike"}
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={pid}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="card overflow-hidden">
              <div className="grid-lines pointer-events-none absolute inset-0 opacity-60 mask-spotlight" />
              <div className="relative flex flex-col gap-4 border-b border-white/[0.06] p-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-2xl">
                  <h3 className="text-xl font-semibold text-white">{pipeline.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{pipeline.summary}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {pipeline.stack.map((s) => (
                      <span key={s} className="chip">
                        {s}
                      </span>
                    ))}
                    <button
                      type="button"
                      onClick={() => openCaseStudy(studyId)}
                      className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-signal/35 bg-signal/10 px-2.5 py-1 font-mono text-[11px] text-signal transition hover:border-signal/60"
                    >
                      <BookOpen className="h-3 w-3" />
                      Read Case Study
                    </button>
                  </div>
                </div>

                {/* mode toggle */}
                <div className="inline-flex shrink-0 self-start rounded-lg border border-white/[0.08] bg-obsidian p-1">
                  {pipeline.modes.map((m) => {
                    const on = m.id === mode;
                    const hex = toneHex[m.tone];
                    return (
                      <button
                        key={m.id}
                        onClick={() => setModes((s) => ({ ...s, [pid]: m.id }))}
                        className={`relative rounded-md px-3 py-1.5 font-mono text-xs transition-colors ${
                          on ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                        }`}
                      >
                        {on && (
                          <motion.span
                            layoutId={`mode-${pid}`}
                            className="absolute inset-0 rounded-md"
                            style={{ background: `${hex}22`, boxShadow: `inset 0 0 0 1px ${hex}66` }}
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          />
                        )}
                        <span className="relative">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="relative p-4 sm:p-6">
                <Diagram
                  pipeline={pipeline}
                  mode={mode}
                  selected={node.id}
                  spike={spike}
                  onSelect={(id) => setSelected((s) => ({ ...s, [pid]: id }))}
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <NodeDetail node={node} />
              {pid === "search" ? <LatencyRace spike={spike} /> : <LockSimulator mode={mode} spike={spike} />}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
