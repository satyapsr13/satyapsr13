"use client";

import { AnimatePresence, motion, useMotionTemplate, useMotionValue } from "framer-motion";
import dynamic from "next/dynamic";
import {
  ArrowUpRight,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Film,
  LayoutGrid,
  MapPin,
  Play,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  hasInstagramMediaId,
  lifeOutsideCodeData,
  type InstagramPostItem,
  type LifeCategory,
  type OfflineTelemetryStatus,
} from "@/src/data/data";
import InstagramEmbedPlayer from "./InstagramEmbedPlayer";
import { usePortfolioOverlays } from "./PortfolioProvider";
import StravaTelemetry from "./StravaTelemetry";

const {
  meta: LIFE_SECTION_META,
  telemetry: OFFLINE_TELEMETRY,
  categories: LIFE_CATEGORIES,
  posts: INSTAGRAM_POSTS,
} = lifeOutsideCodeData;

function isNativeEmbedPost(post: InstagramPostItem): boolean {
  return post.embedMode !== "custom-card" && hasInstagramMediaId(post.instagramPermalink);
}

const TravelGlobe = dynamic(() => import("./TravelGlobe"), {
  ssr: false,
  loading: () => (
    <div className="mb-14 flex h-[480px] items-center justify-center rounded-2xl border border-white/[0.08] bg-panel/70 font-mono text-xs text-zinc-500">
      Initializing 3D Expedition Globe...
    </div>
  ),
});

const STATUS_STYLE: Record<
  OfflineTelemetryStatus,
  { dot: string; ping: string; valueText: string; badge: string }
> = {
  amber: {
    dot: "bg-amber-400",
    ping: "bg-amber-400",
    valueText: "text-amber-300",
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  },
  emerald: {
    dot: "bg-uptime",
    ping: "bg-uptime",
    valueText: "text-uptime",
    badge: "border-uptime/30 bg-uptime/10 text-uptime",
  },
};

const ASPECT_CLASS: Record<NonNullable<InstagramPostItem["aspectRatio"]>, string> = {
  square: "aspect-square",
  portrait: "aspect-[4/5]",
  landscape: "aspect-[16/10] md:col-span-2",
};

function ViewfinderBrackets() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-2.5 z-20">
      <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-amber-400/50 transition-colors duration-300 group-hover:border-amber-300" />
      <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-amber-400/50 transition-colors duration-300 group-hover:border-amber-300" />
      <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-amber-400/50 transition-colors duration-300 group-hover:border-amber-300" />
      <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-amber-400/50 transition-colors duration-300 group-hover:border-amber-300" />
    </div>
  );
}

function MediaFallback({ post }: { post: InstagramPostItem }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-obsidian p-6 text-center">
      <div className="grid-lines absolute inset-0 opacity-60" />
      <div className="relative z-10 flex flex-col items-center gap-2.5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300">
          <Camera className="h-5 w-5" />
        </span>
        <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">
          {post.category}
        </p>
        <p className="text-sm font-medium text-zinc-200">{post.title}</p>
        <span className="font-mono text-[11px] text-amber-300/80">{post.location}</span>
      </div>
    </div>
  );
}

