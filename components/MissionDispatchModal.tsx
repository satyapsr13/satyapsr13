"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bike,
  Code2,
  Compass,
  Footprints,
  Plane,
  Send,
  User,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  missionDispatchData,
  travelGlobeData,
  type MissionModeAccent,
  type MissionModeId,
} from "@/src/data/data";

const MODE_ICON: Record<MissionModeId, ReactNode> = {
  trip: <Plane className="h-3.5 w-3.5" />,
  contest: <Code2 className="h-3.5 w-3.5" />,
  running: <Footprints className="h-3.5 w-3.5" />,
  cycling: <Bike className="h-3.5 w-3.5" />,
};

const ACCENT_THEME: Record<
  MissionModeAccent,
  {
    tabBg: string;
    tabText: string;
    border: string;
    badgeText: string;
    chipActive: string;
    cta: string;
  }
> = {
  amber: {
    tabBg: "border-amber-400/50 bg-amber-500/15",
    tabText: "text-amber-200",
    border: "border-amber-500/35",
    badgeText: "text-amber-300",
    chipActive: "border-amber-400/60 bg-amber-500/15 text-amber-200",
    cta: "bg-amber-500 text-obsidian hover:bg-amber-400",
  },
  cyan: {
    tabBg: "border-signal/50 bg-signal/15",
    tabText: "text-signal",
    border: "border-signal/35",
    badgeText: "text-signal",
    chipActive: "border-signal/60 bg-signal/15 text-signal",
    cta: "bg-signal text-obsidian hover:shadow-glow",
  },
  emerald: {
    tabBg: "border-uptime/50 bg-uptime/15",
    tabText: "text-uptime",
    border: "border-uptime/35",
    badgeText: "text-uptime",
    chipActive: "border-uptime/60 bg-uptime/15 text-uptime",
    cta: "bg-uptime text-obsidian hover:shadow-glow-emerald",
  },
};

