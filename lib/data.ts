// Single source of truth for all portfolio content.
// Edit here — components read from this file only (re-exported via src/data/data.ts).
//
// Replacing "Beyond the Terminal" media:
// 1. Local assets: drop your .jpg/.webp/.mp4 files into /public/instagram/ (e.g. /public/instagram/run-10k.jpg)
//    and set `mediaUrl: withBasePath("/instagram/run-10k.jpg")` (or `videoPreviewUrl: withBasePath("/instagram/reel.mp4")`).
// 2. Remote URLs: set `mediaUrl: "https://..."` directly and add any new image host to `images.remotePatterns` in next.config.mjs.

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function withBasePath(path: string): string {
  return path.startsWith("/") ? `${basePath}${path}` : path;
}

export const profile = {
  name: "Satya Prakash",
  handle: "satyapsr13",
  role: "Backend & Distributed Systems Engineer",
  subRole: "with full-stack Flutter ownership",
  location: "India",
  email: "satyapsr13@gmail.com",
  resume: `${basePath}/Satya_Prakash_Resume.pdf`,
  summary:
    "3+ years shipping production .NET Core microservices, asynchronous message-driven architectures and high-throughput systems — and owning the Flutter clients that sit on top of them.",
  links: {
    github: "https://github.com/satyapsr13",
    linkedin: "https://www.linkedin.com/in/satyapsr13",
    leetcode: "https://leetcode.com/u/satyapsr13",
    // TODO: replace with the real Play Store listing URL
    rishteyy: "https://play.google.com/store/search?q=Rishteyy&c=apps",
  },
};

export const telemetry = [
  { label: "Crash-Free", value: "99.9%" },
  { label: "Latency Reduction", value: "80%" },
  { label: "Users Served", value: "45K+" },
];

export const heroMetrics = [
  { value: 80, suffix: "%", label: "search latency cut", detail: "8–10s → 1–2s" },
  { value: 10, suffix: "k+", label: "concurrent txns locked", detail: "zero double-spend" },
  { value: 99.9, suffix: "%", decimals: 1, label: "crash-free sessions", detail: "3 Flutter apps" },
  { value: 45, suffix: "K+", label: "users served", detail: "Rishteyy · 4.8★" },
];

export type Experience = {
  company: string;
  title: string;
  period: string;
  current?: boolean;
  bullets: { title: string; body: string }[];
  stack: string[];
};

// **text** renders as a highlighted metric.
export const experience: Experience[] = [
  {
    company: "CogitX AI (formerly Styava)",
    title: "Software Engineer — Backend & Distributed Systems",
    period: "May 2024 — Present",
    current: true,
    bullets: [
      {
        title: "Catalog Search Pipeline",
        body: "Integrated Meilisearch into .NET microservices for the Yufin order service — inverted indexes + automated sync pipelines took query latency from **8–10s to 1–2s**.",
      },
      {
        title: "YuSpin Gamification Engine",
        body: "Built a stateful reward microservice (.NET / MongoDB) distributing **12,000+ PHP monthly** across **1,000–4,000 DAU** with atomic guarantees and **zero race conditions**.",
      },
      {
        title: "Distributed Locking",
        body: "Redis RedLock primitives in .NET for financial workflows, eliminating double-spending across **10k+ concurrent transactions**.",
      },
      {
        title: "Async Messaging & Caching",
        body: "RabbitMQ with Dead Letter Exchanges and retry backoff — **zero message loss** under spike traffic; multi-tier Redis caching to offload primary reads.",
      },
      {
        title: "Database Optimization",
        body: "MongoDB aggregation pipelines and compound indexes for analytics endpoints — **25% faster** average execution.",
      },
      {
        title: "Client Architecture Ownership",
        body: "Led architecture for **3 production Flutter apps** (incl. Yufin Merchant) — **10K+ MAU**, **99.9% crash-free**, Clean Architecture + BLoC + offline sync.",
      },
    ],
    stack: [".NET Core", "Meilisearch", "Redis", "RabbitMQ", "MongoDB", "AKS", "Flutter"],
  },
  {
    company: "CogitX AI",
    title: "Software Engineer Intern",
    period: "Apr 2022 — Apr 2024",
    bullets: [
      {
        title: "Payments & Webhooks",
        body: "Production REST endpoints and payment-gateway integrations with server-side **webhook signature verification** and **idempotency keys** to prevent duplicate billing.",
      },
      {
        title: "Data Contracts",
        body: "Core backend contracts and modular state models for inventory & logistics — serialization payloads optimized for **low-bandwidth mobile clients**.",
      },
    ],
    stack: ["ASP.NET Web API", "REST", "Payments", "Dart"],
  },
];

