"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

/* ───────────────────────── shared card shell ───────────────────────── */

function TelemetryCard({
  eyebrow,
  title,
  footer,
  badge,
  delay = 0,
  children,
}: {
  eyebrow: string;
  title: string;
  footer: string;
  badge?: ReactNode;
  delay?: number;
  children: ReactNode;
}) {
  const mx = useMotionValue(-320);
  const my = useMotionValue(-320);
  const glow = useMotionTemplate`radial-gradient(340px circle at ${mx}px ${my}px, rgba(6,182,212,0.12), transparent 70%)`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 120, damping: 20, delay }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      onPointerLeave={() => {
        mx.set(-320);
        my.set(-320);
      }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-panel/80 p-5 backdrop-blur-sm transition-colors duration-300 hover:border-signal/40 hover:shadow-glow"
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: glow }}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
            {eyebrow}
          </p>
          <h4 className="mt-1 text-base font-semibold text-white">{title}</h4>
        </div>
        {badge}
      </div>

      <div className="relative z-10 my-4">{children}</div>

      <p className="relative z-10 border-t border-white/[0.06] pt-3 font-mono text-[11px] text-zinc-400">
        {footer}
      </p>
    </motion.article>
  );
}

/* ───────────────────────── 1. Chess Card ───────────────────────── */

type Square = { col: number; row: number; algebraic: string };

const KNIGHT_TOUR: Square[] = [
  { col: 1, row: 3, algebraic: "b1" },
  { col: 2, row: 1, algebraic: "c3" },
  { col: 0, row: 2, algebraic: "a2" },
  { col: 2, row: 3, algebraic: "c1" },
  { col: 3, row: 1, algebraic: "d3" },
];

const CELL = 36;
const BOARD_OFFSET_X = 28;
const BOARD_OFFSET_Y = 12;

function centerOf(sq: Square) {
  return {
    x: BOARD_OFFSET_X + sq.col * CELL + CELL / 2,
    y: BOARD_OFFSET_Y + sq.row * CELL + CELL / 2,
  };
}

