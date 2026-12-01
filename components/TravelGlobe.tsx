"use client";

import createGlobe, { type Arc, type Globe, type Marker } from "cobe";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Compass,
  Globe2,
  MapPin,
  MapPinPlus,
  Minus,
  Navigation,
  Plane,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  travelGlobeData,
  withBasePath,
  type TravelPin,
  type TravelPinCategory,
} from "@/src/data/data";

function latLngToCartesian(lat: number, lng: number, radius = 0.85): [number, number, number] {
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180 - Math.PI;
  const cosLat = Math.cos(latRad);
  return [
    -cosLat * Math.cos(lngRad) * radius,
    Math.sin(latRad) * radius,
    cosLat * Math.sin(lngRad) * radius,
  ];
}

function focusAnglesForLatLng(lat: number, lng: number) {
  return {
    phi: Math.PI * 1.5 - (lng * Math.PI) / 180,
    theta: (lat * Math.PI) / 180,
  };
}

function projectPoint(
  vec: [number, number, number],
  phi: number,
  theta: number,
  aspect: number,
  scale: number,
) {
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);

  const x = cosP * vec[0] + sinP * vec[2];
  const y = sinP * sinT * vec[0] + cosT * vec[1] - cosP * sinT * vec[2];
  const z = -sinP * cosT * vec[0] + sinT * vec[1] + cosP * cosT * vec[2];

  const screenX = ((x / aspect) * scale + 1) / 2;
  const screenY = (-y * scale + 1) / 2;

  return { x: screenX, y: screenY, z, visible: z >= 0.03 };
}

function screenToLatLng(
  normX: number,
  normY: number,
  phi: number,
  theta: number,
  aspect: number,
  scale: number,
): { lat: number; lng: number } | null {
  const bx = ((normX * 2 - 1) * aspect) / scale;
  const by = -(normY * 2 - 1) / scale;
  const r2 = bx * bx + by * by;
  if (r2 > 0.64) return null;
  const bz = Math.sqrt(0.64 - r2);

  const hx = bx / 0.8;
  const hy = by / 0.8;
  const hz = bz / 0.8;

  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);

  const v0 = cosP * hx + sinP * sinT * hy - sinP * cosT * hz;
  const v1 = cosT * hy + sinT * hz;
  const v2 = sinP * hx - cosP * sinT * hy + cosP * cosT * hz;

  const lat = (Math.asin(Math.max(-1, Math.min(1, v1))) * 180) / Math.PI;
  const a = Math.atan2(v2, -v0);
  let lng = ((a + Math.PI) * 180) / Math.PI;
  while (lng > 180) lng -= 360;
  while (lng < -180) lng += 360;

  return {
    lat: Number(lat.toFixed(4)),
    lng: Number(lng.toFixed(4)),
  };
}

type CommunityTravelPin = TravelPin & { isCommunityPin?: boolean };

const WAYPOINTS_STORAGE_KEY = "satyapsr13_suggested_waypoints_v1";

const QUICK_TRAIL_PRESETS = [
  { name: "Spiti Valley", region: "Himachal Pradesh", lat: 32.2461, lng: 78.0349, note: "High-altitude cold desert loop" },
  { name: "Triund Top", region: "Dharamshala, HP", lat: 32.2485, lng: 76.3547, note: "Dhauladhar ridge sunset camp" },
  { name: "Kalsubai Peak", region: "Sahyadri, MH", lat: 19.6012, lng: 73.7091, note: "Highest summit in Maharashtra" },
  { name: "Ziro Valley", region: "Arunachal Pradesh", lat: 27.5449, lng: 93.8196, note: "Pine valleys & eastern hills" },
];

const CATEGORY_DOT: Record<TravelPinCategory, string> = {
  "Mountains & Treks": "bg-amber-400",
  "Heritage & Cities": "bg-signal",
  "Home Base & Local": "bg-uptime",
};

