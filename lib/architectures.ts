import {
  Boxes,
  Database,
  Gauge,
  Inbox,
  Lock,
  RefreshCcw,
  Search,
  Server,
  ShieldAlert,
  Smartphone,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type Tone = "cyan" | "emerald" | "amber" | "rose" | "zinc";

export const toneHex: Record<Tone, string> = {
  cyan: "#06B6D4",
  emerald: "#10B981",
  amber: "#F59E0B",
  rose: "#F43F5E",
  zinc: "#71717A",
};

export type ArchNode = {
  id: string;
  label: string;
  sub: string;
  x: number; // viewBox coords
  y: number;
  icon: LucideIcon;
  tone: Tone;
  /** modes in which the node is active (omit = always) */
  modes?: string[];
  detail: { title: string; body: string; tags: string[] };
};

export type ArchEdge = {
  id: string;
  from: string;
  to: string;
  tone: Tone;
  modes?: string[];
  /** seconds for one packet to traverse */
  dur: number;
  /** packets in flight on this edge */
  packets: number;
  label?: string;
  shape?: "curve" | "loop-below";
};

export type Pipeline = {
  id: "search" | "rewards";
  tab: string;
  code: string;
  title: string;
  summary: string;
  stack: string[];
  modes: { id: string; label: string; tone: Tone }[];
  defaultMode: string;
  defaultNode: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
};

export const VIEW_W = 900;
export const VIEW_H = 400;

export const pipelines: Pipeline[] = [
  {
    id: "search",
    tab: "High-Speed Catalog Search",
    code: "PIPELINE_A",
    title: "Catalog search: from database scan to inverted index",
    summary:
      "Yufin's product order service was answering catalog queries straight from the primary database — 8–10 seconds per search. I moved reads onto Meilisearch inside the .NET microservices on AKS, fed by an automated sync pipeline, and brought queries to 1–2 seconds.",
    stack: [".NET Core", "Meilisearch", "AKS", "Sync pipeline"],
    modes: [
      { id: "legacy", label: "Legacy · DB query", tone: "amber" },
      { id: "optimized", label: "Meilisearch", tone: "cyan" },
    ],
    defaultMode: "optimized",
    defaultNode: "meili",
    nodes: [
      {
        id: "client",
        label: "Yufin Clients",
        sub: "search request",
        x: 80,
        y: 200,
        icon: Smartphone,
        tone: "zinc",
        detail: {
          title: "Yufin clients",
          body: "Merchant and customer apps issuing catalog searches. Every query used to block the UI for 8–10 seconds while the backend scanned the database.",
          tags: ["Flutter", "REST"],
        },
      },
      {
        id: "gateway",
        label: "AKS Ingress",
        sub: "k8s routing",
        x: 250,
        y: 200,
        icon: Boxes,
        tone: "zinc",
        detail: {
          title: "Azure Kubernetes Service",
          body: "Requests enter the cluster through the ingress and get routed to the order-service pods. Search capacity scales with pod replicas, not with database size.",
          tags: ["Kubernetes", "Azure", "Docker"],
        },
      },
      {
        id: "order",
        label: "Order Service",
        sub: ".NET Core API",
        x: 440,
        y: 200,
        icon: Server,
        tone: "cyan",
        detail: {
          title: ".NET Core order service",
          body: "The microservice that owns the product catalog. The query path was rewritten so search hits the Meilisearch index, and the primary DB stays the source of truth for writes.",
          tags: [".NET Core", "Clean Architecture", "REST"],
        },
      },
      {
        id: "db",
        label: "Primary DB",
        sub: "source of truth",
        x: 650,
        y: 90,
        icon: Database,
        tone: "amber",
        detail: {
          title: "Primary database",
          body: "Legacy path: free-text catalog queries ran directly against the operational store, competing with transactional load. Result: 8–10s responses. Now it only handles writes and emits changes to the sync pipeline.",
          tags: ["Legacy path", "8–10s"],
        },
      },
      {
        id: "meili",
        label: "Meilisearch",
        sub: "inverted index",
        x: 650,
        y: 310,
        icon: Search,
        tone: "cyan",
        modes: ["optimized"],
        detail: {
          title: "Meilisearch inverted index",
          body: "Catalog documents are indexed by term, so a search is a lookup, not a scan. Typo tolerance and ranking come for free. This took query latency to 1–2s — an 80% reduction.",
          tags: ["Inverted index", "1–2s", "−80%"],
        },
      },
      {
        id: "sync",
        label: "Index Sync",
        sub: "automated pipeline",
        x: 815,
        y: 200,
        icon: RefreshCcw,
        tone: "emerald",
        modes: ["optimized"],
        detail: {
          title: "Automated sync pipeline",
          body: "Catalog changes in the primary DB are pushed into the Meilisearch index automatically, so search results stay fresh without the API ever querying the DB for reads.",
          tags: ["Change sync", "Background worker"],
        },
      },
    ],
    edges: [
      { id: "a1", from: "client", to: "gateway", tone: "cyan", dur: 1.1, packets: 2 },
      { id: "a2", from: "gateway", to: "order", tone: "cyan", dur: 1.1, packets: 2 },
      { id: "a3", from: "order", to: "db", tone: "amber", modes: ["legacy"], dur: 4.5, packets: 2, label: "full scan · 8–10s" },
      { id: "a4", from: "order", to: "meili", tone: "cyan", modes: ["optimized"], dur: 0.75, packets: 3, label: "index lookup · 1–2s" },
      { id: "a5", from: "db", to: "sync", tone: "emerald", modes: ["optimized"], dur: 2.2, packets: 1 },
      { id: "a6", from: "sync", to: "meili", tone: "emerald", modes: ["optimized"], dur: 2.2, packets: 1, label: "sync" },
    ],
  },
  {
    id: "rewards",
    tab: "Fault-Tolerant Reward Engine",
    code: "PIPELINE_B",
    title: "Financial & reward engine: correctness under contention",
    summary:
      "YuSpin distributes 12,000+ PHP in monthly rewards across 1,000–4,000 DAU. With 10k+ concurrent transactions touching the same wallets, every write is guarded by a Redis RedLock, persisted atomically to MongoDB, and side-effects are pushed through RabbitMQ with dead-letter retries.",
    stack: [".NET", "Redis RedLock", "MongoDB", "RabbitMQ + DLX"],
    modes: [
      { id: "unguarded", label: "Without lock", tone: "rose" },
      { id: "locked", label: "RedLock", tone: "emerald" },
    ],
    defaultMode: "locked",
    defaultNode: "redlock",
    nodes: [
      {
        id: "clients",
        label: "10k+ Requests",
        sub: "concurrent",
        x: 80,
        y: 200,
        icon: Users,
        tone: "zinc",
        detail: {
          title: "Concurrent traffic",
          body: "Spin, claim and payout requests arrive in bursts — 10k+ concurrent transactions, often several hitting the same user wallet within milliseconds.",
          tags: ["1–4K DAU", "Spike traffic"],
        },
      },
      {
        id: "api",
        label: "Reward API",
        sub: ".NET service",
        x: 255,
        y: 200,
        icon: Server,
        tone: "cyan",
        detail: {
          title: "YuSpin reward microservice",
          body: "A stateful .NET service I built end-to-end. It validates the request, acquires a lock on the target resource, commits the ledger change and publishes events, in that order.",
          tags: [".NET", "Stateful", "Atomic"],
        },
      },
      {
        id: "redlock",
        label: "Redis RedLock",
        sub: "distributed lock",
        x: 455,
        y: 90,
        icon: Lock,
        tone: "emerald",
        modes: ["locked"],
        detail: {
          title: "Distributed locking with RedLock",
          body: "Before touching a wallet, the service takes a quorum-based lock with a TTL on that resource key. Only one holder can mutate the balance at a time. This eliminated double-spending across 10k+ concurrent transactions.",
          tags: ["RedLock", "TTL", "0 double-spend"],
        },
      },
      {
        id: "mongo",
        label: "MongoDB",
        sub: "atomic ledger",
        x: 680,
        y: 90,
        icon: Database,
        tone: "cyan",
        detail: {
          title: "MongoDB ledger",
          body: "Reward and balance changes are written atomically while the lock is held. Aggregation pipelines and compound indexes power the analytics endpoints, 25% faster on average.",
          tags: ["Atomic writes", "Aggregations", "−25% exec time"],
        },
      },
      {
        id: "rabbit",
        label: "RabbitMQ",
        sub: "exchange + queue",
        x: 455,
        y: 300,
        icon: Inbox,
        tone: "cyan",
        detail: {
          title: "Asynchronous messaging",
          body: "Compute-heavy and side-effect work (notifications, payouts, analytics) is decoupled from the request path onto RabbitMQ, so the API answers fast even during spikes.",
          tags: ["RabbitMQ", "Async", "Decoupled"],
        },
      },
      {
        id: "worker",
        label: "Workers",
        sub: "consumers",
        x: 660,
        y: 300,
        icon: Workflow,
        tone: "cyan",
        detail: {
          title: "Consumer workers",
          body: "Workers process queued events and ack only after success. A failed message is rejected to the dead-letter exchange, not dropped.",
          tags: ["Ack on success", "Idempotent"],
        },
      },
      {
        id: "dlx",
        label: "DLX",
        sub: "retry · backoff",
        x: 830,
        y: 300,
        icon: ShieldAlert,
        tone: "amber",
        detail: {
          title: "Dead Letter Exchange",
          body: "Failed messages wait out a backoff in the DLX and are re-queued. Combined with Redis caching on the read side, this meant zero message loss under spike traffic.",
          tags: ["DLX", "Retry backoff", "0 message loss"],
        },
      },
    ],
    edges: [
      { id: "b1", from: "clients", to: "api", tone: "cyan", dur: 0.9, packets: 4 },
      { id: "b2", from: "api", to: "redlock", tone: "emerald", modes: ["locked"], dur: 1.2, packets: 2, label: "acquire" },
      { id: "b3", from: "redlock", to: "mongo", tone: "emerald", modes: ["locked"], dur: 1.6, packets: 1, label: "one writer" },
      { id: "b4", from: "api", to: "mongo", tone: "rose", modes: ["unguarded"], dur: 1.0, packets: 4, label: "race!" },
      { id: "b5", from: "api", to: "rabbit", tone: "cyan", dur: 1.4, packets: 2, label: "publish" },
      { id: "b6", from: "rabbit", to: "worker", tone: "cyan", dur: 1.2, packets: 2 },
      { id: "b7", from: "worker", to: "dlx", tone: "amber", dur: 1.6, packets: 1, label: "nack" },
      { id: "b8", from: "dlx", to: "rabbit", tone: "amber", dur: 3.2, packets: 1, label: "retry w/ backoff", shape: "loop-below" },
    ],
  },
];

export const pipelineIcon: Record<Pipeline["id"], LucideIcon> = {
  search: Gauge,
  rewards: Lock,
};