function ChessCard({ delay }: { delay: number }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (reduce || !autoPlay) return;
    const ms = hovered ? 1150 : 2100;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % KNIGHT_TOUR.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [reduce, autoPlay, hovered]);

  const current = KNIGHT_TOUR[step];
  const prev = KNIGHT_TOUR[(step - 1 + KNIGHT_TOUR.length) % KNIGHT_TOUR.length];
  const fromPt = centerOf(prev);
  const toPt = centerOf(current);
  // L-shaped SVG path (2 vertical/horizontal + 1 perpendicular)
  const elbowX = fromPt.x;
  const elbowY = toPt.y;
  const trailPath = `M ${fromPt.x} ${fromPt.y} L ${elbowX} ${elbowY} L ${toPt.x} ${toPt.y}`;

  const handleSimulateMove = () => {
    setStep((s) => (s + 1) % KNIGHT_TOUR.length);
  };

  return (
    <TelemetryCard
      eyebrow="STRATEGY // 64_SQUARES"
      title="Chess"
      footer="Tactical Pattern Recognition · Endgame Focus"
      delay={delay}
      badge={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleSimulateMove}
            className="rounded-lg border border-signal/35 bg-signal/10 px-2.5 py-1 font-mono text-[10px] text-signal transition hover:border-signal/60 hover:bg-signal/20"
          >
            Simulate Move
          </button>
          <button
            type="button"
            aria-pressed={autoPlay}
            onClick={() => setAutoPlay((v) => !v)}
            className="rounded-lg border border-white/10 bg-obsidian px-2 py-1 font-mono text-[10px] text-zinc-400 transition hover:text-white"
            title={autoPlay ? "Pause loop" : "Resume loop"}
          >
            {autoPlay ? "auto" : "step"}
          </button>
        </div>
      }
    >
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="flex flex-col items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-obsidian/90 p-3.5 sm:flex-row"
      >
        <svg viewBox="0 0 200 168" className="h-36 w-44 shrink-0" aria-hidden>
          {/* 4x4 tactical board */}
          {Array.from({ length: 4 }).map((_, row) =>
            Array.from({ length: 4 }).map((__, col) => {
              const isDark = (row + col) % 2 === 1;
              const isTarget = current.col === col && current.row === row;
              const isPrev = prev.col === col && prev.row === row;
              return (
                <g key={`${row}-${col}`}>
                  <rect
                    x={BOARD_OFFSET_X + col * CELL}
                    y={BOARD_OFFSET_Y + row * CELL}
                    width={CELL}
                    height={CELL}
                    rx={4}
                    fill={isDark ? "#111114" : "#18181D"}
                    stroke={isTarget ? "#06B6D4" : isPrev ? "rgba(6,182,212,0.35)" : "rgba(255,255,255,0.06)"}
                    strokeWidth={isTarget ? 1.4 : 0.8}
                  />
                  {isTarget && (
                    <motion.rect
                      key={`pulse-${step}`}
                      x={BOARD_OFFSET_X + col * CELL + 2}
                      y={BOARD_OFFSET_Y + row * CELL + 2}
                      width={CELL - 4}
                      height={CELL - 4}
                      rx={3}
                      fill="rgba(6,182,212,0.16)"
                      initial={{ opacity: 0.9 }}
                      animate={{ opacity: [0.9, 0.25, 0.55] }}
                      transition={{ duration: 0.9 }}
                    />
                  )}
                </g>
              );
            }),
          )}

          {/* Coordinate markers */}
          {["a", "b", "c", "d"].map((file, i) => (
            <text
              key={file}
              x={BOARD_OFFSET_X + i * CELL + CELL / 2}
              y={164}
              textAnchor="middle"
              fill="#06B6D4"
              fillOpacity={0.55}
              fontSize={9}
              fontFamily="monospace"
            >
              {file}
            </text>
          ))}
          {["4", "3", "2", "1"].map((rank, i) => (
            <text
              key={rank}
              x={14}
              y={BOARD_OFFSET_Y + i * CELL + CELL / 2 + 3}
              textAnchor="middle"
              fill="#06B6D4"
              fillOpacity={0.55}
              fontSize={9}
              fontFamily="monospace"
            >
              {rank}
            </text>
          ))}

          {/* L-shaped fading cyan trail */}
          <motion.path
            key={`trail-${step}`}
            d={trailPath}
            fill="none"
            stroke="#06B6D4"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="120"
            initial={reduce ? false : { strokeDashoffset: 120, opacity: 0.95 }}
            animate={{ strokeDashoffset: 0, opacity: 0.45 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          />

          {/* Minimalist geometric SVG Knight */}
          <motion.g
            initial={false}
            animate={{ x: toPt.x, y: toPt.y }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 260, damping: 22 }
            }
          >
            <circle r={11} fill="rgba(6,182,212,0.16)" stroke="#06B6D4" strokeWidth={1.2} />
            <path
              d="M -4 6 L 5 6 L 4 3 L 2 1 L 4 -3 L 2 -6 L -1 -5 L -4 -2 L -2 0 L -4 3 Z"
              fill="#E4E4E7"
              stroke="#06B6D4"
              strokeWidth={0.8}
              strokeLinejoin="round"
            />
          </motion.g>
        </svg>

        <div className="flex w-full flex-col justify-between gap-2 font-mono text-xs sm:w-auto sm:text-right">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-500">
              ACTIVE_LINE
            </span>
            <p className="mt-0.5 text-sm font-semibold text-signal">
              N{prev.algebraic} → N{current.algebraic}
            </p>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-panel px-2.5 py-1.5 text-[11px] text-zinc-300">
            Knight Fork · L-Path
          </div>
          <span className="text-[10px] text-zinc-500">
            Click &ldquo;Simulate Move&rdquo; to step
          </span>
        </div>
      </div>
    </TelemetryCard>
  );
}

