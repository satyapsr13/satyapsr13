import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import JsonLd from "@/components/JsonLd";
import { seoConfig } from "@/src/data/data";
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
  metadataBase: new URL(new URL(seoConfig.siteUrl).origin),
  alternates: {
    canonical: seoConfig.siteUrl,
  },
  title: {
    default: `${seoConfig.fullName} (${seoConfig.handle}) — Backend & Distributed Systems Engineer`,
    template: `%s | ${seoConfig.fullName} (${seoConfig.handle})`,
  },
  description: seoConfig.description,
  keywords: [...seoConfig.keywords],
  authors: [{ name: seoConfig.fullName, url: seoConfig.siteUrl }],
  creator: seoConfig.fullName,
  openGraph: {
    title: `${seoConfig.fullName} (@${seoConfig.handle}) — Backend & Distributed Systems`,
    description: seoConfig.description,
    url: seoConfig.siteUrl,
    siteName: `${seoConfig.fullName} (${seoConfig.handle})`,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${seoConfig.fullName} (@${seoConfig.handle}) — Backend & Distributed Systems`,
    description: seoConfig.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  verification: {
    google: seoConfig.googleSiteVerification,
  },
};

export const viewport: Viewport = {
  themeColor: "#09090B",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <JsonLd />
        {children}
      </body>
    </html>
  );
}
