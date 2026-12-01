"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Coffee, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { withBasePath } from "@/src/data/data";

const BASE_SEED = 148;
const MAX_SESSION_KUDOS = 5;
const COOLDOWN_MS = 1200;
const STORAGE_TOTAL_KEY = "satyapsr13_kudos_total_v1";
const STORAGE_SESSION_KEY = "satyapsr13_kudos_session_v1";
const KUDOS_SYNC_EVENT = "satyapsr13-kudos-sync";

export default function KudosButton({ compact = false }: { compact?: boolean }) {
  const [count, setCount] = useState<number>(BASE_SEED);
  const [sessionSent, setSessionSent] = useState<number>(0);
  const [cooldown, setCooldown] = useState<boolean>(false);
  const [burstKey, setBurstKey] = useState<number>(0);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    // Hydrate from localStorage + seed from /api/kudos
    try {
      const savedTotal = Number(window.localStorage.getItem(STORAGE_TOTAL_KEY));
      if (Number.isFinite(savedTotal) && savedTotal >= BASE_SEED) {
        setCount(savedTotal);
      }
      const savedSession = Number(window.sessionStorage.getItem(STORAGE_SESSION_KEY));
      if (Number.isFinite(savedSession) && savedSession > 0) {
        setSessionSent(savedSession);
      }
    } catch {
      // Ignore storage errors
    }

    fetch(withBasePath("/api/kudos"))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { count?: number } | null) => {
        if (data?.count && typeof data.count === "number") {
          setCount((prev) => Math.max(prev, data.count as number));
        }
      })
      .catch(() => null);

    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<{ count: number; sessionSent: number }>).detail;
      if (detail) {
        setCount(detail.count);
        setSessionSent(detail.sessionSent);
      }
    };
    window.addEventListener(KUDOS_SYNC_EVENT, onSync);
    return () => window.removeEventListener(KUDOS_SYNC_EVENT, onSync);
  }, []);

  const handleSendKudos = () => {
    if (cooldown) return;
    if (sessionSent >= MAX_SESSION_KUDOS) {
      setStatusNote(`Session cap (${MAX_SESSION_KUDOS}/${MAX_SESSION_KUDOS}) reached — thank you!`);
      window.setTimeout(() => setStatusNote(null), 2200);
      return;
    }

    const nextCount = count + 1;
    const nextSession = sessionSent + 1;

    setCount(nextCount);
    setSessionSent(nextSession);
    setBurstKey((k) => k + 1);
    setCooldown(true);
    setStatusNote("+1 Dawn Ride Fueled!");

    try {
      window.localStorage.setItem(STORAGE_TOTAL_KEY, String(nextCount));
      window.sessionStorage.setItem(STORAGE_SESSION_KEY, String(nextSession));
      window.dispatchEvent(
        new CustomEvent(KUDOS_SYNC_EVENT, {
          detail: { count: nextCount, sessionSent: nextSession },
        }),
      );
    } catch {
      // Ignore storage errors
    }

    // Optimistic POST attempt when deployed on a server runtime; silently ignored on static export
    fetch(withBasePath("/api/kudos"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta: 1 }),
    }).catch(() => null);

    window.setTimeout(() => setCooldown(false), COOLDOWN_MS);
    window.setTimeout(() => setStatusNote(null), 1800);
  };

  return (
    <div className="relative inline-flex items-center gap-2">
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={handleSendKudos}
        disabled={cooldown}
        aria-label={`Send kudos — Fuel a Dawn Ride (${count} total)`}
        className={`group relative inline-flex items-center gap-2 rounded-full border transition ${
          compact
            ? "border-amber-500/35 bg-amber-500/10 px-3 py-1 font-mono text-[11px] text-amber-200 hover:border-amber-400/70"
            : "border-amber-500/35 bg-panel px-3.5 py-1.5 font-mono text-[11px] text-amber-200 hover:border-amber-400/70 hover:bg-amber-500/10"
        } ${cooldown ? "opacity-80" : ""}`}
      >
        <Coffee className="h-3.5 w-3.5 text-amber-400 transition-transform group-hover:-rotate-12" />
        <span>{compact ? "Send Kudos" : "Fuel a Dawn Ride"}</span>
        <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-amber-300">
          {count}
        </span>

        {/* Burst particle feedback */}
        <AnimatePresence>
          {burstKey > 0 && (
            <motion.span
              key={burstKey}
              aria-hidden
              initial={{ opacity: 0.9, scale: 0.8 }}
              animate={{ opacity: 0, scale: 1.85 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 rounded-full border border-amber-400"
            />
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {statusNote && (
          <motion.span
            role="status"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="hidden items-center gap-1 font-mono text-[10px] text-uptime sm:inline-flex"
          >
            <Sparkles className="h-3 w-3" />
            {statusNote}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
