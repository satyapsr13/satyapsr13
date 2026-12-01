"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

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

      <div className="relative z-10 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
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

/* ───────────────────────── 1. Playable 2-Move Chess Puzzle ───────────────────────── */

type PieceType = "K" | "Q" | "R" | "N" | "P";
type ChessPiece = {
  id: string;
  side: "w" | "b";
  type: PieceType;
  col: number;
  row: number;
};

const FILES = ["a", "b", "c", "d", "e"] as const;
const RANKS = ["5", "4", "3", "2", "1"] as const;

const toAlgebraic = (col: number, row: number) => `${FILES[col]}${RANKS[row]}`;

/**
 * 2-Move Forced Royal Fork Puzzle on 5x5 (a1–e5):
 * White: Ka1 (0,4), Rc2 (2,3), Nb2 (1,3)
 * Black: Kd5 (3,0), Qe5 (4,0), Re4 (4,1), Pd4 (3,1)
 * Move 1: 1. Rc5+!! (2,3 -> 2,0). Black must reply 1... Kxc5 (3,0 -> 2,0).
 * Move 2: 2. Nd3+!! (1,3 -> 3,2) — forks King (c5) & Queen (e5).
 */
const INITIAL_PIECES: ChessPiece[] = [
  { id: "wk", side: "w", type: "K", col: 0, row: 4 },
  { id: "wr", side: "w", type: "R", col: 2, row: 3 },
  { id: "wn", side: "w", type: "N", col: 1, row: 3 },
  { id: "bk", side: "b", type: "K", col: 3, row: 0 },
  { id: "bq", side: "b", type: "Q", col: 4, row: 0 },
  { id: "br", side: "b", type: "R", col: 4, row: 1 },
  { id: "bp", side: "b", type: "P", col: 3, row: 1 },
];

function getLegalMovesForWhite(piece: ChessPiece, pieces: ChessPiece[]): Array<{ col: number; row: number }> {
  const occupiedBy = (c: number, r: number) => pieces.find((p) => p.col === c && p.row === r);
  const inBounds = (c: number, r: number) => c >= 0 && c < 5 && r >= 0 && r < 5;
  const moves: Array<{ col: number; row: number }> = [];

  if (piece.type === "N") {
    const deltas = [
      [1, 2],
      [2, 1],
      [-1, 2],
      [-2, 1],
      [1, -2],
      [2, -1],
      [-1, -2],
      [-2, -1],
    ];
    for (const [dc, dr] of deltas) {
      const nc = piece.col + dc;
      const nr = piece.row + dr;
      if (!inBounds(nc, nr)) continue;
      const hit = occupiedBy(nc, nr);
      if (!hit || hit.side === "b") moves.push({ col: nc, row: nr });
    }
  } else if (piece.type === "R") {
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dc, dr] of dirs) {
      let nc = piece.col + dc;
      let nr = piece.row + dr;
      while (inBounds(nc, nr)) {
        const hit = occupiedBy(nc, nr);
        if (!hit) {
          moves.push({ col: nc, row: nr });
        } else {
          if (hit.side === "b") moves.push({ col: nc, row: nr });
          break;
        }
        nc += dc;
        nr += dr;
      }
    }
  } else if (piece.type === "K") {
    for (let dc = -1; dc <= 1; dc++) {
      for (let dr = -1; dr <= 1; dr++) {
        if (dc === 0 && dr === 0) continue;
        const nc = piece.col + dc;
        const nr = piece.row + dr;
        if (!inBounds(nc, nr)) continue;
        const hit = occupiedBy(nc, nr);
        if (!hit || hit.side === "b") moves.push({ col: nc, row: nr });
      }
    }
  }

  return moves;
}

