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
  resume: withBasePath("/resume.pdf"),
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

/**
 * Extracts whether an Instagram permalink points to a concrete `/reel/<id>/` or `/p/<id>/` post.
 */
export function hasInstagramMediaId(url?: string): boolean {
  if (!url) return false;
  return /instagram\.com\/(?:reel|p)\/[A-Za-z0-9_-]+/i.test(url);
}

/**
 * Strips tracking query parameters (like `?igsh=...`) and normalizes trailing slash.
 */
export function cleanInstagramPermalink(url: string): string {
  try {
    const parsed = new URL(url);
    const cleanPath = parsed.pathname.endsWith("/") ? parsed.pathname : `${parsed.pathname}/`;
    return `${parsed.origin}${cleanPath}`;
  } catch {
    return url.split("?")[0];
  }
}

export type InstagramPostItem = {
  id: string;
  title: string;
  caption: string;
  category: Exclude<LifeCategory, "All">;
  handle?: string;
  location: string;
  date: string;
  mediaType: "photo" | "reel";
  mediaUrl: string;
  videoPreviewUrl?: string;
  instagramUrl: string;
  /**
   * Clean Instagram Reel or Post permalink (e.g. "https://www.instagram.com/reel/De4ahqEoDpo/").
   * To add any new Reel or Post, copy the link from Instagram and paste it here —
   * any `/reel/` or `/p/` URL automatically enables native embed playback in Live Reels Mode & the modal.
   */
  instagramPermalink: string;
  embedMode?: "native-embed" | "custom-card";
  statsBadge: string;
  aspectRatio?: "square" | "portrait" | "landscape";
};

