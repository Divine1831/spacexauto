import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** Lightweight per-instance rate limit for API write operations. */
const buckets = new Map<string, number[]>();
const LIMIT = 30;
const WINDOW_MS = 60_000;

function allowed(key: string): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= LIMIT) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const k of [...buckets.keys()].slice(0, 1000)) buckets.delete(k);
  }
  return true;
}

export function middleware(req: NextRequest) {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    return NextResponse.next();
  }
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim().slice(0, 64) || "unknown";
  if (!allowed(`${req.nextUrl.pathname}:${ip}`)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429 }
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
