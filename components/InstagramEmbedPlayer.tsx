"use client";

import { ArrowUpRight, Film } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cleanInstagramPermalink } from "@/src/data/data";

declare global {
  interface Window {
    instgrm?: {
      Embeds?: {
        process: (target?: HTMLElement) => void;
      };
    };
  }
}

const INSTAGRAM_EMBED_SRC = "https://www.instagram.com/embed.js";

export default function InstagramEmbedPlayer({
  permalink,
  captioned = true,
  title,
  className = "",
}: {
  permalink: string;
  captioned?: boolean;
  title?: string;
  className?: string;
}) {
  const cleanUrl = cleanInstagramPermalink(permalink);
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "blocked">("loading");

  useEffect(() => {
    setStatus("loading");
    const container = hostRef.current;
    if (!container) return;

    let cancelled = false;

    const markIfIframeMounted = () => {
      if (cancelled) return false;
      const iframe = container.querySelector("iframe");
      if (iframe) {
        setStatus("ready");
        return true;
      }
      return false;
    };

    const observer = new MutationObserver(() => {
      markIfIframeMounted();
    });
    observer.observe(container, { childList: true, subtree: true });

    const processEmbeds = () => {
      if (cancelled) return;
      try {
        window.instgrm?.Embeds?.process(container);
      } catch {
        // Ignore third-party script runtime errors; fallback timer handles blocked state
      }
      markIfIframeMounted();
    };

    let scriptEl = document.querySelector<HTMLScriptElement>(
      `script[src="${INSTAGRAM_EMBED_SRC}"]`,
    );

    const onScriptLoad = () => processEmbeds();
    const onScriptError = () => {
      if (!cancelled) setStatus("blocked");
    };

    if (window.instgrm?.Embeds) {
      processEmbeds();
    } else if (scriptEl) {
      scriptEl.addEventListener("load", onScriptLoad);
      scriptEl.addEventListener("error", onScriptError);
    } else {
      scriptEl = document.createElement("script");
      scriptEl.src = INSTAGRAM_EMBED_SRC;
      scriptEl.async = true;
      scriptEl.defer = true;
      scriptEl.addEventListener("load", onScriptLoad);
      scriptEl.addEventListener("error", onScriptError);
      document.body.appendChild(scriptEl);
    }

    // If an ad-blocker / privacy shield prevents embed.js from mounting an iframe,
    // gracefully transition out of the shimmer into the direct-link state.
    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled && !markIfIframeMounted()) {
        setStatus("blocked");
      }
    }, 4500);

    return () => {
      cancelled = true;
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
      scriptEl?.removeEventListener("load", onScriptLoad);
      scriptEl?.removeEventListener("error", onScriptError);
    };
  }, [cleanUrl, captioned]);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-amber-500/30 bg-[#111114] shadow-[0_0_28px_-10px_rgba(6,182,212,0.3)] ${className}`}
    >
      {/* Top telemetry bezel header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-obsidian/70 px-3.5 py-2.5 font-mono text-[11px]">
        <span className="flex items-center gap-2 truncate text-zinc-300">
          <Film className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span className="truncate">{title ?? "Instagram Reel Embed"}</span>
        </span>
        <span className="shrink-0 text-[10px] uppercase tracking-wider text-signal">
          {status === "ready" ? "LIVE" : status === "blocked" ? "DIRECT" : "SYNCING"}
        </span>
      </div>

      {/* Embed mount area */}
      <div className="relative min-h-[420px] w-full bg-[#111114] p-2 sm:p-3">
        {status === "loading" && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-3 z-10 flex flex-col justify-between rounded-xl border border-white/[0.06] bg-obsidian/90 p-4"
          >
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 animate-pulse rounded-full bg-white/10" />
              <div className="space-y-2">
                <div className="h-2.5 w-28 animate-pulse rounded bg-white/10" />
                <div className="h-2 w-20 animate-pulse rounded bg-white/5" />
              </div>
            </div>
            <div className="my-4 flex-1 animate-pulse rounded-xl bg-gradient-to-br from-white/[0.04] via-amber-500/[0.05] to-signal/[0.04]" />
            <div className="space-y-2">
              <div className="h-2.5 w-3/4 animate-pulse rounded bg-white/10" />
              <div className="h-2.5 w-1/2 animate-pulse rounded bg-white/5" />
            </div>
          </div>
        )}

        <div
          key={`${cleanUrl}-${captioned ? "c" : "nc"}`}
          ref={hostRef}
          className="flex w-full justify-center"
        >
          <blockquote
            className="instagram-media w-full"
            data-instgrm-permalink={cleanUrl}
            data-instgrm-version="14"
            {...(captioned ? { "data-instgrm-captioned": "" } : {})}
            style={{
              background: "#111114",
              border: 0,
              borderRadius: "12px",
              margin: "0 auto",
              maxWidth: "540px",
              minWidth: "260px",
              width: "100%",
            }}
          >
            <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="font-mono text-xs text-zinc-400">
                {status === "blocked"
                  ? "Instagram embed was blocked by browser privacy settings."
                  : "Loading Instagram Reel player..."}
              </p>
              <a
                href={cleanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 font-mono text-xs text-amber-300 transition hover:border-amber-400"
              >
                Open directly in Instagram App
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </blockquote>
        </div>
      </div>

      {/* Persistent graceful fallback footer */}
      <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] bg-obsidian/60 px-3.5 py-2 font-mono text-[11px]">
        <span className="text-zinc-500">embed.js v14</span>
        <a
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1 text-amber-300 transition hover:text-amber-200"
        >
          <span>Open directly in Instagram App</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </div>
    </div>
  );
}