// To add a new Reel or Post: copy the clean link from Instagram (e.g. "https://www.instagram.com/reel/XYZ/")
// and paste it into `instagramPermalink` below — no raw HTML blockquotes needed.
export const INSTAGRAM_POSTS: InstagramPostItem[] = [
  {
    id: "life-these-days-reel",
    title: "Life These Days — Endurance & Code",
    caption:
      "Balancing .NET distributed systems, early-morning mileage, and mountain trails outside the terminal.",
    category: "Endurance & Running",
    handle: "@satyapsr13",
    location: "Remote India",
    date: "2026",
    mediaType: "reel",
    mediaUrl: withBasePath("/instagram/run-10k.svg"),
    instagramUrl: "https://www.instagram.com/reel/De4ahqEoDpo/",
    instagramPermalink: "https://www.instagram.com/reel/De4ahqEoDpo/",
    embedMode: "native-embed",
    statsBadge: "Featured Reel",
    aspectRatio: "landscape",
  },
  {
    id: "run-10k-milestone",
    title: "10K Threshold Milestone",
    caption:
      "Negative splits through the final 3 km as part of the half-marathon build. Keeping heart-rate drift flat even when the legs get heavy.",
    category: "Endurance & Running",
    handle: "@satyapsr13",
    location: "Madhya Pradesh",
    date: "Oct 2026",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/run-10k.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    instagramPermalink: "https://www.instagram.com/satyapsr13/",
    embedMode: "custom-card",
    statsBadge: "10K Run",
    aspectRatio: "square",
  },
  {
    id: "kashmir-alpine-ridge",
    title: "Rohtang Pass — Manali",
    caption:
      "Touching the sky and living the dream — high-altitude Himalayan pass routes beyond the terminal.",
    category: "Travel & Treks",
    handle: "@satyapsr13",
    location: "Rohtang Pass · Manali",
    date: "2024",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/kashmir-ridge.svg"),
    instagramUrl: "https://www.instagram.com/p/DCduU1hPirV/",
    instagramPermalink: "https://www.instagram.com/p/DCduU1hPirV/",
    embedMode: "native-embed",
    statsBadge: "Himalayan Pass",
    aspectRatio: "portrait",
  },
  {
    id: "sandhan-valley-gorge",
    title: "Harishchandragad — Konkan Kada",
    caption:
      "First trek with people I barely knew... and somehow we made it unforgettable.",
    category: "Travel & Treks",
    handle: "@satyapsr13",
    location: "Harishchandragad · Sahyadri",
    date: "2025",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/sandhan-valley.svg"),
    instagramUrl: "https://www.instagram.com/p/DRSNp45iCdZ/",
    instagramPermalink: "https://www.instagram.com/p/DRSNp45iCdZ/",
    embedMode: "native-embed",
    statsBadge: "Sahyadri Trek",
    aspectRatio: "portrait",
  },
  {
    id: "calisthenics-morning",
    title: "06:00 Calisthenics & Core",
    caption:
      "Strict pull-ups, dips, and mobility work before opening the IDE. Strength consistency compounds the exact same way clean architecture does.",
    category: "Endurance & Running",
    handle: "@satyapsr13",
    location: "Chhatrapati Sambhajinagar",
    date: "Aug 2026",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/calisthenics.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    instagramPermalink: "https://www.instagram.com/satyapsr13/",
    embedMode: "custom-card",
    statsBadge: "Daily Strength",
    aspectRatio: "square",
  },
  {
    id: "mtb-sambhajinagar-loop",
    title: "Dawn 40KM+ Deccan Loop",
    caption:
      "Rolling out at 05:30 before the heat hits the plateau. Steady Zone-2 cadence, long gravel climbs, and zero traffic on the ridge roads.",
    category: "Cycling",
    handle: "@satyapsr13",
    location: "Chhatrapati Sambhajinagar",
    date: "Nov 2026",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/mtb-40km.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    instagramPermalink: "https://www.instagram.com/satyapsr13/",
    embedMode: "custom-card",
    statsBadge: "40KM+ MTB Ride",
    aspectRatio: "landscape",
  },
  {
    id: "satpura-trail-climb",
    title: "Satpura Monsoon Trail",
    caption:
      "Red soil, dense mist, and endless switchbacks across central India highlands. Best way to clear mental cache after a release sprint.",
    category: "Travel & Treks",
    handle: "@satyapsr13",
    location: "Madhya Pradesh",
    date: "Jul 2026",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/mp-highlands.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    instagramPermalink: "https://www.instagram.com/satyapsr13/",
    embedMode: "custom-card",
    statsBadge: "Highland Trail",
    aspectRatio: "square",
  },
  {
    id: "night-tempo-session",
    title: "Night Track Tempo Build",
    caption:
      "15 km progressive endurance session under stadium lights — dialing in cadence and pacing discipline for race morning.",
    category: "Endurance & Running",
    handle: "@satyapsr13",
    location: "Chhatrapati Sambhajinagar",
    date: "Nov 2026",
    mediaType: "reel",
    mediaUrl: withBasePath("/instagram/night-tempo.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    instagramPermalink: "https://www.instagram.com/satyapsr13/",
    embedMode: "custom-card",
    statsBadge: "15K Tempo Reel",
    aspectRatio: "portrait",
  },
  {
    id: "remote-engineering-desk",
    title: "Remote Engineering Workstation",
    caption:
      "Minimal obsidian setup — Neovim & .NET diagnostics on the left, RabbitMQ queues and production logs on the right, pour-over on standby.",
    category: "Remote Desk",
    handle: "@satyapsr13",
    location: "Remote India",
    date: "Jul 2026",
    mediaType: "photo",
    mediaUrl: withBasePath("/instagram/remote-desk.svg"),
    instagramUrl: "https://www.instagram.com/satyapsr13/",
    instagramPermalink: "https://www.instagram.com/satyapsr13/",
    embedMode: "custom-card",
    statsBadge: "Remote Setup",
    aspectRatio: "landscape",
  },
];

export const lifeOutsideCodeData = {
  meta: LIFE_SECTION_META,
  telemetry: OFFLINE_TELEMETRY,
  categories: LIFE_CATEGORIES,
  posts: INSTAGRAM_POSTS,
};

// ─── Entity SEO, Case Studies & Recruiter Pitch ──────────────────────────────

export const seoConfig = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://satyapsr13.github.io/satyapsr13",
  googleSiteVerification: "MGhPQn4XmcYxBip_CIvdyul7uZMdXRjSGDqoZuikPdY",
  fullName: "Satya Prakash",
  alternateNames: ["satyapsr13", "@satyapsr13", "Satya Prakash Singh Rathour"],
  handle: "satyapsr13",
  jobTitle: "Software Development Engineer (Backend & Distributed Systems)",
  description:
    "Satya Prakash (satyapsr13) — Software Development Engineer specializing in .NET Core microservices, Meilisearch pipelines (80% latency drop), Redis RedLock concurrency control, RabbitMQ dead-letter queues, and 99.9% crash-free Flutter apps serving 45K+ users.",
  keywords: [
    "Satya Prakash",
    "satyapsr13",
    "Satya Prakash Singh Rathour",
    "satyapsr13 developer",
    "satyapsr13 instagram",
    "Backend Engineer",
    "Distributed Systems Engineer",
    ".NET Core",
    "Meilisearch",
    "Redis RedLock",
    "RabbitMQ",
    "Flutter",
    "Rishteyy",
  ],
  socialProfiles: {
    github: "https://github.com/satyapsr13",
    linkedin: "https://www.linkedin.com/in/satyapsr13",
    leetcode: "https://leetcode.com/u/satyapsr13",
    instagram: "https://www.instagram.com/satyapsr13/",
    googlePlay: "https://play.google.com/store/search?q=Rishteyy&c=apps",
  },
  ogBadges: ["80% Latency Drop", "45K+ Users", "99.9% Crash-Free"],
} as const;

export type CaseStudyId = "meilisearch-catalog" | "yuspin-redlock" | "rishteyy-scale";

export type CaseStudy = {
  id: CaseStudyId;
  badge: string;
  title: string;
  subtitle: string;
  problem: string;
  architectureDecisions: string[];
  tradeoffs: string[];
  impactMetrics: { value: string; label: string }[];
  stack: string[];
};

