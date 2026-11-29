"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Command, Compass } from "lucide-react";
import { useState } from "react";
import { profile } from "@/lib/data";
import CommandPalette from "./CommandPalette";
import { usePortfolioOverlays } from "./PortfolioProvider";

const links = [
  { href: "#architecture", label: "architecture" },
  { href: "#experience", label: "experience" },
  { href: "#projects", label: "projects" },
  { href: "#stack", label: "stack" },
  { href: "#life", label: "Life & Travel" },
  { href: "#contact", label: "contact" },
];

export default function Nav() {
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 24));
  const [hovered, setHovered] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { openMissionDispatch } = usePortfolioOverlays();

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div
          className={`mx-auto mt-3 flex max-w-6xl items-center justify-between rounded-xl px-4 py-2.5 transition-all duration-300 sm:mx-6 lg:mx-auto ${
            scrolled ? "border border-white/[0.08] bg-obsidian/70 backdrop-blur-xl" : "border border-transparent"
          }`}
        >
          <a href="#top" className="font-mono text-sm text-white">
            <span className="text-signal">~/</span>
            {profile.handle}
            <span className="ml-0.5 animate-blink text-signal">_</span>
          </a>

          <nav className="hidden md:block" onMouseLeave={() => setHovered(null)}>
            <ul className="flex items-center gap-1 font-mono text-xs">
              {links.map((l) => (
                <li key={l.href} className="relative">
                  <a
                    href={l.href}
                    onMouseEnter={() => setHovered(l.href)}
                    className="relative z-10 block px-3 py-1.5 text-zinc-400 transition-colors hover:text-white"
                  >
                    {l.label}
                  </a>
                  {hovered === l.href && (
                    <motion.span
                      layoutId="nav-hover"
                      className="absolute inset-0 rounded-md bg-white/[0.06]"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openMissionDispatch("contest")}
              className="hidden items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 font-mono text-[11px] text-amber-300 transition hover:border-amber-400/60 lg:inline-flex"
            >
              <Compass className="h-3 w-3" />
              <span>Challenge / Co-Pilot</span>
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1.5 font-mono text-[11px] text-zinc-400 transition hover:border-white/25 hover:text-white"
            >
              <Command className="h-3 w-3" />
              <span>K</span>
            </button>
            <a
              href={`mailto:${profile.email}`}
              className="rounded-md border border-white/10 px-3 py-1.5 font-mono text-xs text-zinc-200 transition hover:border-signal/60 hover:text-signal"
            >
              ping()
            </a>
          </div>
        </div>
        <motion.div
          aria-hidden
          style={{ scaleX: scrollYProgress }}
          className="absolute inset-x-0 top-0 h-px origin-left bg-gradient-to-r from-signal via-signal to-uptime"
        />
      </header>
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </>
  );
}