export const rishteyy = {
  name: "Rishteyy",
  tagline: "High-scale distributed application",
  rating: "4.8",
  metrics: [
    { value: "45K+", label: "users" },
    { value: "2K", label: "peak DAU" },
    { value: "500K+", label: "assets shared" },
    { value: "0.007%", label: "crash / ANR" },
  ],
  bullets: [
    "Client-server ecosystem with resilient sync across variable network latency.",
    "Background processing & media pipeline with sub-second image processing and delivery.",
    "Offline-first persistence and caching — top 1% stability tier on Google Play.",
  ],
  stack: ["Flutter", "BLoC", "Offline-first", "Media pipeline"],
};

export const stack: { group: string; items: string[] }[] = [
  { group: "languages", items: ["C#", "Java", "Go", "TypeScript", "Dart", "SQL", "C++"] },
  { group: "backend", items: [".NET Core", "ASP.NET Web API", "Microservices", "Clean Architecture", "Spring Boot"] },
  { group: "data_search", items: ["MongoDB", "Meilisearch", "Redis", "PostgreSQL"] },
  { group: "messaging_cloud", items: ["RabbitMQ", "Azure", "Docker", "Kubernetes (AKS)", "GitHub Actions"] },
  { group: "concepts", items: ["Distributed Locking", "Concurrency", "System Design", "TDD"] },
  { group: "mobile", items: ["Flutter", "BLoC / MVVM", "Offline Sync"] },
];

export const leetcode = { solved: 520, medium: 310, hard: 60 };

export const education = {
  degree: "B.Tech, Computer Science",
  school: "UIT RGPV, Bhopal",
  period: "2020 — 2024",
  gpa: "7.8 / 10",
};

// ─── Beyond the Terminal (// LIFE_OUTSIDE_CODE) ──────────────────────────────

export const LIFE_CATEGORIES = [
  "All",
  "Endurance & Running",
  "Cycling",
  "Travel & Treks",
  "Remote Desk",
] as const;

export type LifeCategory = (typeof LIFE_CATEGORIES)[number];

export type LifeSectionMeta = {
  index: string;
  badge: string;
  title: string;
  subtitle: string;
  instagramHandle: string;
  instagramProfileUrl: string;
  ctaLabel: string;
};

export const LIFE_SECTION_META: LifeSectionMeta = {
  index: "05",
  badge: "// LIFE_OUTSIDE_CODE",
  title: "Beyond the Terminal",
  subtitle:
    "Endurance blocks, long MTB loops, Sahyadri gorges, and shipping distributed systems from wherever there is reliable fiber.",
  instagramHandle: "@satyapsr13",
  instagramProfileUrl: "https://www.instagram.com/satyapsr13/",
  ctaLabel: "View on Instagram",
};

export type OfflineTelemetryStatus = "amber" | "emerald";

export type OfflineTelemetryItem = {
  id: string;
  label: string;
  value: string;
  statusColor: OfflineTelemetryStatus;
};

export const OFFLINE_TELEMETRY: OfflineTelemetryItem[] = [
  {
    id: "half-marathon",
    label: "HALF_MARATHON_PREP",
    value: "10K+ Milestone",
    statusColor: "emerald",
  },
  {
    id: "mtb-endurance",
    label: "MTB_ENDURANCE",
    value: "40KM+ Rides",
    statusColor: "amber",
  },
  {
    id: "calisthenics",
    label: "CALISTHENICS",
    value: "Daily Strength",
    statusColor: "emerald",
  },
  {
    id: "base",
    label: "BASE",
    value: "Remote India",
    statusColor: "amber",
  },
];

