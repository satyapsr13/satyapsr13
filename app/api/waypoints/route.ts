import { NextResponse } from "next/server";
import { travelGlobeData } from "@/src/data/data";

export const dynamic = "force-static";

/**
 * Community Waypoints / Trail Pin-Drop API stub.
 *
 * Production persistence (when removing `output: "export"` / `force-static`):
 * - Upstash Redis: `await redis.lpush("portfolio:suggested_waypoints", JSON.stringify(pin))`
 * - Postgres / Supabase: `INSERT INTO suggested_waypoints (name, region, lat, lng, note) VALUES (...)`
 */
export async function GET() {
  return NextResponse.json({
    seedCount: travelGlobeData.visitedLocations.length,
    suggestedWaypoints: [],
    mode: "static-fallback",
  });
}

/*
export async function POST(request: Request) {
  // Example Postgres / Upstash Redis handler (requires server runtime):
  // const payload = await request.json();
  // Validate lat, lng, name, region, note and persist to DB.
  // return NextResponse.json({ ok: true, waypoint: payload }, { status: 201 });
}
*/
