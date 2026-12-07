import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { toVehicle, vehicleToRow } from "@/db/mappers";
import { getFallbackCatalog, relatedFallback } from "@/lib/catalog-fallback";
import type { Vehicle } from "@/db/schema";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";

export const dynamic = "force-dynamic";

function isAdmin(cookieVal: string | undefined): boolean {
  return verifyAdminSession(cookieVal);
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = getDb();
  if (!db) {
    const vehicle = getFallbackCatalog().find((v) => v.slug === slug) ?? null;
    if (!vehicle) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    return NextResponse.json({ vehicle, related: relatedFallback(vehicle), source: "demo-catalog" });
  }
  try {
    const { data, error } = await db.from("vehicles").select("*").eq("slug", slug).maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    const row = toVehicle(data as Record<string, unknown>);

    // Related: same category or manufacturer
    const [byCat, byMaker] = await Promise.all([
      db.from("vehicles").select("*").eq("category", row.category).neq("slug", slug).limit(4),
      db.from("vehicles").select("*").eq("manufacturer", row.manufacturer).neq("slug", slug).limit(4),
    ]);
    const seen = new Set<string>();
    const related: Vehicle[] = [];
    for (const r of [...(byCat.data ?? []), ...(byMaker.data ?? [])]) {
      const v = toVehicle(r as Record<string, unknown>);
      if (!seen.has(v.slug)) {
        seen.add(v.slug);
        related.push(v);
      }
      if (related.length >= 4) break;
    }

    // Increment views (fire and forget)
    void (async () => {
      try {
        await db.from("vehicles").update({ views: row.views + 1 }).eq("slug", slug);
      } catch {
        /* ignore */
      }
    })();

    return NextResponse.json({ vehicle: { ...row, views: row.views + 1 }, related });
  } catch (e) {
    console.error("vehicle GET failed", e);
    return NextResponse.json({ error: "Failed to load vehicle" }, { status: 500 });
  }
}

const ALLOWED = new Set([
  "name", "manufacturer", "model", "year", "trim", "category", "subcategory", "condition",
  "priceUsd", "originalPriceUsd", "priceType", "samplePrice", "mileageKm", "transmission",
  "fuelType", "bodyType", "exteriorColor", "interiorColor", "seats", "doors", "vin",
  "countryOfOrigin", "description", "features", "specifications",
  "images", "availability", "featured", "newArrival", "location", "dutyCleared", "negotiable",
]);

export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const jar = await cookies();
  if (!isAdmin(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  const { slug } = await params;
  try {
    const body = await req.json();
    const picked: Record<string, unknown> = {};
    for (const key of Object.keys(body)) {
      if (ALLOWED.has(key)) picked[key] = body[key];
    }
    if (typeof picked.priceUsd === "number") picked.priceUsd = Math.round(picked.priceUsd);
    if (typeof picked.originalPriceUsd === "number") picked.originalPriceUsd = Math.round(picked.originalPriceUsd);
    const patch = { ...vehicleToRow(picked), updated_at: new Date().toISOString() };
    const { data, error } = await db.from("vehicles").update(patch).eq("slug", slug).select("*").maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    return NextResponse.json({ vehicle: toVehicle(data as Record<string, unknown>) });
  } catch (e) {
    console.error("vehicle PUT failed", e);
    return NextResponse.json({ error: "Failed to update vehicle" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const jar = await cookies();
  if (!isAdmin(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  const { slug } = await params;
  try {
    const { data, error } = await db.from("vehicles").delete().eq("slug", slug).select("id").maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("vehicle DELETE failed", e);
    return NextResponse.json({ error: "Failed to delete vehicle" }, { status: 500 });
  }
}