export const caseStudies: Record<CaseStudyId, CaseStudy> = {
  "meilisearch-catalog": {
    id: "meilisearch-catalog",
    badge: "CASE_STUDY // PIPELINE_A",
    title: "Meilisearch Catalog Pipeline",
    subtitle: "Decoupling catalog reads from transactional DB scans in Yufin's .NET microservices",
    problem:
      "Merchant and customer catalog searches were hitting the operational database directly with wildcard/text filters. Under concurrent order volume, full scans collided with writes and pushed p95 search latency to 8–10 seconds.",
    architectureDecisions: [
      "Introduced Meilisearch as a dedicated read-optimized inverted index side-by-side with the .NET Core order service on Azure Kubernetes Service (AKS).",
      "Kept the primary database strictly as the write source of truth and built an automated background change-sync pipeline to project catalog mutations into Meilisearch.",
      "Enabled typo tolerance, prefix matching, and custom ranking rules at the index layer so client apps stayed fast on low-bandwidth mobile connections.",
    ],
    tradeoffs: [
      "Accepted sub-second eventual consistency between catalog writes and search visibility in exchange for isolating read spikes from transactional locks.",
      "Added index schema versioning and idempotent upsert workers so full re-indexes can run zero-downtime during pod rollouts.",
    ],
    impactMetrics: [
      { value: "80%", label: "latency reduction" },
      { value: "8–10s → 1–2s", label: "search response" },
      { value: "0", label: "read lock contention" },
    ],
    stack: [".NET Core", "Meilisearch", "AKS", "Sync Pipeline", "MongoDB"],
  },
  "yuspin-redlock": {
    id: "yuspin-redlock",
    badge: "CASE_STUDY // PIPELINE_B",
    title: "YuSpin & Redis RedLock Engine",
    subtitle: "Zero-race-condition reward ledger with distributed locks and RabbitMQ DLX retries",
    problem:
      "During promotional bursts (1,000–4,000 DAU, 10k+ concurrent spin/claim calls), parallel requests targeting the same wallet read stale balances before committing, risking double-spends and dropped downstream notifications.",
    architectureDecisions: [
      "Guarded every wallet mutation in the .NET reward service with a per-user Redis RedLock quorum lock and bounded TTL before executing atomic MongoDB ledger updates.",
      "Decoupled payouts, analytics, and notifications onto RabbitMQ exchanges so HTTP handlers return immediately once the ledger transaction commits.",
      "Configured Dead Letter Exchanges (DLX) with exponential retry backoff so transient consumer failures never drop a reward event.",
    ],
    tradeoffs: [
      "Lock acquisition adds ~4–8ms per contended wallet write, trading negligible latency for strict single-writer serialization on hot accounts.",
      "Enforced idempotency keys in downstream workers so DLX redeliveries remain safe even under duplicate delivery.",
    ],
    impactMetrics: [
      { value: "0", label: "double-spend races" },
      { value: "12K+ PHP", label: "monthly rewards" },
      { value: "0", label: "lost spike messages" },
    ],
    stack: [".NET Core", "Redis RedLock", "MongoDB", "RabbitMQ", "DLX"],
  },
  "rishteyy-scale": {
    id: "rishteyy-scale",
    badge: "CASE_STUDY // CLIENT_SCALE",
    title: "Rishteyy (45K+ Users)",
    subtitle: "Offline-first Flutter architecture & media pipeline in the top 1% Play Store stability tier",
    problem:
      "Users across variable 3G/4G networks frequently shared high-volume media and profile updates, causing UI jank, stale local caches, and ANR spikes in earlier client builds.",
    architectureDecisions: [
      "Structured the Flutter client with Clean Architecture and BLoC state isolation so UI frames never block on network I/O.",
      "Built an optimistic offline-first persistence layer with deterministic conflict reconciliation on reconnect.",
      "Offloaded image compression and CDN preparation into a sub-second media pipeline, cutting payload sizes on low-bandwidth links.",
    ],
    tradeoffs: [
      "Maintained explicit local schema migrations and sync queues on-device, increasing client test surface in exchange for instant perceived loads.",
      "Throttled background media retries based on connectivity state to preserve battery and eliminate ANRs.",
    ],
    impactMetrics: [
      { value: "45K+", label: "production users" },
      { value: "0.007%", label: "crash / ANR rate" },
      { value: "500K+", label: "assets shared" },
    ],
    stack: ["Flutter", "BLoC", "Clean Architecture", "Offline Sync", "Media Pipeline"],
  },
};

