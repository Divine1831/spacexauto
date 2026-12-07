import type { NextRequest } from "next/server";

/** Tiny in-memory sliding-window rate limiter for public write endpoints. */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  // Prevent unbounded growth
  if (buckets.size > 5000) {
    const oldest = [...buckets.keys()].slice(0, 1000);
    for (const k of oldest) buckets.delete(k);
  }
  return true;
}

export function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim().slice(0, 64);
  return req.headers.get("x-real-ip")?.slice(0, 64) || "unknown";
}
