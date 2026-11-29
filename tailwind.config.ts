import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#09090B",
        panel: "#111114",
        panel2: "#16161A",
        signal: "#06B6D4", // electric cyan — data flow
        uptime: "#10B981", // emerald — performance / health
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(6,182,212,0.25), 0 0 32px -4px rgba(6,182,212,0.35)",
        "glow-emerald": "0 0 0 1px rgba(16,185,129,0.25), 0 0 32px -4px rgba(16,185,129,0.35)",
      },
      keyframes: {
        dash: { to: { strokeDashoffset: "-24" } },
        blink: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0" } },
      },
      animation: {
        dash: "dash 0.9s linear infinite",
        "dash-slow": "dash 2.4s linear infinite",
        blink: "blink 1.1s step-end infinite",
      },
    },
  },
  plugins: [],
};

export default config;
