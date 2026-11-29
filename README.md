# satyapsr13 — portfolio

"Systems Telemetry & Dark Architecture" portfolio for **Satya Prakash**, Backend & Distributed Systems Engineer.

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Lucide · JetBrains Mono + Plus Jakarta Sans (via `next/font`).

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Deploy: push to GitHub → import on Vercel (zero config).

## Structure

```
app/
  layout.tsx              fonts, metadata
  page.tsx                section order
  globals.css             grid, spotlight mask, card/chip primitives
components/
  PacketMesh.tsx          hero canvas: packets route along the 48px grid, light up
                          service nodes, accelerate + glow near the cursor
  Hero.tsx                staggered word reveal, telemetry badge, count-up metrics
  ArchitectureExplorer.tsx  tabbed pipelines (layoutId), clickable SVG node graph
                          with moving packets, before/after mode toggle,
                          latency race (A) and RedLock queue simulator (B)
  Experience.tsx  Projects.tsx  Stack.tsx  Contact.tsx  Nav.tsx
  ui.tsx                  SpotlightCard, CountUp, SectionHeading, brand icons
lib/
  data.ts                 ALL copy & metrics — edit here
  architectures.ts        node/edge graph for both pipelines (coords in a 900×400 viewBox)
public/
  Satya_Prakash_Resume.pdf
```

## Things to check before publishing

- `lib/data.ts → profile.links`: LinkedIn / LeetCode URLs are assumed to use the `satyapsr13` handle; the Rishteyy link is a Play Store search placeholder. Swap in the real URLs.
- The phone number from the résumé is intentionally not on the site (it is still inside the PDF in `public/`).
- The latency race and lock simulator are labelled as illustrative/representative; real figures (8–10s → 1–2s, 10k+ txns, 0 double-spend) come from the résumé.

## Accessibility & performance

- `prefers-reduced-motion`: canvas draws a still frame, SVG packets are hidden, CSS animations are disabled.
- Canvas pauses when offscreen (IntersectionObserver) and caps DPR at 2.
- No animation libraries beyond Framer Motion; diagram packets use native SVG `animateMotion`.
