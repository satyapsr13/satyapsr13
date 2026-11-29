"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, CheckCircle2, Layers, Scale, X } from "lucide-react";
import { useEffect } from "react";
import { caseStudies, type CaseStudyId } from "@/src/data/data";

const CASE_STUDY_ORDER: CaseStudyId[] = [
  "meilisearch-catalog",
  "yuspin-redlock",
  "rishteyy-scale",
];

export default function CaseStudyDrawer({
  studyId,
  onClose,
  onSelectStudy,
}: {
  studyId: CaseStudyId | null;
  onClose: () => void;
  onSelectStudy: (id: CaseStudyId) => void;
}) {
  const study = studyId ? caseStudies[studyId] : null;

  useEffect(() => {
    if (!studyId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [studyId, onClose]);

  return (
    <AnimatePresence>
      {study && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${study.title} Case Study`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-obsidian/75 backdrop-blur-sm"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-2xl flex-col border-l border-white/[0.1] bg-panel shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-signal">
                  {study.badge}
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-white">{study.title}</h3>
                <p className="mt-1 text-sm text-zinc-400">{study.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study drawer"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-obsidian text-zinc-400 transition hover:border-signal/50 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
              {/* Impact metrics */}
              <div>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Measured Impact
                </p>
                <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.06]">
                  {study.impactMetrics.map((m) => (
                    <div key={m.label} className="bg-obsidian/90 p-4">
                      <dd className="font-mono text-lg font-semibold text-uptime sm:text-xl">
                        {m.value}
                      </dd>
                      <dt className="mt-1 font-mono text-[10px] text-zinc-500">{m.label}</dt>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Problem */}
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4">
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Problem
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">{study.problem}</p>
              </div>

              {/* Architecture Decisions */}
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-signal">
                  <Layers className="h-3.5 w-3.5" />
                  Architecture Decisions
                </p>
                <ul className="mt-3 space-y-2.5">
                  {study.architectureDecisions.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-relaxed text-zinc-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Trade-offs */}
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-300">
                  <Scale className="h-3.5 w-3.5 text-amber-400" />
                  Trade-offs
                </p>
                <ul className="mt-3 space-y-2.5">
                  {study.tradeoffs.map((item) => (
                    <li
                      key={item}
                      className="border-l border-amber-500/30 pl-3.5 text-sm leading-relaxed text-zinc-400"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stack */}
              <div className="border-t border-white/[0.06] pt-5">
                <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  System Stack
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {study.stack.map((tech) => (
                    <span key={tech} className="chip">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-obsidian/60 px-6 py-4">
              <span className="font-mono text-[11px] text-zinc-500">Switch case study:</span>
              <div className="flex flex-wrap gap-1.5">
                {CASE_STUDY_ORDER.map((id) => {
                  const active = id === study.id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectStudy(id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition ${
                        active
                          ? "border-signal/40 bg-signal/10 text-signal"
                          : "border-white/10 text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                      }`}
                    >
                      <span>{caseStudies[id].title.split(" ")[0]}</span>
                      {!active && <ArrowRight className="h-3 w-3" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
