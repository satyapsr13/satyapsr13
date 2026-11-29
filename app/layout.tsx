import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Satya Prakash — Backend & Distributed Systems Engineer",
  description:
    "Satya Prakash (satyapsr13) builds .NET Core microservices, message-driven pipelines and high-throughput systems — 80% search latency reduction, zero-race-condition reward engines, 99.9% crash-free Flutter clients.",
  keywords: [
    "Satya Prakash",
    "satyapsr13",
    "Backend Engineer",
    "Distributed Systems",
    ".NET Core",
    "Meilisearch",
    "RabbitMQ",
    "Redis RedLock",
    "Flutter",
  ],
  authors: [{ name: "Satya Prakash" }],
  openGraph: {
    title: "Satya Prakash — Backend & Distributed Systems",
    description: "Systems telemetry, not adjectives. Interactive architecture explorer inside.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090B",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
