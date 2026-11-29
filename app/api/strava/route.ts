import { NextResponse } from "next/server";
import { stravaTelemetryData } from "@/src/data/data";

export const dynamic = "force-static";

/**
 * Ready-to-wire Strava API route stub.
 *
 * When deployed with a server runtime (removing `output: "export"` / `force-static`),
 * check `process.env.STRAVA_REFRESH_TOKEN`, refresh the OAuth2 access token,
 * strip start/end GPS coordinates for home privacy, and cache responses.
 * Falls back to static `stravaTelemetryData` by default.
 */
export async function GET() {
  if (!process.env.STRAVA_REFRESH_TOKEN) {
    return NextResponse.json(stravaTelemetryData);
  }

  return NextResponse.json(stravaTelemetryData);
}