function PieceGlyph({ piece }: { piece: ChessPiece }) {
  const isWhite = piece.side === "w";
  const fill = isWhite ? "#FAFAFA" : "#18181B";
  const stroke = isWhite ? "#06B6D4" : "#F59E0B";

  if (piece.type === "N") {
    return (
      <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden>
        <path
          d="M7 22h14l-1-3-3-2 2-6-3-5-4 1-5 4 3 2-3 4z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (piece.type === "R") {
    return (
      <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden>
        <path
          d="M8 22h12v-2H8zm2-2 1-9h6l1 9zM8 11V6h3v2h2V6h2v2h2V6h3v5z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (piece.type === "Q") {
    return (
      <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden>
        <path
          d="M7 21h14l-1-2H8zm1-2L6 9l5 4 3-7 3 7 5-4-2 10z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (piece.type === "K") {
    return (
      <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden>
        <path
          d="M14 4v5M11.5 6.5h5M8 21h12l1-6-4-4h-6l-4 4z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className="h-5 w-5" aria-hidden>
      <circle cx="14" cy="10" r="3.5" fill={fill} stroke={stroke} strokeWidth={1.4} />
      <path d="M9 22h10l-2-8h-6z" fill={fill} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
    </svg>
  );
}

const PIECE_NAME: Record<PieceType, string> = {
  K: "King",
  Q: "Queen",
  R: "Rook",
  N: "Knight",
  P: "Pawn",
};

function ChessCard({ delay }: { delay: number }) {
  const [pieces, setPieces] = useState<ChessPiece[]>(INITIAL_PIECES);
  const [stage, setStage] = useState<0 | 1 | 2>(0); // 0 = find 1.Rc5+, 1 = find 2.Nd3+, 2 = solved
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "neutral" | "amber" | "emerald";
    text: string;
  }>({
    tone: "neutral",
    text: "White to move · Find the 2-move Royal Fork",
  });
  const timerRefs = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timerRefs.current.forEach((id) => window.clearTimeout(id));
    timerRefs.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const resetPuzzle = useCallback(() => {
    clearTimers();
    setPieces(INITIAL_PIECES);
    setStage(0);
    setSelectedId(null);
    setDraggedId(null);
    setFeedback({
      tone: "neutral",
      text: "White to move · Find the 2-move Royal Fork",
    });
  }, [clearTimers]);

  const selectedPiece = useMemo(
    () => pieces.find((p) => p.id === selectedId && p.side === "w") ?? null,
    [pieces, selectedId],
  );

  const legalTargets = useMemo(
    () => (selectedPiece && stage < 2 ? getLegalMovesForWhite(selectedPiece, pieces) : []),
    [selectedPiece, pieces, stage],
  );

  const attemptMove = useCallback(
    (piece: ChessPiece, toCol: number, toRow: number) => {
      if (stage >= 2 || piece.side !== "w") return;
      const isLegal = getLegalMovesForWhite(piece, pieces).some(
        (m) => m.col === toCol && m.row === toRow,
      );
      if (!isLegal) return;

      setSelectedId(null);
      setDraggedId(null);

      // Stage 0 expects 1. Rc5+ (wr -> col 2, row 0)
      if (stage === 0) {
        if (piece.id === "wr" && toCol === 2 && toRow === 0) {
          setPieces((prev) =>
            prev
              .filter((p) => !(p.col === 2 && p.row === 0))
              .map((p) => (p.id === "wr" ? { ...p, col: 2, row: 0 } : p)),
          );
          setFeedback({
            tone: "emerald",
            text: "1. Rc5+!! Forced reply incoming...",
          });

          const t = window.setTimeout(() => {
            setPieces((prev) =>
              prev
                .filter((p) => p.id !== "wr")
                .map((p) => (p.id === "bk" ? { ...p, col: 2, row: 0 } : p)),
            );
            setStage(1);
            setFeedback({
              tone: "neutral",
              text: "1... Kxc5 — Now deliver the Knight Fork!",
            });
          }, 420);
          timerRefs.current.push(t);
        } else {
          setFeedback({
            tone: "amber",
            text: `Try Another Line (${piece.type}${toAlgebraic(toCol, toRow)} doesn't force the King onto c5).`,
          });
        }
        return;
      }

      // Stage 1 expects 2. Nd3+ (wn -> col 3, row 2)
      if (stage === 1) {
        if (piece.id === "wn" && toCol === 3 && toRow === 2) {
          setPieces((prev) =>
            prev.map((p) => (p.id === "wn" ? { ...p, col: 3, row: 2 } : p)),
          );
          setStage(2);
          setFeedback({
            tone: "emerald",
            text: "Tactic Found — Fork! 2. Nd3+ wins the Queen.",
          });
        } else {
          setFeedback({
            tone: "amber",
            text: "Try Another Line — check King (c5) & Queen (e5) together.",
          });
        }
      }
    },
    [pieces, stage],
  );

  const handleSquareClick = (col: number, row: number) => {
    if (stage >= 2) return;
    const targetLegal = legalTargets.some((m) => m.col === col && m.row === row);
    if (selectedPiece && targetLegal) {
      attemptMove(selectedPiece, col, row);
      return;
    }

    const clickedPiece = pieces.find((p) => p.col === col && p.row === row);
    if (clickedPiece && clickedPiece.side === "w") {
      setSelectedId((prev) => (prev === clickedPiece.id ? null : clickedPiece.id));
    } else {
      setSelectedId(null);
    }
  };

  const showSolution = () => {
    resetPuzzle();
    const t1 = window.setTimeout(() => {
      setPieces((prev) =>
        prev.map((p) => (p.id === "wr" ? { ...p, col: 2, row: 0 } : p)),
      );
      setFeedback({ tone: "emerald", text: "1. Rc5+!! Deflecting Black's King" });
    }, 150);
    const t2 = window.setTimeout(() => {
      setPieces((prev) =>
        prev
          .filter((p) => p.id !== "wr")
          .map((p) => (p.id === "bk" ? { ...p, col: 2, row: 0 } : p)),
      );
      setStage(1);
      setFeedback({ tone: "neutral", text: "1... Kxc5 (forced)" });
    }, 750);
    const t3 = window.setTimeout(() => {
      setPieces((prev) =>
        prev.map((p) => (p.id === "wn" ? { ...p, col: 3, row: 2 } : p)),
      );
      setStage(2);
      setFeedback({
        tone: "emerald",
        text: "Tactic Found — Fork! 2. Nd3+ (c5 + e5).",
      });
    }, 1350);
    timerRefs.current.push(t1, t2, t3);
  };

  const feedbackStyle =
    feedback.tone === "emerald"
      ? "border-uptime/40 bg-uptime/10 text-uptime"
      : feedback.tone === "amber"
        ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
        : "border-white/10 bg-panel text-zinc-300";

  return (
    <TelemetryCard
      eyebrow="STRATEGY // 64_SQUARES"
      title="Playable Chess Puzzle"
      footer="Tactical Pattern Recognition · 2-Move Royal Fork"
      delay={delay}
      badge={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={showSolution}
            className="rounded-lg border border-signal/35 bg-signal/10 px-2.5 py-1 font-mono text-[10px] text-signal transition hover:border-signal/60"
          >
            Show Solution
          </button>
          <button
            type="button"
            onClick={resetPuzzle}
            aria-label="Reset chess puzzle"
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-obsidian px-2 py-1 font-mono text-[10px] text-zinc-400 transition hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      }
    >
      <div className="flex flex-col items-center gap-4 rounded-xl border border-white/[0.06] bg-obsidian/90 p-3.5 sm:flex-row sm:items-stretch">
        {/* 5x5 interactive tactical board */}
        <div
          role="grid"
          aria-label="5 by 5 tactical chess puzzle board"
          className="relative grid shrink-0 grid-cols-5 gap-0.5 rounded-xl border border-white/10 bg-panel p-1.5"
        >
          {RANKS.map((rank, row) =>
            FILES.map((file, col) => {
              const piece = pieces.find((p) => p.col === col && p.row === row);
              const isDark = (row + col) % 2 === 1;
              const isSelected = Boolean(piece && piece.id === selectedId);
              const isLegal = legalTargets.some((m) => m.col === col && m.row === row);
              const isForkSquare = stage === 2 && ((col === 2 && row === 0) || (col === 4 && row === 0) || (col === 3 && row === 2));

              return (
                <button
                  key={`${file}${rank}`}
                  type="button"
                  onClick={() => handleSquareClick(col, row)}
                  onDragOver={(e) => {
                    if (draggedId) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const p = pieces.find((item) => item.id === draggedId);
                    if (p) attemptMove(p, col, row);
                  }}
                  aria-label={`Square ${file}${rank}${piece ? `, ${piece.side === "w" ? "White" : "Black"} ${PIECE_NAME[piece.type]}` : ""}${isLegal ? ", legal destination" : ""}`}
                  className={`relative flex h-9 w-9 items-center justify-center rounded transition sm:h-10 sm:w-10 ${
                    isForkSquare
                      ? "bg-uptime/20 ring-1 ring-uptime/70"
                      : isSelected
                        ? "bg-signal/25 ring-1 ring-signal"
                        : isDark
                          ? "bg-[#111114]"
                          : "bg-[#191920]"
                  } ${isLegal ? "hover:ring-1 hover:ring-signal" : ""}`}
                >
                  {/* Rank / File micro coordinate labels */}
                  {col === 0 && (
                    <span className="pointer-events-none absolute left-0.5 top-0.5 font-mono text-[8px] text-zinc-600">
                      {rank}
                    </span>
                  )}
                  {row === 4 && (
                    <span className="pointer-events-none absolute bottom-0.5 right-1 font-mono text-[8px] text-zinc-600">
                      {file}
                    </span>
                  )}

                  {isLegal && !piece && (
                    <span className="h-2.5 w-2.5 rounded-full bg-signal/60 shadow-[0_0_8px_#06B6D4]" />
                  )}
                  {isLegal && piece && (
                    <span className="pointer-events-none absolute inset-0.5 rounded ring-2 ring-amber-400/75" />
                  )}

                  {piece && (
                    <span
                      draggable={piece.side === "w" && stage < 2}
                      onDragStart={() => {
                        setDraggedId(piece.id);
                        setSelectedId(piece.id);
                      }}
                      onDragEnd={() => setDraggedId(null)}
                      className={
                        piece.side === "w" && stage < 2 ? "cursor-grab active:cursor-grabbing" : ""
                      }
                    >
                      <PieceGlyph piece={piece} />
                    </span>
                  )}
                </button>
              );
            }),
          )}
        </div>

        {/* Status & puzzle telemetry */}
        <div className="flex w-full flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              <span>{stage === 2 ? "SOLVED" : `MOVE ${stage + 1} OF 2`}</span>
              <span className="text-signal">5×5 ENDGAME</span>
            </div>

            <div className={`mt-2 rounded-xl border px-3 py-2.5 font-mono text-xs leading-relaxed ${feedbackStyle}`}>
              {stage === 2 && <Sparkles className="mr-1.5 inline h-3.5 w-3.5" />}
              {feedback.text}
            </div>
          </div>

          <div className="space-y-1.5 font-mono text-[10px] text-zinc-400">
            <p>Click or drag a White piece (cyan outline) to move.</p>
            <p className="text-zinc-500">
              {stage === 0
                ? "Hint: A sacrifice can lure the King onto a forkable square."
                : stage === 1
                  ? "Hint: Jump the Knight where it hits King & Queen together."
                  : "1. Rc5+ Kxc5 2. Nd3+ (Royal Fork)"}
            </p>
          </div>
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
          <path
            d="M 74 62 L 136 62 L 166 26 L 106 26 Z M 136 62 L 154 18 M 106 26 L 98 16 M 150 18 L 164 18"
            fill="none"
            stroke="#E4E4E7"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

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

          <path
            d="M 14 114 Q 68 106 112 96 T 208 92 T 306 76"
            fill="none"
            stroke="#10B981"
            strokeOpacity={0.55}
            strokeWidth={2}
            strokeDasharray="4 4"
          />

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
          play the puzzle or hover modules to inspect telemetry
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