export default function MissionDispatchModal({
  open,
  onClose,
  initialMode = "trip",
  initialDestination,
  initialMessage,
}: {
  open: boolean;
  onClose: () => void;
  initialMode?: MissionModeId;
  initialDestination?: string;
  initialMessage?: string;
}) {
  const { phoneNumber, title, subtitle, modes } = missionDispatchData;
  const [modeId, setModeId] = useState<MissionModeId>(initialMode);
  const activeMode = useMemo(
    () => modes.find((m) => m.id === modeId) ?? modes[0],
    [modes, modeId],
  );

  const [selectedPreset, setSelectedPreset] = useState<string>(activeMode.presets[0] ?? "");
  const [customNote, setCustomNote] = useState<string>(initialDestination || "");
  const [visitorName, setVisitorName] = useState<string>("");
  const [visitorCity, setVisitorCity] = useState<string>("");
  const [useCustomInitialMsg, setUseCustomInitialMsg] = useState<boolean>(false);

  useEffect(() => {
    if (open) {
      setModeId(initialMode);
      const mode = modes.find((m) => m.id === initialMode) ?? modes[0];
      setSelectedPreset(mode.presets[0] ?? "");
      setCustomNote(initialDestination || "");
      setUseCustomInitialMsg(Boolean(initialMessage) && !initialDestination);
    }
  }, [open, initialMode, initialDestination, initialMessage, modes]);

  const handleModeSwitch = (nextId: MissionModeId) => {
    setModeId(nextId);
    const next = modes.find((m) => m.id === nextId) ?? modes[0];
    setSelectedPreset(next.presets[0] ?? "");
    setCustomNote("");
    setUseCustomInitialMsg(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const accent = ACCENT_THEME[activeMode.accent];

  const previewMessage = useMemo(() => {
    const notePart = customNote.trim() || "flexible timing & route";
    const base =
      useCustomInitialMsg && initialMessage && modeId === "trip" && !customNote.trim()
        ? `${initialMessage} (${selectedPreset})`
        : activeMode.messageTemplate
            .replace("{preset}", selectedPreset)
            .replace("{customNote}", notePart);

    const senderParts = [
      visitorName.trim() ? `Name: ${visitorName.trim()}` : null,
      visitorCity.trim() ? `From: ${visitorCity.trim()}` : null,
    ].filter(Boolean);

    return senderParts.length > 0 ? `${base}\n\n— ${senderParts.join(" · ")}` : base;
  }, [
    useCustomInitialMsg,
    initialMessage,
    modeId,
    activeMode.messageTemplate,
    selectedPreset,
    customNote,
    visitorName,
    visitorCity,
  ]);

  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(previewMessage)}`;

  const fromLabel = visitorCity.trim() ? visitorCity.trim().toUpperCase() : "YOUR_CITY";
  const toLabel = (customNote.trim() || selectedPreset).toUpperCase();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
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
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
              <div>
                <p className={`font-mono text-[10px] uppercase tracking-[0.2em] ${accent.badgeText}`}>
                  MISSION_TICKET // {activeMode.badge}
                </p>
                <h3 className="mt-1 text-base font-semibold text-white sm:text-lg">{title}</h3>
                <p className="mt-0.5 text-xs text-zinc-400">{subtitle}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close mission dispatch modal"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:border-white/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[82vh] space-y-5 overflow-y-auto p-5 sm:p-6">
              {/* 4-Mode Selector Tabs */}
              <div
                role="tablist"
                aria-label="Mission dispatch modes"
                className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.08] bg-obsidian p-1 sm:grid-cols-4"
              >
                {modes.map((m) => {
                  const active = m.id === modeId;
                  const mAccent = ACCENT_THEME[m.accent];
                  return (
                    <button
                      key={m.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => handleModeSwitch(m.id)}
                      className={`relative flex items-center justify-center gap-2 rounded-lg px-3 py-2 font-mono text-xs transition-colors ${
                        active ? mAccent.tabText : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="mission-mode-tab"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                          className={`absolute inset-0 rounded-lg border ${mAccent.tabBg}`}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        {MODE_ICON[m.id]}
                        <span>{m.shortLabel}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live Digital Mission Ticket */}
              <div className={`relative overflow-hidden rounded-2xl border bg-obsidian p-4 ${accent.border}`}>
                <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" />
                <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-white/15 pb-3 font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                  <span className={`flex items-center gap-1.5 ${accent.badgeText}`}>
                    <Compass className="h-3.5 w-3.5" />
                    {activeMode.badge}
                  </span>
                  <span className="text-zinc-300">CAPTAIN: @satyapsr13</span>
                </div>

                <div className="relative mt-3.5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] text-zinc-500">ORIGIN</p>
                    <p className="truncate font-mono text-sm font-semibold text-white sm:text-base">
                      {fromLabel}
                    </p>
                  </div>

                  <div className="flex flex-col items-center px-1">
                    <span className={accent.badgeText}>{MODE_ICON[activeMode.id]}</span>
                    <span className="mt-1 h-px w-10 bg-white/20" />
                  </div>

                  <div className="min-w-0 text-right">
                    <p className="font-mono text-[10px] text-zinc-500">MISSION</p>
                    <p className={`truncate font-mono text-sm font-semibold sm:text-base ${accent.badgeText}`}>
                      {toLabel}
                    </p>
                  </div>
                </div>
              </div>

              {/* Preset Chips */}
              <div>
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  1. Select Preset
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeMode.presets.map((preset) => {
                    const active = selectedPreset === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setSelectedPreset(preset)}
                        className={`rounded-xl border px-3 py-1.5 font-mono text-xs transition ${
                          active
                            ? accent.chipActive
                            : "border-white/10 bg-obsidian text-zinc-400 hover:border-white/25 hover:text-zinc-200"
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target / Destination + Visitor Info */}
              <div className="grid gap-3 sm:grid-cols-2">
                {activeMode.id === "trip" && (
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                      Quick Pick from Globe Waypoints (Optional)
                    </label>
                    <select
                      value={
                        travelGlobeData.visitedLocations.some((l) => l.name === customNote)
                          ? customNote
                          : ""
                      }
                      onChange={(e) => setCustomNote(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-obsidian px-3 py-2.5 text-sm text-zinc-200 focus:border-amber-400/60 focus:outline-none"
                    >
                      <option value="">Custom destination / open route</option>
                      {travelGlobeData.visitedLocations.map((loc) => (
                        <option key={loc.id} value={loc.name}>
                          {loc.name} ({loc.region})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    2. Target / Custom Note
                  </label>
                  <input
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder={activeMode.placeholderTarget}
                    className="w-full rounded-xl border border-white/10 bg-obsidian px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-signal/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    Your Name (Optional)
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

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    Your City (Optional)
                  </label>
                  <input
                    type="text"
                    value={visitorCity}
                    onChange={(e) => setVisitorCity(e.target.value)}
                    placeholder="e.g., Bengaluru / Pune"
                    className="w-full rounded-xl border border-white/10 bg-obsidian px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-signal/60 focus:outline-none"
                  />
                </div>
              </div>

              {/* Live WhatsApp Message Preview */}
              <div className="rounded-xl border border-white/[0.08] bg-obsidian/70 p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  WhatsApp Dispatch Preview
                </p>
                <p className="mt-1.5 whitespace-pre-line font-mono text-xs leading-relaxed text-zinc-300">
                  {previewMessage}
                </p>
              </div>

              {/* CTA */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                <span className="font-mono text-[11px] text-zinc-500">
                  wa.me/{phoneNumber}
                </span>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition ${accent.cta}`}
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