export const recruiterPitch = {
  title: "Recruiter Summary",
  summary:
    "Satya Prakash (satyapsr13) — Backend & Distributed Systems Engineer (.NET Core, Go, Meilisearch, Redis RedLock, RabbitMQ, MongoDB, AKS) with 3+ years shipping production systems + 99.9% crash-free Flutter clients.",
  highlights: [
    "Cut catalog search latency 80% (8–10s → 1–2s) via Meilisearch + AKS sync pipelines",
    "Zero double-spends across 10k+ concurrent txns using Redis RedLock + RabbitMQ DLX",
    "Owned Flutter architecture for 3 apps (10K+ MAU, 99.9% crash-free; Rishteyy 45K+ users)",
    "520+ LeetCode problems solved (310+ Medium, 60+ Hard)",
  ],
  text: [
    "Satya Prakash (satyapsr13) — Backend & Distributed Systems Engineer (3+ yrs, .NET Core / Go / Flutter)",
    "• Impact: -80% search latency (Meilisearch on AKS), zero double-spends on 10k+ concurrent txns (Redis RedLock + RabbitMQ DLX), 99.9% crash-free Flutter apps (45K+ users).",
    "• Stack: C# / .NET Core, Java, Go, TypeScript, Dart/Flutter, MongoDB, PostgreSQL, Redis, RabbitMQ, Docker, Kubernetes (AKS).",
    `• Contact: satyapsr13@gmail.com | GitHub: ${seoConfig.socialProfiles.github} | LinkedIn: ${seoConfig.socialProfiles.linkedin} | Resume: ${seoConfig.siteUrl}/resume.pdf`,
  ].join("\n"),
};

// ─── Interactive 3D Expedition Globe & WhatsApp Dispatch ─────────────────────

export type TravelPinCategory =
  | "Mountains & Treks"
  | "Heritage & Cities"
  | "Home Base & Local";

/**
 * Represents a single destination pin on the 3D Expedition Globe.
 * Add, edit, or delete entries in `travelGlobeData.visitedLocations` below —
 * the globe, flight arcs, waypoint log, and boarding pass builder update automatically.
 */
export type TravelPin = {
  /** Unique slug identifier for the pin. */
  id: string;
  /** Display name of the destination. */
  name: string;
  /** State, mountain range, or region label. */
  region: string;
  /** Latitude in decimal degrees. */
  lat: number;
  /** Longitude in decimal degrees. */
  lng: number;
  /** Story archive badge (e.g., "+14 stories" or "Archive"). */
  storyCount: string;
  /** Trip year or season label. */
  date: string;
  /** Filter/grouping category shown on the waypoint card. */
  category: TravelPinCategory;
  /** Short expedition note shown in the telemetry card. */
  highlight: string;
  /** Thumbnail image path (use `withBasePath("/media/...")` for local `/public` files). */
  thumbnailSrc: string;
  /** Destination Instagram story/highlight or profile URL. */
  instagramUrl: string;
};

export type WhatsAppDispatchConfig = {
  /** Digits-only international phone number for https://wa.me/<phoneNumber>. */
  phoneNumber: string;
  /** Primary trigger label beside the globe. */
  ctaButtonLabel: string;
  /** Default opening line pre-filled into the WhatsApp dispatch message. */
  defaultMessageTemplate: string;
  /** Selectable trip style tags in the Boarding Pass builder. */
  upcomingTripIdeas: string[];
};

export type TravelGlobeData = {
  badge: string;
  title: string;
  subtitle: string;
  homeBaseId: string;
  initialFocus: { lat: number; lng: number };
  whatsappConfig: WhatsAppDispatchConfig;
  /**
   * Master list of expedition pins rendered on the 3D globe.
   * Example entry to add a new stop:
   * {
   *   id: "spiti-valley",
   *   name: "Spiti Valley",
   *   region: "Himachal Pradesh",
   *   lat: 32.2461,
   *   lng: 78.0349,
   *   storyCount: "+6 stories",
   *   date: "2027",
   *   category: "Mountains & Treks",
   *   highlight: "High-altitude cold desert expedition.",
   *   thumbnailSrc: withBasePath("/media/himachal-pass.svg"),
   *   instagramUrl: "https://www.instagram.com/satyapsr13/",
   * }
   */
  visitedLocations: TravelPin[];
};

