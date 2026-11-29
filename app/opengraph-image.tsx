import { ImageResponse } from "next/og";
import { seoConfig } from "@/src/data/data";

export const dynamic = "force-static";
export const alt = `${seoConfig.fullName} (@${seoConfig.handle}) — ${seoConfig.jobTitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090B",
          backgroundImage:
            "radial-gradient(circle at 80% 18%, rgba(6,182,212,0.18), transparent 45%), radial-gradient(circle at 18% 85%, rgba(16,185,129,0.14), transparent 45%)",
          padding: "56px 64px",
          color: "#FAFAFA",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.12)",
              backgroundColor: "rgba(17,17,20,0.9)",
              fontSize: "18px",
              fontFamily: "ui-monospace, monospace",
              color: "#10B981",
            }}
          >
            <span
              style={{
                display: "flex",
                width: "10px",
                height: "10px",
                borderRadius: "9999px",
                backgroundColor: "#10B981",
              }}
            />
            <span>SYSTEM TELEMETRY // @{seoConfig.handle}</span>
          </div>

          <div
            style={{
              fontSize: "20px",
              fontFamily: "ui-monospace, monospace",
              color: "#06B6D4",
            }}
          >
            satyapsr13.github.io
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              display: "flex",
              alignItems: "baseline",
              gap: "18px",
            }}
          >
            <span>{seoConfig.fullName}</span>
            <span style={{ color: "#06B6D4", fontSize: "42px", fontFamily: "ui-monospace, monospace" }}>
              (@{seoConfig.handle})
            </span>
          </div>

          <div
            style={{
              fontSize: "30px",
              color: "#A1A1AA",
              lineHeight: 1.35,
            }}
          >
            {seoConfig.jobTitle}
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          {seoConfig.ogBadges.map((badge, idx) => (
            <div
              key={badge}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "14px 22px",
                borderRadius: "14px",
                border: idx === 1 ? "1px solid rgba(245,158,11,0.35)" : "1px solid rgba(16,185,129,0.35)",
                backgroundColor: "#111114",
                fontSize: "22px",
                fontFamily: "ui-monospace, monospace",
                color: idx === 1 ? "#FCD34D" : "#34D399",
              }}
            >
              <span>{badge}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
