"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Download, ExternalLink, FileText, X } from "lucide-react";
import { useEffect } from "react";
import { profile, recruiterPitch } from "@/src/data/data";

export default function ResumeModal({
  open,
  onClose,
  onCopyPitch,
  copiedPitch,
}: {
  open: boolean;
  onClose: () => void;
  onCopyPitch: () => void;
  copiedPitch: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Satya Prakash Résumé"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-panel shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-signal/10 text-signal">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-white sm:text-base">
                    {profile.name} — Résumé
                  </h3>
                  <p className="font-mono text-[11px] text-zinc-500">
                    @{profile.handle} · {profile.role}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onCopyPitch}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-obsidian px-3 py-2 font-mono text-xs text-zinc-200 transition hover:border-uptime/50 hover:text-uptime"
                >
                  {copiedPitch ? (
                    <Check className="h-3.5 w-3.5 text-uptime" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedPitch ? "Pitch Copied" : "Copy Recruiter Pitch"}
                </button>

                <a
                  href={profile.resume}
                  download="Satya_Prakash_Resume.pdf"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-signal px-3.5 py-2 text-xs font-semibold text-obsidian transition hover:shadow-glow"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </a>

                <a
                  href={profile.resume}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open résumé in new tab"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:border-white/25 hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close résumé modal"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:border-white/25 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-3">
              <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-obsidian lg:col-span-2">
                <iframe
                  src={profile.resume}
                  title="Satya Prakash Résumé PDF Preview"
                  className="h-[58vh] w-full bg-obsidian"
                />
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-obsidian/80 p-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-signal">
                    {recruiterPitch.title}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
                    {recruiterPitch.summary}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-white/[0.06] pt-4">
                    {recruiterPitch.highlights.map((h) => (
                      <li key={h} className="flex gap-2 text-xs leading-relaxed text-zinc-400">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-uptime" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-zinc-500">
                  Tip: Use &ldquo;Copy Recruiter Pitch&rdquo; for a clean 4-line summary ready for Slack, email, or ATS notes.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