export type InstagramPostItem = {
  id: string;
  title: string;
  caption: string;
  category: Exclude<LifeCategory, "All">;
  location: string;
  date: string;
  mediaType: "photo" | "reel";
  mediaUrl: string;
  videoPreviewUrl?: string;
  instagramUrl: string;
  statsBadge: string;
  aspectRatio?: "square" | "portrait" | "landscape";
};

export const INSTAGRAM_POSTS: InstagramPostItem[] = [
  {
    id: "mtb-sambhajinagar-loop",
    title: "Dawn 40KM+ Deccan Loop",
    caption:
      "Rolling out at 05:30 before the heat hits the plateau. Steady Zone-2 cadence, long gravel climbs, and zero traffic on the ridge roads.",
    category: "Cycling",
    location: "Chhatrapati Sambhajinagar",
    date: "Nov 2026",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/mtb-40km.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    statsBadge: "40KM+ MTB Ride",
    aspectRatio: "landscape",
  },
  {
    id: "run-10k-milestone",
    title: "10K Threshold Milestone",
    caption:
      "Negative splits through the final 3 km as part of the half-marathon build. Keeping heart-rate drift flat even when the legs get heavy.",
    category: "Endurance & Running",
    location: "Madhya Pradesh",
    date: "Oct 2026",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/run-10k.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    statsBadge: "10K Run",
    aspectRatio: "square",
  },
  {
    id: "kashmir-alpine-ridge",
    title: "High-Altitude Ridge Crossing",
    caption:
      "Crisp alpine air above the treeline. Left the laptop behind for five days of steep switchbacks, cold streams, and unobstructed horizons.",
    category: "Travel & Treks",
    location: "Kashmir",
    date: "Sep 2026",
    mediaType: "reel",
    mediaUrl: withBasePath("/instagram/kashmir-ridge.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    statsBadge: "3,640m Alpine Trek",
    aspectRatio: "portrait",
  },
  {
    id: "sandhan-valley-gorge",
    title: "Sandhan Valley Monsoon Descent",
    caption:
      "Boulders, cold waist-deep pools, and echoing canyon walls in the Western Ghats. Technical rappels down the Valley of Shadows.",
    category: "Travel & Treks",
    location: "Sandhan Valley",
    date: "Aug 2026",
    mediaType: "reel",
    mediaUrl: withBasePath("/instagram/sandhan-valley.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    statsBadge: "Monsoon Trek",
    aspectRatio: "portrait",
  },
  {
    id: "calisthenics-morning",
    title: "06:00 Calisthenics & Core",
    caption:
      "Strict pull-ups, dips, and mobility work before opening the IDE. Strength consistency compounds the exact same way clean architecture does.",
    category: "Endurance & Running",
    location: "Chhatrapati Sambhajinagar",
    date: "Aug 2026",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/calisthenics.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    statsBadge: "Daily Strength",
    aspectRatio: "square",
  },
  {
    id: "satpura-trail-climb",
    title: "Satpura Monsoon Trail",
    caption:
      "Red soil, dense mist, and endless switchbacks across central India highlands. Best way to clear mental cache after a release sprint.",
    category: "Travel & Treks",
    location: "Madhya Pradesh",
    date: "Jul 2026",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/mp-highlands.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    statsBadge: "Highland Trail",
    aspectRatio: "square",
  },
  {
    id: "remote-engineering-desk",
    title: "Remote Engineering Workstation",
    caption:
      "Minimal obsidian setup — Neovim & .NET diagnostics on the left, RabbitMQ queues and production logs on the right, pour-over on standby.",
    category: "Remote Desk",
    location: "Remote India",
    date: "Jul 2026",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/remote-desk.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    statsBadge: "Remote Setup",
    aspectRatio: "landscape",
  },
  {
    id: "night-tempo-session",
    title: "Night Track Tempo Build",
    caption:
      "15 km progressive endurance session under stadium lights — dialing in cadence and pacing discipline for race morning.",
    category: "Endurance & Running",
    location: "Chhatrapati Sambhajinagar",
    date: "Nov 2026",
    mediaType: "reel",
    mediaUrl: withBasePath("/instagram/night-tempo.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    statsBadge: "15K Tempo Reel",
    aspectRatio: "portrait",
  },
];
