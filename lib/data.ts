// Single source of truth for all portfolio content.
// Edit here — components read from this file only.

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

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