function ThumbnailWithFallback({ pin }: { pin: TravelPin }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [pin.thumbnailSrc]);

  if (failed || !pin.thumbnailSrc) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-obsidian font-mono text-[11px] text-zinc-500">
        {pin.name}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={pin.thumbnailSrc}
      alt={`${pin.name} expedition highlight — satyapsr13`}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  );
}

export default function TravelGlobe({
  onOpenTripModal,
}: {
  onOpenTripModal: (preselectedDestination?: string) => void;
}) {
  const { visitedLocations, homeBaseId, initialFocus } = travelGlobeData;

  const [suggestedPins, setSuggestedPins] = useState<CommunityTravelPin[]>([]);
  const allLocations: CommunityTravelPin[] = useMemo(
    () => [...visitedLocations, ...suggestedPins],
    [visitedLocations, suggestedPins],
  );

  const [selectedId, setSelectedId] = useState<string>(visitedLocations[0]?.id ?? homeBaseId);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [webglUnsupported, setWebglUnsupported] = useState(false);
  const [dropPinMode, setDropPinMode] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftRegion, setDraftRegion] = useState("");
  const [draftNote, setDraftNote] = useState("");
  const [draftLat, setDraftLat] = useState("32.2461");
  const [draftLng, setDraftLng] = useState("78.0349");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(WAYPOINTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CommunityTravelPin[];
        if (Array.isArray(parsed)) {
          setSuggestedPins(parsed.map((p) => ({ ...p, isCommunityPin: true })));
        }
      }
    } catch {
      // Ignore invalid storage
    }

    fetch(withBasePath("/api/waypoints"))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { suggestedWaypoints?: CommunityTravelPin[] } | null) => {
        if (data?.suggestedWaypoints?.length) {
          setSuggestedPins((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            const merged = [...prev];
            for (const wp of data.suggestedWaypoints ?? []) {
              if (!ids.has(wp.id)) merged.push({ ...wp, isCommunityPin: true });
            }
            return merged;
          });
        }
      })
      .catch(() => null);
  }, []);

  const persistSuggestedPins = (next: CommunityTravelPin[]) => {
    setSuggestedPins(next);
    try {
      window.localStorage.setItem(WAYPOINTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const initialAngles = useMemo(
    () => focusAnglesForLatLng(initialFocus.lat, initialFocus.lng),
    [initialFocus.lat, initialFocus.lng],
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pinElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const dragMovedRef = useRef(false);

  // Mutable animation state for 60fps WebGL + overlay sync without React re-renders
  const stateRef = useRef({
    phi: initialAngles.phi,
    theta: initialAngles.theta,
    targetPhi: initialAngles.phi,
    targetTheta: initialAngles.theta,
    scale: 1.42,
    targetScale: 1.42,
    dragging: false,
    lastX: 0,
    lastY: 0,
    width: 520,
    height: 520,
    autoOrbit: false,
  });

  useEffect(() => {
    stateRef.current.autoOrbit = autoOrbit;
  }, [autoOrbit]);

  const homeBase = useMemo(
    () => allLocations.find((p) => p.id === homeBaseId) ?? allLocations[0],
    [allLocations, homeBaseId],
  );

  const selectedPin = useMemo(
    () => allLocations.find((p) => p.id === selectedId) ?? allLocations[0],
    [allLocations, selectedId],
  );

  const cobeMarkers: Marker[] = useMemo(
    () =>
      allLocations.map((p) => ({
        id: p.id,
        location: [p.lat, p.lng],
        size: p.id === homeBaseId ? 0.065 : p.id === selectedId ? 0.055 : 0.04,
        color: p.isCommunityPin
          ? [0.06, 0.85, 0.7]
          : p.id === homeBaseId
            ? [0.06, 0.72, 0.5]
            : p.id === selectedId
              ? [0.96, 0.62, 0.04]
              : [0.02, 0.71, 0.83],
      })),
    [allLocations, homeBaseId, selectedId],
  );

  const cobeArcs: Arc[] = useMemo(() => {
    if (!homeBase) return [];
    return allLocations
      .filter((p) => p.id !== homeBase.id)
      .map((p) => ({
        id: `arc-${p.id}`,
        from: [homeBase.lat, homeBase.lng],
        to: [p.lat, p.lng],
        color: p.isCommunityPin
          ? [0.06, 0.85, 0.7]
          : p.category === "Mountains & Treks"
            ? [0.96, 0.62, 0.04]
            : [0.02, 0.71, 0.83],
      }));
  }, [allLocations, homeBase]);

  const markersRef = useRef(cobeMarkers);
  markersRef.current = cobeMarkers;
  const arcsRef = useRef(cobeArcs);
  arcsRef.current = cobeArcs;
  const allLocationsRef = useRef(allLocations);
  allLocationsRef.current = allLocations;

  const focusOnLatLng = (lat: number, lng: number, zoomScale?: number) => {
    const next = focusAnglesForLatLng(lat, lng);
    const s = stateRef.current;
    // Take shortest angular path around phi so rotation never spins wildly
    const twoPi = Math.PI * 2;
    const diff = (((next.phi - s.phi) % twoPi) + Math.PI * 3) % twoPi - Math.PI;
    s.targetPhi = s.phi + diff;
    s.targetTheta = Math.max(-1.2, Math.min(1.2, next.theta));
    if (zoomScale !== undefined) {
      s.targetScale = zoomScale;
    }
    setAutoOrbit(false);
  };

  const handleSelectPin = (pin: TravelPin) => {
    setSelectedId(pin.id);
    focusOnLatLng(pin.lat, pin.lng, Math.max(stateRef.current.targetScale, 1.55));
  };

  const resetToIndia = () => {
    const base = focusAnglesForLatLng(initialFocus.lat, initialFocus.lng);
    const s = stateRef.current;
    const twoPi = Math.PI * 2;
    const diff = (((base.phi - s.phi) % twoPi) + Math.PI * 3) % twoPi - Math.PI;
    s.targetPhi = s.phi + diff;
    s.targetTheta = base.theta;
    s.targetScale = 1.42;
    setAutoOrbit(false);
  };

  const adjustZoom = (delta: number) => {
    const s = stateRef.current;
    s.targetScale = Math.max(0.95, Math.min(2.4, s.targetScale + delta));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // Check WebGL availability cleanly before initializing cobe
    const probe = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!probe) {
      setWebglUnsupported(true);
      return;
    }

    let globe: Globe | null = null;
    let rafId = 0;

    const measure = () => {
      const rect = container.getBoundingClientRect();
      stateRef.current.width = Math.max(280, Math.round(rect.width));
      stateRef.current.height = Math.max(280, Math.round(rect.height));
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(container);

    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        width: stateRef.current.width,
        height: stateRef.current.height,
        phi: stateRef.current.phi,
        theta: stateRef.current.theta,
        dark: 1,
        diffuse: 1.4,
        mapSamples: 16000,
        mapBrightness: 4.5,
        mapBaseBrightness: 0.04,
        baseColor: [0.09, 0.1, 0.13],
        markerColor: [0.96, 0.62, 0.04],
        glowColor: [0.04, 0.35, 0.42],
        arcColor: [0.02, 0.71, 0.83],
        arcWidth: 0.42,
        arcHeight: 0.16,
        markerElevation: 0.045,
        scale: stateRef.current.scale,
        markers: markersRef.current,
        arcs: arcsRef.current,
      });
    } catch {
      setWebglUnsupported(true);
      ro.disconnect();
      return;
    }

    const tick = () => {
      const s = stateRef.current;
      if (s.autoOrbit && !s.dragging) {
        s.targetPhi += 0.0022;
      }

      s.phi += (s.targetPhi - s.phi) * 0.09;
      s.theta += (s.targetTheta - s.theta) * 0.09;
      s.scale += (s.targetScale - s.scale) * 0.1;

      globe?.update({
        phi: s.phi,
        theta: s.theta,
        scale: s.scale,
        width: s.width,
        height: s.height,
        markers: markersRef.current,
        arcs: arcsRef.current,
      });

      const aspect = s.width / s.height;
      for (const pin of allLocationsRef.current) {
        const el = pinElsRef.current[pin.id];
        if (!el) continue;
        const vec = latLngToCartesian(pin.lat, pin.lng, 0.845);
        const proj = projectPoint(vec, s.phi, s.theta, aspect, s.scale);
        if (!proj.visible) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
        } else {
          const edgeFade = Math.min(1, Math.max(0.25, proj.z * 2.4));
          el.style.opacity = edgeFade.toFixed(2);
          el.style.pointerEvents = "auto";
          el.style.left = `${(proj.x * 100).toFixed(3)}%`;
          el.style.top = `${(proj.y * 100).toFixed(3)}%`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      globe?.destroy();
    };
  }, []);

  const handleGlobeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dropPinMode || dragMovedRef.current) return;
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    const s = stateRef.current;
    const coords = screenToLatLng(normX, normY, s.phi, s.theta, s.width / s.height, s.scale);
    if (!coords) return;
    setDraftLat(String(coords.lat));
    setDraftLng(String(coords.lng));
  };

  const handleSubmitSuggestedPin = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = Number(draftLat);
    const lng = Number(draftLng);
    if (!draftName.trim() || !Number.isFinite(lat) || !Number.isFinite(lng)) return;

    const newPin: CommunityTravelPin = {
      id: `suggested-${Date.now()}`,
      name: draftName.trim(),
      region: draftRegion.trim() || "Suggested Route",
      lat: Math.max(-85, Math.min(85, lat)),
      lng: Math.max(-180, Math.min(180, lng)),
      storyCount: "Suggested Pin",
      date: "Next Up",
      category: "Mountains & Treks",
      highlight:
        draftNote.trim() || "Community-suggested trail / route pitched via the Expedition Globe.",
      thumbnailSrc: withBasePath("/media/himachal-pass.svg"),
      instagramUrl: "https://www.instagram.com/satyapsr13/",
      isCommunityPin: true,
    };

    const next = [...suggestedPins, newPin];
    persistSuggestedPins(next);
    setSelectedId(newPin.id);
    focusOnLatLng(newPin.lat, newPin.lng, Math.max(stateRef.current.targetScale, 1.55));
    setDraftName("");
    setDraftRegion("");
    setDraftNote("");
    setDropPinMode(false);

    fetch(withBasePath("/api/waypoints"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPin),
    }).catch(() => null);
  };

  const handleRemoveSuggestedPin = (pinId: string) => {
    const next = suggestedPins.filter((p) => p.id !== pinId);
    persistSuggestedPins(next);
    if (selectedId === pinId) {
      setSelectedId(visitedLocations[0]?.id ?? homeBaseId);
    }
  };

  return (
    <div className="mb-14 rounded-2xl border border-white/[0.08] bg-panel/90 p-5 sm:p-6">
      {/* Header row */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/[0.06] pb-5 md:flex-row md:items-center">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-signal">
            {travelGlobeData.badge} · {allLocations.length} WAYPOINTS
          </p>
          <h3 className="mt-1.5 text-xl font-semibold text-white sm:text-2xl">
            {travelGlobeData.title}
          </h3>
          <p className="mt-1 text-sm text-zinc-400">{travelGlobeData.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            aria-pressed={dropPinMode}
            onClick={() => setDropPinMode((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 font-mono text-xs font-semibold transition ${
              dropPinMode
                ? "border-signal/60 bg-signal/15 text-signal"
                : "border-white/15 bg-obsidian text-zinc-200 hover:border-signal/40 hover:text-signal"
            }`}
          >
            <MapPinPlus className="h-3.5 w-3.5" />
            <span>{dropPinMode ? "Cancel Pin Drop" : "Pitch a Route / Drop Pin"}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenTripModal()}
            className="group inline-flex shrink-0 items-center gap-2 rounded-xl border border-amber-400/40 bg-gradient-to-r from-amber-500/20 via-amber-500/15 to-signal/15 px-4 py-2.5 font-mono text-xs font-semibold text-amber-200 shadow-[0_0_28px_-6px_rgba(245,158,11,0.45)] transition hover:border-amber-300/70 hover:text-white"
          >
            <Plane className="h-3.5 w-3.5 text-amber-300 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            <span>Let&apos;s Plan Together for Next Trip ↗</span>
          </button>
        </div>
      </div>

      {/* Collapsible Trail Pin-Drop Builder */}
      <AnimatePresence initial={false}>
        {dropPinMode && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSubmitSuggestedPin}
            className="mb-6 overflow-hidden rounded-2xl border border-signal/35 bg-obsidian/90 p-4 sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-signal">
                  SUGGEST_NEXT_WAYPOINT // CLICK GLOBE OR PICK A TRAIL
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Click anywhere on the 3D globe below to grab coordinates, or select a preset trail.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDropPinMode(false)}
                aria-label="Close pin drop form"
                className="rounded-lg border border-white/10 p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-3 flex flex-wrap gap-1.5">
              {QUICK_TRAIL_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setDraftName(preset.name);
                    setDraftRegion(preset.region);
                    setDraftNote(preset.note);
                    setDraftLat(String(preset.lat));
                    setDraftLng(String(preset.lng));
                    focusOnLatLng(preset.lat, preset.lng, 1.55);
                  }}
                  className="rounded-lg border border-white/10 bg-panel px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition hover:border-signal/50 hover:text-signal"
                >
                  + {preset.name}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input
                type="text"
                required
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Trail / Pass name *"
                aria-label="Trail or pass name"
                className="rounded-xl border border-white/10 bg-panel px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-signal/60 focus:outline-none"
              />
              <input
                type="text"
                value={draftRegion}
                onChange={(e) => setDraftRegion(e.target.value)}
                placeholder="Region / State"
                aria-label="Region or state"
                className="rounded-xl border border-white/10 bg-panel px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-signal/60 focus:outline-none"
              />
              <input
                type="text"
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder="Short route note"
                aria-label="Short route note"
                className="rounded-xl border border-white/10 bg-panel px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-signal/60 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="any"
                  required
                  value={draftLat}
                  onChange={(e) => setDraftLat(e.target.value)}
                  placeholder="Lat"
                  aria-label="Latitude"
                  className="rounded-xl border border-white/10 bg-panel px-2.5 py-2 font-mono text-xs text-white focus:border-signal/60 focus:outline-none"
                />
                <input
                  type="number"
                  step="any"
                  required
                  value={draftLng}
                  onChange={(e) => setDraftLng(e.target.value)}
                  placeholder="Lng"
                  aria-label="Longitude"
                  className="rounded-xl border border-white/10 bg-panel px-2.5 py-2 font-mono text-xs text-white focus:border-signal/60 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-signal px-4 py-2 text-xs font-semibold text-obsidian transition hover:shadow-glow"
              >
                <MapPinPlus className="h-3.5 w-3.5" />
                Save Waypoint Pin
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Main split: 3D Globe + Waypoint Flight Log */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Interactive 3D Globe Canvas */}
        <div className="relative lg:col-span-7">
          <div
            ref={containerRef}
            onClick={handleGlobeClick}
            onPointerDown={(e) => {
              stateRef.current.dragging = true;
              dragMovedRef.current = false;
              stateRef.current.lastX = e.clientX;
              stateRef.current.lastY = e.clientY;
              setAutoOrbit(false);
            }}
            onPointerMove={(e) => {
              const s = stateRef.current;
              if (!s.dragging) return;
              const dx = e.clientX - s.lastX;
              const dy = e.clientY - s.lastY;
              if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
                dragMovedRef.current = true;
              }
              s.lastX = e.clientX;
              s.lastY = e.clientY;
              const sensitivity = 0.006 / Math.max(0.8, s.scale * 0.75);
              s.targetPhi += dx * sensitivity;
              s.targetTheta = Math.max(-1.2, Math.min(1.2, s.targetTheta + dy * sensitivity));
            }}
            onPointerUp={() => {
              stateRef.current.dragging = false;
            }}
            onPointerLeave={() => {
              stateRef.current.dragging = false;
            }}
            className={`relative aspect-square w-full max-h-[500px] overflow-hidden rounded-2xl border bg-obsidian ${
              dropPinMode
                ? "cursor-crosshair border-signal/50"
                : "cursor-grab border-white/[0.08] active:cursor-grabbing"
            }`}
            style={{ touchAction: "pan-y" }}
          >
            <div className="grid-lines pointer-events-none absolute inset-0 opacity-35" />

            {webglUnsupported ? (
              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                <Globe2 className="h-10 w-10 text-signal/70" />
                <p className="mt-3 font-mono text-xs text-zinc-300">
                  3D WebGL canvas unavailable on this device
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Select any destination from the Flight Log to inspect routes &amp; highlights.
                </p>
              </div>
            ) : (
              <>
                <canvas ref={canvasRef} className="block h-full w-full" />

                {/* Synchronized interactive beacon pins */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  {allLocations.map((pin) => {
                    const isSelected = pin.id === selectedId;
                    const isHome = pin.id === homeBaseId;
                    const isHovered = pin.id === hoveredId;

                    return (
                      <button
                        key={pin.id}
                        ref={(el) => {
                          pinElsRef.current[pin.id] = el;
                        }}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectPin(pin);
                        }}
                        onMouseEnter={() => setHoveredId(pin.id)}
                        onMouseLeave={() => setHoveredId((prev) => (prev === pin.id ? null : prev))}
                        aria-label={`Focus globe on ${pin.name}`}
                        style={{ transform: "translate(-50%, -50%)" }}
                        className="group absolute z-10 flex items-center justify-center p-2 focus:outline-none"
                      >
                        <span
                          className={`relative flex items-center justify-center rounded-full transition-transform ${
                            isSelected ? "scale-125" : "group-hover:scale-125"
                          }`}
                        >
                          {(isSelected || isHome || pin.isCommunityPin) && (
                            <span
                              className={`absolute h-5 w-5 animate-ping rounded-full opacity-50 ${
                                isHome
                                  ? "bg-uptime"
                                  : pin.isCommunityPin
                                    ? "bg-signal"
                                    : "bg-amber-400"
                              }`}
                            />
                          )}
                          <span
                            className={`relative h-2.5 w-2.5 rounded-full border border-obsidian ${
                              isHome
                                ? "bg-uptime shadow-[0_0_10px_#10B981]"
                                : pin.isCommunityPin
                                  ? "bg-teal-300 shadow-[0_0_12px_#5EEAD4]"
                                  : isSelected
                                    ? "bg-amber-400 shadow-[0_0_12px_#F59E0B]"
                                    : "bg-signal shadow-[0_0_8px_#06B6D4]"
                            }`}
                          />
                        </span>

                        {(isHovered || isSelected) && (
                          <span className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/15 bg-obsidian/90 px-2 py-0.5 font-mono text-[10px] text-white shadow-lg backdrop-blur-md">
                            {pin.name}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* Top-left coordinate HUD */}
            <div className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-2 rounded-lg border border-white/10 bg-obsidian/85 px-2.5 py-1.5 font-mono text-[10px] text-zinc-300 backdrop-blur-md">
              <Navigation className="h-3 w-3 text-signal" />
              <span>
                {dropPinMode
                  ? `Click globe (${draftLat}°N, ${draftLng}°E)`
                  : `${selectedPin.lat.toFixed(2)}°N, ${selectedPin.lng.toFixed(2)}°E`}
              </span>
            </div>

            {/* Bottom-right globe controls (zoom without hijacking page scroll) */}
            {!webglUnsupported && (
              <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoOrbit((v) => !v)}
                  aria-pressed={autoOrbit}
                  title="Toggle auto-orbit"
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] backdrop-blur-md transition ${
                    autoOrbit
                      ? "border-signal/50 bg-signal/15 text-signal"
                      : "border-white/10 bg-obsidian/80 text-zinc-400 hover:text-white"
                  }`}
                >
                  <Compass className="h-3 w-3" />
                  orbit
                </button>
                <button
                  type="button"
                  onClick={() => adjustZoom(0.25)}
                  aria-label="Zoom in globe"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-obsidian/80 text-zinc-300 backdrop-blur-md transition hover:border-signal/50 hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => adjustZoom(-0.25)}
                  aria-label="Zoom out globe"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-obsidian/80 text-zinc-300 backdrop-blur-md transition hover:border-signal/50 hover:text-white"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={resetToIndia}
                  aria-label="Center globe on India"
                  title="Center on India"
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/10 bg-obsidian/80 px-2 font-mono text-[10px] text-zinc-300 backdrop-blur-md transition hover:border-amber-400/50 hover:text-amber-300"
                >
                  <RotateCcw className="h-3 w-3" />
                  IN
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Selected Pin Telemetry Card + Flight Log / Waypoints */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Selected destination telemetry card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedPin.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden rounded-2xl border border-white/[0.1] bg-obsidian/90"
            >
              <div className="relative h-36 w-full overflow-hidden border-b border-white/[0.06]">
                <ThumbnailWithFallback pin={selectedPin} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-transparent" />
                <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                  <span className="chip border-amber-500/35 bg-obsidian/80 text-amber-300 backdrop-blur-md">
                    {selectedPin.storyCount}
                  </span>
                  <span className="chip bg-obsidian/80 text-zinc-300 backdrop-blur-md">
                    {selectedPin.date}
                  </span>
                </div>
                <div className="absolute inset-x-3 bottom-2.5 flex items-center gap-1.5 font-mono text-[11px] text-zinc-300">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span className="truncate">{selectedPin.region}</span>
                </div>
              </div>

              <div className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="text-base font-semibold text-white">{selectedPin.name}</h4>
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                      {selectedPin.isCommunityPin ? "Community Pitch" : selectedPin.category}
                    </span>
                    {selectedPin.isCommunityPin && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSuggestedPin(selectedPin.id)}
                        aria-label={`Remove suggested waypoint ${selectedPin.name}`}
                        className="inline-flex items-center gap-1 rounded border border-rose-500/35 bg-rose-500/10 px-1.5 py-0.5 font-mono text-[10px] text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                  {selectedPin.highlight}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                  <a
                    href={selectedPin.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-1 font-mono text-xs text-amber-300 transition hover:text-amber-200"
                  >
                    View Story on Instagram
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onOpenTripModal(`${selectedPin.name} (${selectedPin.region})`)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-signal/35 bg-signal/10 px-2.5 py-1 font-mono text-[11px] text-signal transition hover:border-signal/60"
                  >
                    <Send className="h-3 w-3" />
                    Ping Me About This Route
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Scrollable Flight Log / Waypoints */}
          <div className="flex flex-1 flex-col rounded-2xl border border-white/[0.08] bg-obsidian/70 p-3.5">
            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                Flight Log / Waypoints
              </span>
              <span className="font-mono text-[10px] text-zinc-500">
                {allLocations.length} stops
              </span>
            </div>

            <div className="thin-scroll max-h-[210px] space-y-1.5 overflow-y-auto pr-1">
              {allLocations.map((pin) => {
                const active = pin.id === selectedId;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => handleSelectPin(pin)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? "border-amber-500/45 bg-amber-500/10 text-white"
                        : "border-white/[0.06] bg-panel/70 text-zinc-300 hover:border-white/15 hover:text-white"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          pin.isCommunityPin ? "bg-teal-300" : CATEGORY_DOT[pin.category]
                        }`}
                      />
                      <span className="truncate text-xs font-medium">{pin.name}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                      {pin.storyCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