/* ───────────────────────── 2. Competitive Coding Card ───────────────────────── */

const TREE_NODES = [
  { id: "root", label: "dp[n]", x: 110, y: 24, level: 0 },
  { id: "l1", label: "L", x: 58, y: 74, level: 1 },
  { id: "r1", label: "R", x: 162, y: 74, level: 1 },
  { id: "ll", label: "0", x: 30, y: 126, level: 2 },
  { id: "lr", label: "1", x: 86, y: 126, level: 2 },
  { id: "rl", label: "2", x: 134, y: 126, level: 2 },
  { id: "rr", label: "3", x: 190, y: 126, level: 2 },
];

const TREE_EDGES = [
  { id: "e1", x1: 110, y1: 24, x2: 58, y2: 74, step: 1, tone: "#06B6D4" },
  { id: "e2", x1: 110, y1: 24, x2: 162, y2: 74, step: 2, tone: "#10B981" },
  { id: "e3", x1: 58, y1: 74, x2: 30, y2: 126, step: 3, tone: "#06B6D4" },
  { id: "e4", x1: 58, y1: 74, x2: 86, y2: 126, step: 3, tone: "#10B981" },
  { id: "e5", x1: 162, y1: 74, x2: 134, y2: 126, step: 4, tone: "#10B981" },
  { id: "e6", x1: 162, y1: 74, x2: 190, y2: 126, step: 4, tone: "#06B6D4" },
];

const TICKER_ITEMS = ["Java", "DP", "Graphs", "520+ Solved"];

