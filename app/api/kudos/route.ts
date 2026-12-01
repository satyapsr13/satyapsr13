import { NextResponse } from "next/server";

export const dynamic = "force-static";

const SEED_KUDOS_COUNT = 148;

/**
 * Live Kudos / "Fuel a Dawn Ride" API stub.
 *
 * Production persistence (when removing `output: "export"` / `force-static`):
 * - Upstash Redis: `await redis.incr("portfolio:kudos")` with IP rate-limit key
 * - Vercel Postgres / Supabase: `UPDATE metrics SET kudos = kudos + 1 RETURNING kudos`
 */
export async function GET() {
  return NextResponse.json({
    count: SEED_KUDOS_COUNT,
    label: "Dawn Rides & Coffees Fueled",
    mode: "static-fallback",
  });
}

/*
export async function POST(request: Request) {
  // Example Upstash Redis implementation (requires server runtime):
  // const count = await redis.incr("portfolio:kudos");
  // return NextResponse.json({ count });
}
*/
