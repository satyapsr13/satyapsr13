"use client";

import { motion } from "framer-motion";
import { Check, Compass, Copy, FileText, Mail } from "lucide-react";
import { useState } from "react";
import { LIFE_SECTION_META, profile } from "@/src/data/data";
import KudosButton from "./KudosButton";
import { usePortfolioOverlays } from "./PortfolioProvider";
import { GithubIcon, LeetcodeIcon, LinkedinIcon, LiveDot } from "./ui";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const { openResume, copyRecruiterPitch, copiedPitch } = usePortfolioOverlays();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const links = [
    { href: profile.links.github, label: "GitHub", icon: <GithubIcon /> },
    { href: profile.links.linkedin, label: "LinkedIn", icon: <LinkedinIcon /> },
    { href: profile.links.leetcode, label: "LeetCode", icon: <LeetcodeIcon /> },
    { href: LIFE_SECTION_META.instagramProfileUrl, label: "Instagram", icon: <Compass className="h-4 w-4 text-amber-400" /> },
  ];

  return (
    <section id="contact" className="relative scroll-mt-24 overflow-hidden py-32">
      <div className="grid-lines mask-spotlight absolute inset-0 -z-10 opacity-70" />
      <div
        aria-hidden
        className="absolute bottom-[-30%] left-1/2 -z-10 h-[480px] w-[760px] -translate-x-1/2 rounded-full bg-uptime/[0.07] blur-[120px]"
      />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ type: "spring", stiffness: 70, damping: 18 }}
        className="mx-auto max-w-3xl px-6 text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-uptime/30 bg-uptime/10 px-3 py-1 font-mono text-[11px] text-uptime">
          <LiveDot /> accepting new connections
        </span>
        <h2 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Have a system that needs to <span className="text-signal">scale</span> without breaking?
        </h2>
        <p className="mt-5 text-lg text-zinc-400">
          Backend, distributed systems or full-stack product work — I&apos;d like to hear about it.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-2 rounded-lg bg-signal px-5 py-3 text-sm font-semibold text-obsidian transition hover:shadow-glow"
          >
            <Mail className="h-4 w-4" />
            {profile.email}
          </a>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 font-mono text-xs text-zinc-300 transition hover:border-white/25"
          >
            {copied ? <Check className="h-4 w-4 text-uptime" /> : <Copy className="h-4 w-4" />}
            {copied ? "copied" : "copy email"}
          </button>
          <button
            type="button"
            onClick={() => void copyRecruiterPitch()}
            className="inline-flex items-center gap-2 rounded-lg border border-uptime/30 bg-uptime/10 px-4 py-3 font-mono text-xs text-uptime transition hover:border-uptime/60"
          >
            {copiedPitch ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiedPitch ? "pitch copied" : "Copy Recruiter Pitch"}
          </button>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-panel px-4 py-2 text-sm text-zinc-300 transition hover:border-signal/40 hover:text-white"
            >
              {l.icon}
              {l.label}
            </a>
          ))}
          <button
            type="button"
            onClick={openResume}
            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-panel px-4 py-2 text-sm text-zinc-300 transition hover:border-signal/40 hover:text-white"
          >
            <FileText className="h-4 w-4" />
            Résumé
          </button>
        </div>
      </motion.div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 font-mono text-[11px] text-zinc-600 sm:flex-row">
        <span>
          © {new Date().getFullYear()} {profile.name} · {profile.handle}
        </span>
        <KudosButton />
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-uptime" />
          all systems operational · built with Next.js + Framer Motion
        </span>
      </div>
    </footer>
  );
}
