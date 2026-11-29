"use client";

import { useEffect, useRef } from "react";

/**
 * Packet-routing mesh.
 * Packets travel along a 48px grid (aligned with the CSS grid behind it),
 * turn at intersections, light up "service nodes" they pass through and
 * accelerate + glow near the cursor. Pauses when offscreen; static under
 * prefers-reduced-motion.
 */

const GRID = 48;
const CURSOR_RADIUS = 170;
const CYAN = "6,182,212";
const EMERALD = "16,185,129";

type Packet = {
  cx: number; // grid column of last intersection
  cy: number; // grid row of last intersection
  dx: number;
  dy: number;
  t: number; // 0..1 progress along current segment
  speed: number; // segments per frame
  rgb: string;
  trail: { x: number; y: number }[];
  hops: number;
};

type ServiceNode = { cx: number; cy: number; pulse: number; rgb: string };

export default function PacketMesh({ density = 1 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let running = true;
    const mouse = { x: -9999, y: -9999, active: false };
    let packets: Packet[] = [];
    let nodes: ServiceNode[] = [];
    const nodeIndex = new Map<string, ServiceNode>();

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const key = (x: number, y: number) => `${x}:${y}`;

    const randomDir = () => {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      return dirs[Math.floor(Math.random() * 4)];
    };

    const spawn = (): Packet => {
      const [dx, dy] = randomDir();
      return {
        cx: Math.floor(rand(0, cols + 1)),
        cy: Math.floor(rand(0, rows + 1)),
        dx,
        dy,
        t: Math.random(),
        speed: rand(0.012, 0.03),
        rgb: Math.random() < 0.78 ? CYAN : EMERALD,
        trail: [],
        hops: Math.floor(rand(10, 40)),
      };
    };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / GRID);
      rows = Math.ceil(height / GRID);

      // Service nodes at ~4% of intersections
      nodes = [];
      nodeIndex.clear();
      const nodeCount = Math.round(cols * rows * 0.04);
      for (let i = 0; i < nodeCount; i++) {
        const n: ServiceNode = {
          cx: Math.floor(rand(1, cols)),
          cy: Math.floor(rand(1, rows)),
          pulse: 0,
          rgb: Math.random() < 0.7 ? CYAN : EMERALD,
        };
        if (!nodeIndex.has(key(n.cx, n.cy))) {
          nodes.push(n);
          nodeIndex.set(key(n.cx, n.cy), n);
        }
      }

      const area = (width * height) / (GRID * GRID);
      const target = Math.max(14, Math.min(70, Math.round(area * 0.06 * density)));
      packets = Array.from({ length: target }, spawn);
    };

    const position = (p: Packet) => ({
      x: (p.cx + p.dx * p.t) * GRID,
      y: (p.cy + p.dy * p.t) * GRID,
    });

    const step = (p: Packet, boost: number) => {
      p.t += p.speed * boost;
      while (p.t >= 1) {
        p.t -= 1;
        p.cx += p.dx;
        p.cy += p.dy;
        p.hops -= 1;

        const node = nodeIndex.get(key(p.cx, p.cy));
        if (node) node.pulse = 1;

        // Routing decision at the intersection: mostly straight, sometimes turn.
        if (Math.random() < 0.28) {
          const turnLeft = Math.random() < 0.5;
          const ndx = turnLeft ? -p.dy : p.dy;
          const ndy = turnLeft ? p.dx : -p.dx;
          p.dx = ndx;
          p.dy = ndy;
        }
        const out = p.cx < -1 || p.cy < -1 || p.cx > cols + 1 || p.cy > rows + 1;
        if (out || p.hops <= 0) Object.assign(p, spawn(), { t: 0, trail: [] });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Cursor proximity: light up nearby intersections
      if (mouse.active) {
        const c0 = Math.max(0, Math.floor((mouse.x - CURSOR_RADIUS) / GRID));
        const c1 = Math.min(cols, Math.ceil((mouse.x + CURSOR_RADIUS) / GRID));
        const r0 = Math.max(0, Math.floor((mouse.y - CURSOR_RADIUS) / GRID));
        const r1 = Math.min(rows, Math.ceil((mouse.y + CURSOR_RADIUS) / GRID));
        for (let c = c0; c <= c1; c++) {
          for (let r = r0; r <= r1; r++) {
            const x = c * GRID;
            const y = r * GRID;
            const d = Math.hypot(x - mouse.x, y - mouse.y);
            if (d > CURSOR_RADIUS) continue;
            const a = (1 - d / CURSOR_RADIUS) * 0.55;
            ctx.fillStyle = `rgba(${CYAN},${a})`;
            ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
          }
        }
      }

      // Service nodes
      for (const n of nodes) {
        const x = n.cx * GRID;
        const y = n.cy * GRID;
        n.pulse *= 0.955;
        const base = 0.16 + n.pulse * 0.7;
        ctx.strokeStyle = `rgba(${n.rgb},${base})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(x - 4, y - 4, 8, 8);
        if (n.pulse > 0.05) {
          ctx.beginPath();
          ctx.arc(x, y, 6 + (1 - n.pulse) * 18, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${n.rgb},${n.pulse * 0.35})`;
          ctx.stroke();
        }
      }

      // Packets + trails
      for (const p of packets) {
        const { x, y } = position(p);
        const d = mouse.active ? Math.hypot(x - mouse.x, y - mouse.y) : Infinity;
        const near = d < CURSOR_RADIUS ? 1 - d / CURSOR_RADIUS : 0;

        if (!reduceMotion) step(p, 1 + near * 2.2);

        p.trail.push({ x, y });
        if (p.trail.length > 18) p.trail.shift();

        for (let i = 1; i < p.trail.length; i++) {
          const a = p.trail[i - 1];
          const b = p.trail[i];
          if (Math.abs(a.x - b.x) > GRID || Math.abs(a.y - b.y) > GRID) continue;
          ctx.strokeStyle = `rgba(${p.rgb},${(i / p.trail.length) * (0.35 + near * 0.5)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        const size = 1.6 + near * 1.6;
        ctx.shadowColor = `rgba(${p.rgb},0.9)`;
        ctx.shadowBlur = 6 + near * 14;
        ctx.fillStyle = `rgba(${p.rgb},${0.75 + near * 0.25})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    };

    const loop = () => {
      if (running) draw();
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = mouse.x >= 0 && mouse.y >= 0 && mouse.x <= rect.width && mouse.y <= rect.height;
    };
    const onLeave = () => {
      mouse.active = false;
    };

    build();
    if (reduceMotion) {
      // warm up trails then draw a single still frame
      for (let i = 0; i < 18; i++) draw();
    } else {
      raf = requestAnimationFrame(loop);
    }

    const ro = new ResizeObserver(() => {
      build();
      if (reduceMotion) for (let i = 0; i < 18; i++) draw();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
    });
    io.observe(canvas);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [density]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
