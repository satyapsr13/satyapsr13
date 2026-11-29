"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Compass, Plane, Send, User, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { travelGlobeData } from "@/src/data/data";

export default function TripInviteModal({
  open,
  onClose,
  initialDestination,
}: {
  open: boolean;
  onClose: () => void;
  initialDestination?: string;
}) {
  const { whatsappConfig, visitedLocations } = travelGlobeData;
  const styleOptions = useMemo(
    () => [...whatsappConfig.upcomingTripIdeas, "Custom Plan"],
    [whatsappConfig.upcomingTripIdeas],
  );

  const [tripStyle, setTripStyle] = useState<string>(styleOptions[0] ?? "Himalayan Trek");
  const [destination, setDestination] = useState<string>(initialDestination || "");
  const [customDestination, setCustomDestination] = useState<string>("");
  const [visitorName, setVisitorName] = useState<string>("");
  const [visitorCity, setVisitorCity] = useState<string>("");

  useEffect(() => {
    if (open) {
      setDestination(initialDestination || "");
      setCustomDestination("");
    }
  }, [open, initialDestination]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const resolvedDestination =
    destination === "__custom__"
      ? customDestination.trim() || "NEXT_EXPEDITION"
      : destination || "NEXT_EXPEDITION";

  const fromLabel = visitorCity.trim() ? visitorCity.trim().toUpperCase() : "YOUR_CITY";
  const toLabel =
    resolvedDestination === "NEXT_EXPEDITION"
      ? "NEXT_EXPEDITION"
      : resolvedDestination.toUpperCase();

  const whatsappUrl = useMemo(() => {
    const lines = [whatsappConfig.defaultMessageTemplate, ""];
    lines.push(`• Trip Style: ${tripStyle}`);
    lines.push(
      `• Destination / Route: ${
        resolvedDestination === "NEXT_EXPEDITION" ? "Open to suggestions" : resolvedDestination
      }`,
    );
    if (visitorName.trim() || visitorCity.trim()) {
      lines.push(
        `• From: ${visitorName.trim() || "Fellow traveler"}${
          visitorCity.trim() ? ` (${visitorCity.trim()})` : ""
        }`,
      );
    }
    const text = encodeURIComponent(lines.join("\n"));
    return `https://wa.me/${whatsappConfig.phoneNumber}?text=${text}`;
  }, [
    whatsappConfig.defaultMessageTemplate,
    whatsappConfig.phoneNumber,
    tripStyle,
    resolvedDestination,
    visitorName,
    visitorCity,
  ]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Expedition Dispatch Boarding Pass"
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
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/[0.12] bg-panel shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
                  <Plane className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Expedition Dispatch // Boarding Pass
                  </h3>
                  <p className="font-mono text-[11px] text-zinc-500">
                    CO-PILOT REQUEST → WHATSAPP DISPATCH
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close expedition dispatch modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:border-white/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              {/* Live Digital Boarding Pass */}
              <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-obsidian p-4 sm:p-5">
                <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" />
                <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-white/15 pb-3 font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <Compass className="h-3.5 w-3.5" />
                    BOARDING_PASS // SATYAPSR13
                  </span>
                  <span className="text-uptime">CAPTAIN: @satyapsr13</span>
                </div>

                <div className="relative mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] text-zinc-500">FROM</p>
                    <p className="truncate font-mono text-base font-semibold text-white sm:text-lg">
                      {fromLabel}
                    </p>
                  </div>

                  <div className="flex flex-col items-center px-2">
                    <Plane className="h-4 w-4 text-signal" />
                    <span className="mt-1 h-px w-12 bg-gradient-to-r from-amber-400/50 via-signal to-uptime/50" />
                  </div>

                  <div className="min-w-0 text-right">
                    <p className="font-mono text-[10px] text-zinc-500">TO</p>
                    <p className="truncate font-mono text-base font-semibold text-amber-300 sm:text-lg">
                      {toLabel}
                    </p>
                  </div>
                </div>

                <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3 font-mono text-[11px] text-zinc-400">
                  <span>
                    STYLE: <span className="text-zinc-200">{tripStyle}</span>
                  </span>
                  <span>
                    CREW:{" "}
                    <span className="text-zinc-200">
                      {visitorName.trim() || "Open Seat"} + @satyapsr13
                    </span>
                  </span>
                </div>
              </div>

              {/* Trip Style Pills */}
              <div>
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  1. Pick Trip Style
                </p>
                <div className="flex flex-wrap gap-2">
                  {styleOptions.map((style) => {
                    const active = tripStyle === style;
                    return (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setTripStyle(style)}
                        className={`rounded-xl border px-3 py-1.5 font-mono text-xs transition ${
                          active
                            ? "border-amber-400/60 bg-amber-500/15 text-amber-200"
                            : "border-white/10 bg-obsidian text-zinc-400 hover:border-white/25 hover:text-zinc-200"
                        }`}
                      >
                        {style}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Destination & Co-Pilot Info */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    2. Route / Destination (Optional)
                  </label>
                  <select
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-obsidian px-3 py-2.5 text-sm text-zinc-200 focus:border-signal/60 focus:outline-none"
                  >
                    <option value="">Open / Next Expedition</option>
                    {visitedLocations.map((loc) => (
                      <option key={loc.id} value={loc.name}>
                        {loc.name}
                      </option>
                    ))}
                    <option value="__custom__">+ Suggest a new dream destination</option>
                  </select>
                </div>

                {destination === "__custom__" ? (
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                      Dream Destination
                    </label>
                    <input
                      type="text"
                      value={customDestination}
                      onChange={(e) => setCustomDestination(e.target.value)}
                      placeholder="e.g., Spiti Valley, Ladakh, Ziro..."
                      className="w-full rounded-xl border border-white/10 bg-obsidian px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400/60 focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                      Your Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-600" />
                      <input
                        type="text"
                        value={visitorName}
                        onChange={(e) => setVisitorName(e.target.value)}
                        placeholder="e.g., Aarav"
                        className="w-full rounded-xl border border-white/10 bg-obsidian py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-zinc-600 focus:border-signal/60 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {destination === "__custom__" && (
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      placeholder="e.g., Aarav"
                      className="w-full rounded-xl border border-white/10 bg-obsidian px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-signal/60 focus:outline-none"
                    />
                  </div>
                )}
                <div className={destination === "__custom__" ? "" : "sm:col-span-2"}>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    Your City / Departure Base
                  </label>
                  <input
                    type="text"
                    value={visitorCity}
                    onChange={(e) => setVisitorCity(e.target.value)}
                    placeholder="e.g., Pune / Bengaluru / Delhi"
                    className="w-full rounded-xl border border-white/10 bg-obsidian px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-signal/60 focus:outline-none"
                  />
                </div>
              </div>

              {/* Action CTA */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                <p className="font-mono text-[11px] text-zinc-500">
                  Opens pre-filled dispatch on WhatsApp
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-xl bg-uptime px-5 py-2.5 text-sm font-semibold text-obsidian transition hover:shadow-glow-emerald"
                >
                  <Send className="h-4 w-4" />
                  <span>Send Dispatch via WhatsApp</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