function PostMedia({
  post,
  className = "",
}: {
  post: InstagramPostItem;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [post.mediaUrl]);

  if (failed || !post.mediaUrl) {
    return <MediaFallback post={post} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={post.mediaUrl}
      alt={`${post.title} — ${post.location} (${LIFE_SECTION_META.instagramHandle})`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function BentoPostCard({
  post,
  onSelect,
}: {
  post: InstagramPostItem;
  onSelect: (post: InstagramPostItem) => void;
}) {
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const spotlight = useMotionTemplate`radial-gradient(380px circle at ${mx}px ${my}px, rgba(245,158,11,0.14), transparent 70%)`;

  const aspectClass = ASPECT_CLASS[post.aspectRatio ?? "square"];
  const isReel = post.mediaType === "reel";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: 12 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - rect.left);
        my.set(e.clientY - rect.top);
      }}
      onPointerLeave={() => {
        mx.set(-400);
        my.set(-400);
      }}
      className={`group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-panel transition-colors duration-300 hover:border-amber-500/40 ${aspectClass}`}
    >
      {/* Cursor-following warm amber border/surface glow */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10"
        style={{ background: spotlight }}
      />

      <ViewfinderBrackets />

      <button
        type="button"
        onClick={() => onSelect(post)}
        aria-label={`Open ${post.title} preview`}
        className="relative block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        {/* Media layer with smooth zoom */}
        <div className="h-full w-full overflow-hidden bg-obsidian">
          <PostMedia
            post={post}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </div>

        {/* Scrim gradient */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-obsidian/30 opacity-85 transition-opacity duration-300 group-hover:opacity-95"
        />

        {/* Top camera/telemetry HUD */}
        <div className="absolute inset-x-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-obsidian/75 px-2.5 py-1 font-mono text-[11px] text-zinc-200 backdrop-blur-md">
            <MapPin className="h-3 w-3 text-amber-400" />
            {post.location}
          </span>

          <div className="flex items-center gap-1.5">
            {isReel && (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-amber-300 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
                </span>
                <Play className="h-2.5 w-2.5 fill-current" />
                Reel
              </span>
            )}
            <span className="inline-flex items-center rounded-md border border-uptime/35 bg-obsidian/75 px-2.5 py-1 font-mono text-[11px] text-uptime backdrop-blur-md">
              {post.statsBadge}
            </span>
          </div>
        </div>

        {/* Bottom slide-up caption & CTA overlay */}
        <div className="absolute inset-x-4 bottom-4 z-20 flex flex-col gap-1.5">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            <span>{post.category}</span>
            <span>{post.date}</span>
          </div>

          <h3 className="text-base font-semibold text-white sm:text-lg">{post.title}</h3>

          <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-out group-hover:grid-rows-[1fr]">
            <div className="overflow-hidden">
              <p className="line-clamp-2 pt-1 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                {post.caption}
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 font-mono text-xs text-amber-300">
                {LIFE_SECTION_META.ctaLabel}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </div>
      </button>
    </motion.article>
  );
}

function PostLightboxModal({
  post,
  onClose,
  onPrev,
  onNext,
  hasMultiple,
}: {
  post: InstagramPostItem;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasMultiple: boolean;
}) {
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setVideoFailed(false);
  }, [post.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (hasMultiple && e.key === "ArrowLeft") onPrev();
      if (hasMultiple && e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, onPrev, onNext, hasMultiple]);

  const showVideo = post.mediaType === "reel" && Boolean(post.videoPreviewUrl) && !videoFailed;
  const useNativeEmbed = isNativeEmbedPost(post);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-md sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/[0.12] bg-panel shadow-2xl md:grid-cols-5"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-obsidian/80 text-zinc-300 backdrop-blur transition hover:border-amber-400/50 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Media preview side */}
        <div className="relative flex min-h-[280px] items-center justify-center bg-obsidian p-2 md:col-span-3 md:min-h-[440px]">
          {useNativeEmbed ? (
            <InstagramEmbedPlayer
              permalink={post.instagramPermalink}
              title={post.title}
              captioned
              className="w-full"
            />
          ) : showVideo ? (
            <video
              src={post.videoPreviewUrl}
              poster={post.mediaUrl}
              autoPlay
              muted
              loop
              playsInline
              controls
              onError={() => setVideoFailed(true)}
              className="h-full max-h-[70vh] w-full object-cover"
            />
          ) : (
            <PostMedia post={post} className="h-full max-h-[70vh] w-full object-cover" />
          )}

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous post"
                className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-obsidian/75 text-zinc-200 backdrop-blur transition hover:border-amber-400/50 hover:text-amber-300"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next post"
                className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-obsidian/75 text-zinc-200 backdrop-blur transition hover:border-amber-400/50 hover:text-amber-300"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {/* Metadata & caption side */}
        <div className="flex flex-col justify-between p-6 md:col-span-2">
          <div>
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="chip border-amber-500/30 bg-amber-500/10 text-amber-300">
                {post.statsBadge}
              </span>
              {post.mediaType === "reel" && (
                <span className="chip border-white/10 text-zinc-300">
                  <Play className="h-3 w-3 text-amber-400" /> Reel
                </span>
              )}
            </div>

            <h3 className="mt-4 text-xl font-semibold text-white">{post.title}</h3>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-amber-400" />
                {post.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-uptime" />
                {post.date}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-zinc-300">{post.caption}</p>
          </div>

          <div className="mt-8 border-t border-white/[0.08] pt-5">
            <a
              href={post.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-obsidian transition hover:bg-amber-400"
            >
              {LIFE_SECTION_META.ctaLabel}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function LifeOutsideCode() {
  const { openMissionDispatch } = usePortfolioOverlays();
  const [activeCategory, setActiveCategory] = useState<LifeCategory>("All");
  const [viewMode, setViewMode] = useState<"grid" | "live">("grid");
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const openTripModal = (preselectedDestination?: string) => {
    openMissionDispatch("trip", preselectedDestination);
  };

  const filteredPosts = useMemo(() => {
    if (activeCategory === "All") return INSTAGRAM_POSTS;
    return INSTAGRAM_POSTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const liveEmbedPosts = useMemo(
    () => filteredPosts.filter(isNativeEmbedPost),
    [filteredPosts],
  );

  const selectedIndex = useMemo(
    () => (selectedPostId ? filteredPosts.findIndex((p) => p.id === selectedPostId) : -1),
    [filteredPosts, selectedPostId],
  );
  const selectedPost = selectedIndex >= 0 ? filteredPosts[selectedIndex] : null;

  const stepPost = (delta: number) => {
    if (filteredPosts.length === 0 || selectedIndex < 0) return;
    const nextIdx = (selectedIndex + delta + filteredPosts.length) % filteredPosts.length;
    setSelectedPostId(filteredPosts[nextIdx].id);
  };

  return (
    <section id="life" className="relative scroll-mt-24 overflow-hidden py-28">
      {/* Subtle warm grid & ambient glow */}
      <div className="grid-lines mask-fade-y pointer-events-none absolute inset-0 -z-10 opacity-45" />
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-10%] top-24 -z-10 h-[420px] w-[520px] rounded-full bg-amber-500/[0.06] blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-12 left-[-8%] -z-10 h-[360px] w-[460px] rounded-full bg-uptime/[0.05] blur-[120px]"
      />

      <div className="mx-auto max-w-6xl px-6">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ type: "spring", stiffness: 90, damping: 20 }}
          className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-3xl">
            <p className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-amber-400">
              <span className="text-zinc-600">{LIFE_SECTION_META.index}</span>
              <span className="h-px w-8 bg-amber-500/60" />
              {LIFE_SECTION_META.badge}
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {LIFE_SECTION_META.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400 sm:text-lg">
              {LIFE_SECTION_META.subtitle}
            </p>
          </div>

          <a
            href={LIFE_SECTION_META.instagramProfileUrl}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 font-mono text-xs text-amber-300 transition hover:border-amber-400/60 hover:bg-amber-500/15 md:self-auto"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{LIFE_SECTION_META.instagramHandle}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </motion.div>

        {/* 1. Live-Style "Offline Telemetry" Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ type: "spring", stiffness: 80, damping: 20 }}
          className="mb-8 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-4"
        >
          {OFFLINE_TELEMETRY.map((item) => {
            const theme = STATUS_STYLE[item.statusColor];
            return (
              <div key={item.id} className="flex items-center justify-between gap-3 bg-panel px-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                    {item.label}
                  </p>
                  <p className={`mt-1 truncate font-mono text-xs font-semibold ${theme.valueText}`}>
                    {item.value}
                  </p>
                </div>
                <span className="relative flex h-2 w-2 shrink-0">
                  <span
                    className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${theme.ping}`}
                  />
                  <span className={`relative inline-flex h-2 w-2 rounded-full ${theme.dot}`} />
                </span>
              </div>
            );
          })}
        </motion.div>

        {/* 2. Interactive 3D Expedition Globe + Flight Log */}
        <TravelGlobe onOpenTripModal={openTripModal} />

        {/* 3. Endurance & Strava Telemetry */}
        <StravaTelemetry />

        {/* 4. Interactive Category Filter Pills + Grid / Live Reels Mode Switch */}
        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Filter life & travel posts"
            className="flex flex-wrap items-center gap-2"
          >
            {LIFE_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              const count =
                category === "All"
                  ? INSTAGRAM_POSTS.length
                  : INSTAGRAM_POSTS.filter((p) => p.category === category).length;

              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`relative rounded-xl border px-3.5 py-2 font-mono text-xs transition-colors ${
                    active
                      ? "border-amber-500/40 text-amber-200"
                      : "border-white/[0.08] bg-panel text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="life-category-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-amber-500/15"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    <span>{category}</span>
                    <span className={active ? "text-amber-300/80" : "text-zinc-600"}>{count}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="tablist"
            aria-label="Instagram display mode"
            className="inline-flex self-start rounded-xl border border-white/[0.08] bg-panel p-1 lg:self-auto"
          >
            {(
              [
                { id: "grid", label: "Grid View", icon: LayoutGrid },
                { id: "live", label: "Live Reels Mode", icon: Film },
              ] as const
            ).map((opt) => {
              const active = viewMode === opt.id;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setViewMode(opt.id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-colors ${
                    active ? "text-amber-200" : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="life-view-mode"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-lg border border-amber-500/40 bg-amber-500/15"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Telemetry-Style Bento Media Grid OR Live Instagram Embeds */}
        {viewMode === "live" ? (
          liveEmbedPosts.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {liveEmbedPosts.map((post) => (
                <InstagramEmbedPlayer
                  key={post.id}
                  permalink={post.instagramPermalink}
                  title={post.title}
                  captioned
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-panel/80 p-8 text-center sm:flex-row sm:text-left">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-amber-300">
                  No direct /reel/ or /p/ permalinks in &ldquo;{activeCategory}&rdquo; yet
                </p>
                <p className="mt-1 text-sm text-zinc-400">
                  Switch back to Grid View or select &ldquo;All&rdquo; to watch featured live Reels.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveCategory("All")}
                  className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 font-mono text-xs text-amber-200"
                >
                  Show All
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className="rounded-xl border border-white/10 bg-obsidian px-3.5 py-2 font-mono text-xs text-zinc-300"
                >
                  Grid View
                </button>
              </div>
            </div>
          )
        ) : (
          <motion.div layout className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredPosts.map((post) => (
                <BentoPostCard key={post.id} post={post} onSelect={(p) => setSelectedPostId(p.id)} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* 5. Interactive Lightbox / Reel Preview Modal */}
      <AnimatePresence>
        {selectedPost && (
          <PostLightboxModal
            post={selectedPost}
            onClose={() => setSelectedPostId(null)}
            onPrev={() => stepPost(-1)}
            onNext={() => stepPost(1)}
            hasMultiple={filteredPosts.length > 1}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