export const travelGlobeData: TravelGlobeData = {
  badge: "// EXPEDITION_GLOBE",
  title: "Interactive Expedition Log",
  subtitle:
    "Drag to orbit, click any glowing beacon, or jump via the flight log to inspect routes across India.",
  homeBaseId: "anuppur-amarkantak",
  initialFocus: { lat: 24.2, lng: 77.5 },
  whatsappConfig: {
    phoneNumber: "918085746780",
    ctaButtonLabel: "Co-Pilot Next Expedition",
    defaultMessageTemplate:
      "Hey Satya! Checked out your expedition globe on your portfolio. Would love to join/plan a trip together!",
    upcomingTripIdeas: [
      "Himalayan Trek",
      "Endurance Cycling / MTB",
      "Weekend Road Trip",
      "Spontaneous Backpacking",
    ],
  },
  visitedLocations: [
    {
      id: "kashmir",
      name: "Kashmir (Gulmarg & Pahalgam)",
      region: "Jammu & Kashmir",
      lat: 34.0484,
      lng: 74.3805,
      storyCount: "Alpine Archive",
      date: "2026",
      category: "Mountains & Treks",
      highlight: "High-altitude snow trails & alpine valleys.",
      thumbnailSrc: withBasePath("/instagram/kashmir-ridge.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
    {
      id: "dalhousie",
      name: "Dalhousie Hill Station",
      region: "Himachal Pradesh",
      lat: 32.5387,
      lng: 75.971,
      storyCount: "+10 stories",
      date: "2025",
      category: "Mountains & Treks",
      highlight: "Himachal mountain trails, deodar ridges, and quiet ridge walks.",
      thumbnailSrc: withBasePath("/media/himachal-pass.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
    {
      id: "manali",
      name: "Manali",
      region: "Himachal Pradesh",
      lat: 32.2432,
      lng: 77.1892,
      storyCount: "+14 stories",
      date: "2025",
      category: "Mountains & Treks",
      highlight: "Himalayan passes & high-altitude escapes.",
      thumbnailSrc: withBasePath("/media/himachal-pass.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
    {
      id: "nainital",
      name: "Nainital",
      region: "Uttarakhand",
      lat: 29.3919,
      lng: 79.4542,
      storyCount: "+2 stories",
      date: "2024",
      category: "Mountains & Treks",
      highlight: "The Lake City of Uttarakhand — misty hill climbs and ridge viewpoints.",
      thumbnailSrc: withBasePath("/media/himachal-pass.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
    {
      id: "agra",
      name: "Agra (Taj Mahal)",
      region: "Uttar Pradesh",
      lat: 27.1751,
      lng: 78.0421,
      storyCount: "+3 stories",
      date: "2024",
      category: "Heritage & Cities",
      highlight: "Historic architectural landmarks at dawn.",
      thumbnailSrc: withBasePath("/media/heritage-arch.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
    {
      id: "jaipur",
      name: "Jaipur (Jal Mahal)",
      region: "Rajasthan",
      lat: 26.9535,
      lng: 75.8462,
      storyCount: "+5 stories",
      date: "2025",
      category: "Heritage & Cities",
      highlight: "Pink City & water palace routes.",
      thumbnailSrc: withBasePath("/media/heritage-arch.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
    {
      id: "dwarka-nagari",
      name: "Dwarka-Nagari",
      region: "Gujarat",
      lat: 22.2442,
      lng: 68.9685,
      storyCount: "+2 stories",
      date: "2025",
      category: "Heritage & Cities",
      highlight: "Western coastal edge of Gujarat.",
      thumbnailSrc: withBasePath("/media/coastal-dwarka.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
    {
      id: "vadodara",
      name: "Vadodara",
      region: "Gujarat",
      lat: 22.3072,
      lng: 73.1812,
      storyCount: "+1 story",
      date: "2025",
      category: "Heritage & Cities",
      highlight: "Gujarat cultural stopover along the western corridor.",
      thumbnailSrc: withBasePath("/media/heritage-arch.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
    {
      id: "omkareshwar-ujjain",
      name: "Omkareshwar / Ujjain",
      region: "Madhya Pradesh",
      lat: 22.2456,
      lng: 76.1511,
      storyCount: "+1 story",
      date: "2024",
      category: "Heritage & Cities",
      highlight: "Ancient temple architecture & Narmada banks.",
      thumbnailSrc: withBasePath("/media/heritage-arch.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
    {
      id: "bhopal",
      name: "Bhopal (Kerwa Dam)",
      region: "Madhya Pradesh",
      lat: 23.167,
      lng: 77.3742,
      storyCount: "College Roots",
      date: "2020–2024",
      category: "Home Base & Local",
      highlight: "Lakeside rides & college-city roots.",
      thumbnailSrc: withBasePath("/media/lakeside-bhopal.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
    {
      id: "harishchandragad",
      name: "Harishchandragad & Konkan Kada",
      region: "Sahyadri, Maharashtra",
      lat: 19.3863,
      lng: 73.7782,
      storyCount: "+8 stories",
      date: "2026",
      category: "Mountains & Treks",
      highlight: "Monsoon Sahyadri cliff treks & Sandhan Valley.",
      thumbnailSrc: withBasePath("/media/sahyadri-konkan.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
    {
      id: "anuppur-amarkantak",
      name: "Anuppur & Amarkantak",
      region: "Madhya Pradesh",
      lat: 23.1066,
      lng: 81.6897,
      storyCount: "+5 stories",
      date: "Home Base",
      category: "Home Base & Local",
      highlight: "Home base, forest trails & Narmada origin.",
      thumbnailSrc: withBasePath("/media/amarkantak-origin.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
    },
  ],
};

// ─── Endurance & Strava Telemetry ────────────────────────────────────────────

export type StravaActivityDiscipline = "Run" | "Ride" | "Recovery";

export type StravaChallengeBadge = {
  id: string;
  title: string;
  status: string;
  icon: "bike" | "flame";
};

export type StravaWeeklyRhythmItem = {
  week: string;
  runKm: number;
  rideKm: number;
  activeMins: number;
};

/**
 * Privacy-sanitized Strava activity entry (no GPS start/end coordinates).
 * Update or append entries here to add new milestones without editing JSX.
 */
export type StravaFeaturedActivity = {
  id: string;
  title: string;
  discipline: StravaActivityDiscipline;
  distance: string;
  movingTime: string;
  paceOrElevation: string;
  note: string;
  /** Normalized SVG viewBox (0..120 x 0..95) route trace for privacy-safe rendering. */
  svgRoutePath: string;
};

export type StravaTelemetryData = {
  /** Replace with your direct Strava athlete URL (e.g. https://www.strava.com/athletes/123456). */
  profileUrl: string;
  badge: string;
  title: string;
  subtitle: string;
  headlineMetrics: {
    activeStreak: string;
    totalActivities: string;
    best15K: string;
    best5KPace: string;
    peakClimb: string;
  };
  challengeBadges: StravaChallengeBadge[];
  weeklyRhythm: StravaWeeklyRhythmItem[];
  featuredActivities: StravaFeaturedActivity[];
  architectureNote: {
    title: string;
    summary: string;
    pillars: string[];
  };
};

export const stravaTelemetryData: StravaTelemetryData = {
  profileUrl: "https://www.strava.com/", // TODO: replace with your direct Strava athlete URL
  badge: "// ENDURANCE_TELEMETRY",
  title: "Strava & Endurance Log",
  subtitle:
    "Eight consecutive weeks of aerobic base building, highway cycling loops, and tempo blocks — privacy-sanitized with geofence stripping.",
  headlineMetrics: {
    activeStreak: "8 Weeks",
    totalActivities: "73 Logged",
    best15K: "1:41:38 (Day 47)",
    best5KPace: "5:30 /km (Day 40)",
    peakClimb: "412m Gain (Day 43)",
  },
  challengeBadges: [
    {
      id: "nov-ride-200k",
      title: "November Ride 200K",
      status: "Completed",
      icon: "bike",
    },
    {
      id: "nov-sweat-180",
      title: "November 180 Min Sweat",
      status: "Completed",
      icon: "flame",
    },
  ],
  weeklyRhythm: [
    { week: "W1", runKm: 12, rideKm: 28, activeMins: 165 },
    { week: "W2", runKm: 16, rideKm: 35, activeMins: 195 },
    { week: "W3", runKm: 14, rideKm: 44, activeMins: 210 },
    { week: "W4", runKm: 20, rideKm: 52, activeMins: 245 },
    { week: "W5", runKm: 18, rideKm: 64, activeMins: 260 },
    { week: "W6", runKm: 24, rideKm: 58, activeMins: 275 },
    { week: "W7", runKm: 22, rideKm: 74, activeMins: 310 },
    { week: "W8", runKm: 29, rideKm: 82, activeMins: 345 },
  ],
  featuredActivities: [
    {
      id: "day-47-15k",
      title: "Day 47 — 15K Endurance Run",
      discipline: "Run",
      distance: "15.0 km",
      movingTime: "1:41:38",
      paceOrElevation: "6:46 /km",
      note: "Long aerobic base build — 15K milestone",
      svgRoutePath: "M10,80 Q35,20 60,55 T110,25",
    },
    {
      id: "day-44-1-ride",
      title: "Day 44.1 — Endurance Cycling Session",
      discipline: "Ride",
      distance: "40.2 km",
      movingTime: "1:52:10",
      paceOrElevation: "21.5 km/h",
      note: "High-cadence highway endurance ride",
      svgRoutePath: "M10,60 C30,10 70,90 110,30",
    },
    {
      id: "day-43-climb",
      title: "Day 43 — Elevation Climb Ride",
      discipline: "Ride",
      distance: "32.5 km",
      movingTime: "1:38:00",
      paceOrElevation: "412m Elevation",
      note: "Hill climb conditioning & stamina push",
      svgRoutePath: "M10,85 L45,45 L75,60 L110,15",
    },
    {
      id: "day-40-5k-tempo",
      title: "Day 40 — 5K Tempo Run",
      discipline: "Run",
      distance: "5.0 km",
      movingTime: "27:30",
      paceOrElevation: "5:30 /km PR",
      note: "Threshold speed work & negative splits",
      svgRoutePath: "M10,50 Q60,15 110,50",
    },
    {
      id: "recovery-mobility",
      title: "Recovery & Mobility Session",
      discipline: "Recovery",
      distance: "3.2 km",
      movingTime: "38:00",
      paceOrElevation: "Zone 1-2",
      note: "Active recovery walk & mobility reset",
      svgRoutePath: "M10,50 L110,50",
    },
  ],
  architectureNote: {
    title: "Privacy-First Strava Pipeline",
    summary:
      "Designed with OAuth2 token refresh + edge caching, automatic geofence coordinate stripping for home privacy, and graceful static JSON fallback.",
    pillars: [
      "OAuth2 refresh-token exchange cached at the edge to stay well inside Strava's 100 req / 15 min quota",
      "Geofence sanitization strips start/end lat-lng points into relative SVG polylines before serialization",
      "Zero-runtime static JSON fallback (`stravaTelemetryData`) keeps GitHub Pages exports fast and deterministic",
    ],
  },
};

// ─── 4-Mode Co-Pilot & Challenge Dispatch ────────────────────────────────────

export type MissionModeId = "trip" | "contest" | "running" | "cycling";

export type MissionModeAccent = "amber" | "cyan" | "emerald";

/**
 * Single dispatch mode configuration for MissionDispatchModal.
 * Edit presets or templates here without modifying UI components.
 */
export type MissionDispatchMode = {
  id: MissionModeId;
  label: string;
  shortLabel: string;
  badge: string;
  accent: MissionModeAccent;
  placeholderTarget: string;
  presets: string[];
  messageTemplate: string;
};

export type MissionDispatchData = {
  phoneNumber: string;
  title: string;
  subtitle: string;
  modes: MissionDispatchMode[];
};

export const missionDispatchData: MissionDispatchData = {
  phoneNumber: "918085746780",
  title: "Co-Pilot & Challenge Dispatch",
  subtitle: "Pick a mission mode, select a preset or drop your own target, and send a pre-filled WhatsApp ping.",
  modes: [
    {
      id: "trip",
      label: "Trip / Expedition",
      shortLabel: "Trip",
      badge: "EXPEDITION",
      accent: "amber",
      placeholderTarget: "e.g., Spiti Valley, Ladakh, Sandhan Valley...",
      presets: [
        "Himalayan Trek",
        "Weekend Road Trip",
        "Backpacking",
        "Monsoon Trail",
      ],
      messageTemplate:
        "Hey Satya! Saw your travel globe on your portfolio. Want to plan a {preset} ({customNote}) together!",
    },
    {
      id: "contest",
      label: "Coding Contest / Pair Prep",
      shortLabel: "Contest",
      badge: "ALGO & SYSTEM DESIGN",
      accent: "cyan",
      placeholderTarget: "e.g., Weekly Contest 428 / Distributed Cache HLD",
      presets: [
        "LeetCode Weekly Contest",
        "Mock System Design (HLD/LLD)",
        "DSA Sprint",
        "Open Source Collab",
      ],
      messageTemplate:
        "Hey Satya (@satyapsr13)! Checked out your portfolio. Let's team up for {preset} ({customNote})!",
    },
    {
      id: "running",
      label: "Running Partner / Challenge",
      shortLabel: "Running",
      badge: "5K / 15K / HALF MARATHON",
      accent: "emerald",
      placeholderTarget: "e.g., Sub-25 5K or Sunday 15K virtual sync",
      presets: [
        "5K Tempo Challenge",
        "10K–15K Long Run",
        "Half Marathon Prep",
        "Strava Club Sync",
      ],
      messageTemplate:
        "Hey Satya! Impressive 8-week Strava streak. Down for a {preset} ({customNote})!",
    },
    {
      id: "cycling",
      label: "Cycling / Endurance Ride",
      shortLabel: "Cycling",
      badge: "40K–100K MTB",
      accent: "emerald",
      placeholderTarget: "e.g., Dawn 40K loop or 400m+ climb session",
      presets: [
        "40KM Morning Ride",
        "Hill Climb Session",
        "100K Century Prep",
        "Strava Ride Sync",
      ],
      messageTemplate:
        "Hey Satya! Saw your cycling telemetry on your site. Let's sync up for a {preset} ({customNote})!",
    },
  ],
};

// ─── Expedition Chronicle (2024 → 2026 Timeline) ─────────────────────────────

/**
 * Single chronological milestone rendered in `ExpeditionChronicle.tsx`.
 * Edit or append entries here to update the timeline without touching JSX.
 */
export type ExpeditionMilestone = {
  id: string;
  year: string;
  dateLabel: string;
  title: string;
  location: string;
  region: string;
  lat: number;
  lng: number;
  category: TravelPinCategory;
  elevationOrBadge: string;
  highlight: string;
  thumbnailSrc: string;
  instagramUrl: string;
  presetSuggestion: string;
};

export type NextTripCtaConfig = {
  bannerBadge: string;
  bannerTitle: string;
  bannerSubtitle: string;
  primaryButtonLabel: string;
  cardButtonLabel: string;
  defaultWhatsAppMessage: string;
};

export type ExpeditionChronicleData = {
  badge: string;
  title: string;
  subtitle: string;
  nextTripCta: NextTripCtaConfig;
  milestones: ExpeditionMilestone[];
};

export const expeditionChronicleData: ExpeditionChronicleData = {
  badge: "// EXPEDITION_CHRONICLE",
  title: "2024 → 2026 Trail & Expedition Log",
  subtitle:
    "Select or scroll through milestones along the spine to lock the active waypoint HUD — or pitch the next route together.",
  nextTripCta: {
    bannerBadge: "OPEN_FOR_EXPEDITIONS // 2026–2027",
    bannerTitle: "Got a trail, mountain pass, or endurance route in mind?",
    bannerSubtitle:
      "Whether it's a Himalayan summit, Sahyadri monsoon trek, or a 50K+ MTB weekend ride—let's sync up and plan the next expedition.",
    primaryButtonLabel: "Let's Plan Together for Next Trip ↗",
    cardButtonLabel: "Plan Similar Trip",
    defaultWhatsAppMessage:
      "Hey Satya! Just checked out your Expedition Chronicle on your portfolio. Let's plan our next trip together!",
  },
  milestones: [
    {
      id: "chron-bhopal-2024",
      year: "2024",
      dateLabel: "2024 · Q1",
      title: "Kerwa Dam & Narmada Belt",
      location: "Bhopal & Omkareshwar",
      region: "Madhya Pradesh",
      lat: 23.167,
      lng: 77.3742,
      category: "Home Base & Local",
      elevationOrBadge: "College Roots",
      highlight:
        "Early dawn lakeside rides around Kerwa Dam and heritage river-bank loops along the Narmada.",
      thumbnailSrc: withBasePath("/media/lakeside-bhopal.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
      presetSuggestion: "Weekend Road Trip",
    },
    {
      id: "chron-uttarakhand-2024",
      year: "2024",
      dateLabel: "2024 · Q3",
      title: "Nainital Ridge & Agra Dawn",
      location: "Nainital & Agra",
      region: "Uttarakhand · UP",
      lat: 29.3919,
      lng: 79.4542,
      category: "Mountains & Treks",
      elevationOrBadge: "2,084m Lakes",
      highlight:
        "Mist-covered Kumaon lake climbs paired with early-morning architectural walks in Agra.",
      thumbnailSrc: withBasePath("/media/himachal-pass.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
      presetSuggestion: "Backpacking",
    },
    {
      id: "chron-west-2025",
      year: "2025",
      dateLabel: "2025 · Q1",
      title: "Jaipur to Dwarka Coast",
      location: "Jaipur · Vadodara · Dwarka",
      region: "Rajasthan & Gujarat",
      lat: 22.2442,
      lng: 68.9685,
      category: "Heritage & Cities",
      elevationOrBadge: "+8 stories",
      highlight:
        "Cross-western corridor from Jaipur's water palaces to the Arabian Sea edge at Dwarka-Nagari.",
      thumbnailSrc: withBasePath("/media/coastal-dwarka.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
      presetSuggestion: "Weekend Road Trip",
    },
    {
      id: "chron-himachal-2025",
      year: "2025",
      dateLabel: "2025 · Q4",
      title: "Dalhousie, Manali & Rohtang Pass",
      location: "Manali & Dalhousie",
      region: "Himachal Pradesh",
      lat: 32.2432,
      lng: 77.1892,
      category: "Mountains & Treks",
      elevationOrBadge: "3,978m Pass",
      highlight:
        "High-altitude Himalayan passes, pine ridges in Dalhousie, and touching the sky above Manali.",
      thumbnailSrc: withBasePath("/media/himachal-pass.svg"),
      instagramUrl: "https://www.instagram.com/p/DCduU1hPirV/",
      presetSuggestion: "Himalayan Trek",
    },
    {
      id: "chron-kashmir-2026",
      year: "2026",
      dateLabel: "2026 · Q1",
      title: "Kashmir Alpine Trails",
      location: "Gulmarg & Pahalgam",
      region: "Jammu & Kashmir",
      lat: 34.0484,
      lng: 74.3805,
      category: "Mountains & Treks",
      elevationOrBadge: "3,640m Ridge",
      highlight:
        "Snow-lined valleys, pine switchbacks, and multi-day alpine climbs far above cell coverage.",
      thumbnailSrc: withBasePath("/instagram/kashmir-ridge.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
      presetSuggestion: "Himalayan Trek",
    },
    {
      id: "chron-sahyadri-2026",
      year: "2026",
      dateLabel: "2026 · Monsoon",
      title: "Harishchandragad & Konkan Kada",
      location: "Harishchandragad",
      region: "Sahyadri, Maharashtra",
      lat: 19.3863,
      lng: 73.7782,
      category: "Mountains & Treks",
      elevationOrBadge: "+8 stories",
      highlight:
        "Monsoon cliff treks over Konkan Kada and boulder rappels down Sandhan Valley.",
      thumbnailSrc: withBasePath("/media/sahyadri-konkan.svg"),
      instagramUrl: "https://www.instagram.com/p/DRSNp45iCdZ/",
      presetSuggestion: "Monsoon Trail",
    },
  ],
};
