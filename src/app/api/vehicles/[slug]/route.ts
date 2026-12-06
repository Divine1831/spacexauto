import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";
import { eq, ne, or, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

function isAdmin(cookieVal: string | undefined): boolean {
  return verifyAdminSession(cookieVal);
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const [row] = await db.select().from(vehicles).where(eq(vehicles.slug, slug)).limit(1);
    if (!row) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });

    // Related: same category or manufacturer
    const related = await db
      .select()
      .from(vehicles)
      .where(
        sql`${ne(vehicles.slug, slug)} AND (${eq(vehicles.category, row.category)} OR ${eq(vehicles.manufacturer, row.manufacturer)})`
      )
      .limit(4);

    // Increment views (fire and forget)
    db.update(vehicles)
      .set({ views: sql`${vehicles.views} + 1` })
      .where(eq(vehicles.slug, slug))
      .catch(() => {});

    return NextResponse.json({ vehicle: { ...row, views: (row.views ?? 0) + 1 }, related });
  } catch (e) {
    console.error("vehicle GET failed", e);
    return NextResponse.json({ error: "Failed to load vehicle" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const jar = await cookies();
  if (!isAdmin(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { slug } = await params;
  try {
    const body = await req.json();
    const patch: Record<string, unknown> = { updatedAt: new Date() };
    const allowed = [
      "name", "manufacturer", "model", "year", "trim", "category", "subcategory", "condition",
      "priceUsd", "originalPriceUsd", "priceType", "samplePrice", "mileageKm", "transmission",
      "fuelType", "bodyType", "exteriorColor", "interiorColor", "seats", "doors", "vin",
      "countryOfOrigin", "description", "features", "specifications",
      "images", "availability", "featured", "newArrival", "location", "dutyCleared", "negotiable",
    ];
    for (const key of allowed) {
      if (body[key] !== undefined) patch[key] = body[key];
    }
    if (typeof patch.priceUsd === "number") patch.priceUsd = Math.round(patch.priceUsd as number);
    const [row] = await db.update(vehicles).set(patch).where(eq(vehicles.slug, slug)).returning();
    if (!row) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    return NextResponse.json({ vehicle: row });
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
  const { slug } = await params;
  try {
    const [row] = await db.delete(vehicles).where(eq(vehicles.slug, slug)).returning();
    if (!row) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("vehicle DELETE failed", e);
    return NextResponse.json({ error: "Failed to delete vehicle" }, { status: 500 });
  }
}
