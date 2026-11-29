"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Copy,
  FileText,
  Layers,
  Mail,
  Search,
  Terminal,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LIFE_SECTION_META, profile } from "@/src/data/data";
import { usePortfolioOverlays } from "./PortfolioProvider";
import { GithubIcon, LeetcodeIcon, LinkedinIcon } from "./ui";

type PaletteCommand = {
  id: string;
  label: string;
  group: "Navigate" | "Actions" | "Social";
  keywords: string;
  hint?: string;
  icon: ReactNode;
  run: () => void;
};

export default function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { openCaseStudy, openResume, openMissionDispatch, copyRecruiterPitch, copiedPitch } =
    usePortfolioOverlays();

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (open && e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  const jumpTo = (hash: string) => {
    onOpenChange(false);
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.hash = hash;
    }
  };

  const openExternal = (url: string) => {
    onOpenChange(false);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1600);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const commands: PaletteCommand[] = useMemo(
    () => [
      {
        id: "nav-top",
        label: "Overview",
        group: "Navigate",
        keywords: "home hero top summary",
        hint: "#top",
        icon: <Terminal className="h-4 w-4 text-signal" />,
        run: () => jumpTo("#top"),
      },
      {
        id: "nav-arch",
        label: "Architecture",
        group: "Navigate",
        keywords: "systems distributed meilisearch redlock rabbitmq",
        hint: "#architecture",
        icon: <Layers className="h-4 w-4 text-signal" />,
        run: () => jumpTo("#architecture"),
      },
      {
        id: "nav-exp",
        label: "Experience",
        group: "Navigate",
        keywords: "work career cogitx styava timeline",
        hint: "#experience",
        icon: <ArrowRight className="h-4 w-4 text-signal" />,
        run: () => jumpTo("#experience"),
      },
      {
        id: "nav-projects",
        label: "Projects",
        group: "Navigate",
        keywords: "rishteyy flutter apps",
        hint: "#projects",
        icon: <ArrowRight className="h-4 w-4 text-signal" />,
        run: () => jumpTo("#projects"),
      },
      {
        id: "nav-stack",
        label: "Stack",
        group: "Navigate",
        keywords: "skills tools leetcode education",
        hint: "#stack",
        icon: <Terminal className="h-4 w-4 text-signal" />,
        run: () => jumpTo("#stack"),
      },
      {
        id: "nav-life",
        label: "Life & Travel",
        group: "Navigate",
        keywords: "beyond the terminal running cycling mtb kashmir sandhan instagram",
        hint: "#life",
        icon: <Compass className="h-4 w-4 text-amber-400" />,
        run: () => jumpTo("#life"),
      },
      {
        id: "nav-contact",
        label: "Contact",
        group: "Navigate",
        keywords: "email hire connect",
        hint: "#contact",
        icon: <Mail className="h-4 w-4 text-uptime" />,
        run: () => jumpTo("#contact"),
      },
      {
        id: "act-copy-email",
        label: copiedEmail ? "Copied email to clipboard" : `Copy ${profile.email}`,
        group: "Actions",
        keywords: "email mail copy clipboard",
        hint: "clipboard",
        icon: copiedEmail ? (
          <Check className="h-4 w-4 text-uptime" />
        ) : (
          <Copy className="h-4 w-4 text-zinc-400" />
        ),
        run: () => void copyEmail(),
      },
      {
        id: "act-copy-pitch",
        label: copiedPitch ? "Copied recruiter pitch" : "Copy Recruiter Pitch",
        group: "Actions",
        keywords: "recruiter summary pitch copy tl;dr",
        hint: "clipboard",
        icon: copiedPitch ? (
          <Check className="h-4 w-4 text-uptime" />
        ) : (
          <Copy className="h-4 w-4 text-uptime" />
        ),
        run: () => {
          onOpenChange(false);
          void copyRecruiterPitch();
        },
      },
      {
        id: "act-mission-dispatch",
        label: "Challenge / Co-Pilot Dispatch (WhatsApp)",
        group: "Actions",
        keywords: "whatsapp trip contest running cycling challenge copilot",
        hint: "4 modes",
        icon: <Compass className="h-4 w-4 text-amber-400" />,
        run: () => {
          onOpenChange(false);
          openMissionDispatch("contest");
        },
      },
      {
        id: "act-resume",
        label: "Open Résumé Modal (PDF)",
        group: "Actions",
        keywords: "resume cv pdf preview download",
        hint: "modal",
        icon: <FileText className="h-4 w-4 text-zinc-400" />,
        run: () => {
          onOpenChange(false);
          openResume();
        },
      },
      {
        id: "cs-meili",
        label: "Case Study: Meilisearch Catalog Pipeline",
        group: "Actions",
        keywords: "case study meilisearch search latency",
        hint: "drawer",
        icon: <BookOpen className="h-4 w-4 text-signal" />,
        run: () => {
          onOpenChange(false);
          openCaseStudy("meilisearch-catalog");
        },
      },
      {
        id: "cs-redlock",
        label: "Case Study: YuSpin & Redis RedLock",
        group: "Actions",
        keywords: "case study yuspin redlock rabbitmq dlx",
        hint: "drawer",
        icon: <BookOpen className="h-4 w-4 text-signal" />,
        run: () => {
          onOpenChange(false);
          openCaseStudy("yuspin-redlock");
        },
      },
      {
        id: "cs-rishteyy",
        label: "Case Study: Rishteyy (45K+ Users)",
        group: "Actions",
        keywords: "case study rishteyy flutter mobile",
        hint: "drawer",
        icon: <BookOpen className="h-4 w-4 text-signal" />,
        run: () => {
          onOpenChange(false);
          openCaseStudy("rishteyy-scale");
        },
      },
      {
        id: "soc-instagram",
        label: `Instagram (${LIFE_SECTION_META.instagramHandle})`,
        group: "Social",
        keywords: "instagram life travel photos reels",
        hint: "external",
        icon: <Compass className="h-4 w-4 text-amber-400" />,
        run: () => openExternal(LIFE_SECTION_META.instagramProfileUrl),
      },
      {
        id: "soc-github",
        label: "GitHub",
        group: "Social",
        keywords: "github code repos",
        hint: "external",
        icon: <GithubIcon className="h-4 w-4 text-zinc-300" />,
        run: () => openExternal(profile.links.github),
      },
      {
        id: "soc-linkedin",
        label: "LinkedIn",
        group: "Social",
        keywords: "linkedin profile",
        hint: "external",
        icon: <LinkedinIcon className="h-4 w-4 text-zinc-300" />,
        run: () => openExternal(profile.links.linkedin),
      },
      {
        id: "soc-leetcode",
        label: "LeetCode",
        group: "Social",
        keywords: "leetcode dsa algorithms",
        hint: "external",
        icon: <LeetcodeIcon className="h-4 w-4 text-amber-400" />,
        run: () => openExternal(profile.links.leetcode),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [copiedEmail],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q) ||
        (c.hint?.toLowerCase().includes(q) ?? false),
    );
  }, [commands, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[activeIndex]?.run();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => onOpenChange(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-obsidian/80 px-4 pt-20 backdrop-blur-md sm:pt-28"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/[0.12] bg-panel shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-zinc-500" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Jump to section or run a command..."
                className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close command palette"
                className="rounded-md border border-white/10 p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="px-3 py-8 text-center font-mono text-xs text-zinc-500">
                  No matching commands.
                </p>
              ) : (
                <ul className="space-y-1">
                  {filtered.map((cmd, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <li key={cmd.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={cmd.run}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                            active
                              ? "bg-white/[0.08] text-white"
                              : "text-zinc-300 hover:bg-white/[0.04]"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            {cmd.icon}
                            <span>{cmd.label}</span>
                          </span>
                          <span className="font-mono text-[11px] text-zinc-500">
                            {cmd.hint ?? cmd.group}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-2 font-mono text-[10px] text-zinc-500">
              <span>↑↓ navigate · ↵ select</span>
              <span>esc close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