function CompetitiveCodingCard({ delay }: { delay: number }) {
  const reduce = useReducedMotion();
  const [pulseStep, setPulseStep] = useState(0);
  const [tickerIdx, setTickerIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(
      () => setPulseStep((s) => (s + 1) % 5),
      hovered ? 550 : 900,
    );
    return () => window.clearInterval(id);
  }, [reduce, hovered]);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      setTickerIdx((i) => (i + 1) % TICKER_ITEMS.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [reduce]);

  return (
    <TelemetryCard
      eyebrow="ALGORITHMS // O(log N)"
      title="Competitive Coding"
      footer="LeetCode · DSA & System Optimization"
      delay={delay}
      badge={
        <div className="flex h-6 items-center overflow-hidden rounded-lg border border-uptime/30 bg-uptime/10 px-2.5 font-mono text-[10px] text-uptime">
          <AnimatePresence mode="wait">
            <motion.span
              key={TICKER_ITEMS[tickerIdx]}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {TICKER_ITEMS[tickerIdx]}
            </motion.span>
          </AnimatePresence>
        </div>
      }
    >
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => setPulseStep((s) => (s + 1) % 5)}
        className="flex cursor-pointer flex-col items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-obsidian/90 p-3.5 sm:flex-row"
      >
        <svg viewBox="0 0 220 150" className="h-36 w-48 shrink-0" aria-hidden>
          {TREE_EDGES.map((e) => {
            const lit = pulseStep >= e.step;
            return (
              <g key={e.id}>
                <line
                  x1={e.x1}
                  y1={e.y1}
                  x2={e.x2}
                  y2={e.y2}
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth={1.6}
                />
                <motion.line
                  x1={e.x1}
                  y1={e.y1}
                  x2={e.x2}
                  y2={e.y2}
                  stroke={e.tone}
                  strokeWidth={2}
                  strokeDasharray="72"
                  initial={false}
                  animate={{
                    strokeDashoffset: lit ? 0 : 72,
                    opacity: lit ? 0.9 : 0.15,
                  }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                />
              </g>
            );
          })}

          {TREE_NODES.map((n) => {
            const active =
              (n.level === 0 && pulseStep >= 0) ||
              (n.level === 1 && pulseStep >= 1) ||
              (n.level === 2 && pulseStep >= 3);
            const nodeColor = n.level === 1 ? "#10B981" : "#06B6D4";
            return (
              <g key={n.id}>
                <motion.circle
                  cx={n.x}
                  cy={n.y}
                  r={13}
                  fill="#111114"
                  stroke={active ? nodeColor : "rgba(255,255,255,0.16)"}
                  strokeWidth={active ? 1.8 : 1}
                  animate={{ scale: active ? 1.08 : 1 }}
                  transition={{ type: "spring", stiffness: 280, damping: 20 }}
                />
                <text
                  x={n.x}
                  y={n.y + 3}
                  textAnchor="middle"
                  fill={active ? "#FAFAFA" : "#71717A"}
                  fontSize={8.5}
                  fontFamily="monospace"
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex w-full flex-col gap-2 font-mono text-xs sm:w-auto sm:text-right">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-500">
              EXECUTION_TRACE
            </span>
            <p className="mt-0.5 text-sm font-semibold text-uptime">520+ Solved</p>
          </div>
          <div className="flex flex-wrap gap-1 sm:justify-end">
            {TICKER_ITEMS.slice(0, 3).map((tag) => (
              <span key={tag} className="chip text-[10px]">
                {tag}
              </span>
            ))}
          </div>
          <span className="text-[10px] text-zinc-500">State DAG · Memoized transitions</span>
        </div>
      </div>
    </TelemetryCard>
  );
}

/* ───────────────────────── 3. Endurance Running Card ───────────────────────── */

const ECG_SEGMENT =
  "M 0 42 L 24 42 L 32 34 L 40 42 L 54 42 L 60 12 L 68 68 L 76 26 L 84 42 L 120 42";

function RunningCard({ delay }: { delay: number }) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  return (
    <TelemetryCard
      eyebrow="AEROBIC // ZONE_2_TO_TEMPO"
      title="Endurance Running"
      footer="Half-Marathon Build · Aerobic Base"
      delay={delay}
      badge={
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-uptime/35 bg-uptime/10 px-2.5 py-1 font-mono text-[10px] text-uptime">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-uptime opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-uptime" />
          </span>
          5:30/km PR
        </span>
      }
    >
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="rounded-xl border border-white/[0.06] bg-obsidian/90 p-3.5"
      >
        <div className="flex items-center gap-4">
          {/* Cadence pulse ring + runner silhouette */}
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <motion.span
              aria-hidden
              animate={
                reduce
                  ? undefined
                  : { scale: [1, 1.18, 1], opacity: [0.55, 0.15, 0.55] }
              }
              transition={{ duration: hovered ? 0.9 : 1.5, repeat: Infinity }}
              className="absolute inset-1 rounded-full border border-uptime/50"
            />
            <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden>
              <circle cx="29" cy="10" r="3.5" fill="#10B981" />
              <path
                d="M 20 19 L 27 16 L 33 21 M 27 16 L 23 26 L 15 33 M 23 26 L 30 32 L 32 40 M 14 23 L 20 19"
                fill="none"
                stroke="#E4E4E7"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Continuous ECG / pace waveform */}
          <div className="relative h-20 flex-1 overflow-hidden">
            <svg viewBox="0 0 240 84" className="h-full w-full" aria-hidden>
              <line x1="0" y1="42" x2="240" y2="42" stroke="rgba(255,255,255,0.06)" strokeWidth={1} />
              <motion.g
                animate={reduce ? undefined : { x: [0, -120] }}
                transition={{
                  duration: hovered ? 1.8 : 3.2,
                  repeat: Infinity,
                  ease: "linear",
                }}
              >
                <path
                  d={ECG_SEGMENT}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={ECG_SEGMENT}
                  transform="translate(120, 0)"
                  fill="none"
                  stroke="#06B6D4"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </motion.g>
            </svg>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-zinc-300">
          <span>10K+ Milestone</span>
          <span className="text-zinc-600">·</span>
          <span className="text-uptime">5:30/km PR</span>
          <span className="text-zinc-600">·</span>
          <span className="text-signal">Negative Splits</span>
        </div>
      </div>
    </TelemetryCard>
  );
}

/* ───────────────────────── 4. MTB & Highway Cycling Card ───────────────────────── */

function CyclingCard({ delay }: { delay: number }) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const wheelTransition = reduce
    ? undefined
    : { duration: hovered ? 1.1 : 2.4, repeat: Infinity, ease: "linear" as const };

  return (
    <TelemetryCard
      eyebrow="ENDURANCE // 40KM+_LOOPS"
      title="MTB & Highway Cycling"
      footer="40KM+ Dawn Loops · Cadence & Elevation"
      delay={delay}
      badge={
        <span className="chip border-amber-500/35 bg-amber-500/10 text-amber-300">
          412m Gain
        </span>
      }
    >
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="rounded-xl border border-white/[0.06] bg-obsidian/90 p-3.5"
      >
        <svg viewBox="0 0 320 124" className="h-28 w-full" aria-hidden>
          {/* Bike frame */}
          <path
            d="M 74 62 L 136 62 L 166 26 L 106 26 Z M 136 62 L 154 18 M 106 26 L 98 16 M 150 18 L 164 18"
            fill="none"
            stroke="#E4E4E7"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Rear & Front spoked wheels rotating */}
          {[74, 174].map((cx) => (
            <g key={cx} transform={`translate(${cx}, 62)`}>
              <circle r={24} fill="none" stroke="#06B6D4" strokeWidth={2.2} strokeOpacity={0.85} />
              <motion.g
                animate={reduce ? undefined : { rotate: 360 }}
                transition={wheelTransition}
              >
                <line x1="-22" y1="0" x2="22" y2="0" stroke="rgba(255,255,255,0.28)" strokeWidth={1.2} />
                <line x1="0" y1="-22" x2="0" y2="22" stroke="rgba(255,255,255,0.28)" strokeWidth={1.2} />
                <line x1="-15" y1="-15" x2="15" y2="15" stroke="rgba(6,182,212,0.45)" strokeWidth={1.2} />
                <line x1="-15" y1="15" x2="15" y2="-15" stroke="rgba(6,182,212,0.45)" strokeWidth={1.2} />
              </motion.g>
              <circle r={3.5} fill="#F59E0B" />
            </g>
          ))}

          {/* Sahyadri / Deccan ridge elevation contour underneath */}
          <path
            d="M 14 114 Q 68 106 112 96 T 208 92 T 306 76"
            fill="none"
            stroke="#10B981"
            strokeOpacity={0.55}
            strokeWidth={2}
            strokeDasharray="4 4"
          />

          {/* Climbing elevation beacon moving along ridge */}
          {!reduce ? (
            <motion.circle
              r={4.5}
              fill="#F59E0B"
              initial={{ cx: 24, cy: 112 }}
              animate={{
                cx: [24, 96, 176, 250, 300],
                cy: [112, 99, 95, 86, 77],
              }}
              transition={{
                duration: hovered ? 2.4 : 4.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ) : (
            <circle cx={240} cy={87} r={4.5} fill="#F59E0B" />
          )}
        </svg>

        <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-zinc-400">
          <span>SAHYADRI / DECCAN PROFILE</span>
          <span className="text-signal">CADENCE_SYNC</span>
        </div>
      </div>
    </TelemetryCard>
  );
}

/* ───────────────────────── exported grid ───────────────────────── */

export default function InterestsTelemetryGrid() {
  return (
    <div className="mb-14">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">
          {`// OFF_CLOCK_MODULES · INTERACTIVE`}
        </p>
        <span className="font-mono text-[11px] text-zinc-500">
          hover or click modules to inspect telemetry
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ChessCard delay={0} />
        <CompetitiveCodingCard delay={0.05} />
        <RunningCard delay={0.1} />
        <CyclingCard delay={0.15} />
      </div>
    </div>
  );
}
