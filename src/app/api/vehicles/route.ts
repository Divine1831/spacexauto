import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { ensureDatabase } from "@/lib/db-bootstrap";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";
import { and, asc, desc, gte, ilike, inArray, lte, or, sql, count } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function ensureSeeded() {
  await ensureDatabase();
}

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const sp = req.nextUrl.searchParams;

  const search = sp.get("search")?.trim() || "";
  const category = sp.get("category") || "";
  const manufacturer = sp.get("manufacturer") || "";
  const condition = sp.get("condition") || "";
  const fuel = sp.get("fuel") || "";
  const availability = sp.get("availability") || "";
  const minPrice = Number(sp.get("minPrice")) || 0;
  const maxPrice = Number(sp.get("maxPrice")) || 0;
  const sort = sp.get("sort") || "newest";
  const featured = sp.get("featured") === "true";
  const newArrival = sp.get("newArrival") === "true";
  const slugsParam = sp.get("slugs") || "";
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const limit = Math.min(60, Math.max(1, Number(sp.get("limit")) || 24));

  const filters = [];
  if (search) {
    const term = `%${search}%`;
    filters.push(
      or(
        ilike(vehicles.name, term),
        ilike(vehicles.manufacturer, term),
        ilike(vehicles.model, term),
        ilike(vehicles.subcategory, term)
      )
    );
  }
  if (category) filters.push(sql`lower(${vehicles.category}) = lower(${category})`);
  if (manufacturer) filters.push(sql`lower(${vehicles.manufacturer}) = lower(${manufacturer})`);
  if (condition) filters.push(sql`lower(${vehicles.condition}) = lower(${condition})`);
  if (fuel) filters.push(sql`lower(${vehicles.fuelType}) = lower(${fuel})`);
  if (availability) filters.push(sql`lower(${vehicles.availability}) = lower(${availability})`);
  if (minPrice > 0) filters.push(gte(vehicles.priceUsd, minPrice));
  if (maxPrice > 0) filters.push(lte(vehicles.priceUsd, maxPrice));
  if (featured) filters.push(sql`${vehicles.featured} = true`);
  if (newArrival) filters.push(sql`${vehicles.newArrival} = true`);
  if (slugsParam) {
    const slugs = slugsParam.split(",").map((s) => s.trim()).filter(Boolean);
    if (slugs.length > 0) filters.push(inArray(vehicles.slug, slugs));
  }

  const where = filters.length > 0 ? and(...filters) : undefined;

  const order =
    sort === "price-asc"
      ? asc(vehicles.priceUsd)
      : sort === "price-desc"
        ? desc(vehicles.priceUsd)
        : sort === "year-desc"
          ? desc(vehicles.year)
          : sort === "year-asc"
            ? asc(vehicles.year)
            : desc(vehicles.createdAt);

  try {
    const [{ value: total }] = await db.select({ value: count() }).from(vehicles).where(where);
    const rows = await db
      .select()
      .from(vehicles)
      .where(where)
      .orderBy(order)
      .limit(limit)
      .offset((page - 1) * limit);

    // Distinct manufacturers + categories for filters
    const makers = await db
      .selectDistinct({ manufacturer: vehicles.manufacturer })
      .from(vehicles)
      .orderBy(asc(vehicles.manufacturer));

    return NextResponse.json({
      vehicles: rows,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      manufacturers: makers.map((m) => m.manufacturer),
    });
  } catch (e) {
    console.error("vehicles GET failed", e);
    return NextResponse.json({ error: "Failed to load vehicles" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (!body.slug || !body.name || !body.manufacturer || !body.model || !body.priceUsd) {
      return NextResponse.json({ error: "slug, name, manufacturer, model and priceUsd are required" }, { status: 400 });
    }
    const [row] = await db
      .insert(vehicles)
      .values({
        slug: String(body.slug).toLowerCase().trim().replace(/\s+/g, "-"),
        name: String(body.name),
        manufacturer: String(body.manufacturer),
        model: String(body.model),
        year: Number(body.year) || new Date().getFullYear(),
        trim: body.trim ? String(body.trim) : null,
        category: String(body.category || "luxury"),
        subcategory: body.subcategory ? String(body.subcategory) : null,
        condition: String(body.condition || "foreign-used"),
        priceUsd: Math.round(Number(body.priceUsd)) || 0,
        originalPriceUsd: body.originalPriceUsd ? Math.round(Number(body.originalPriceUsd)) : null,
        priceType: String(body.priceType || "fixed"),
        samplePrice: body.samplePrice !== false,
        mileageKm: body.mileageKm !== undefined && body.mileageKm !== null && body.mileageKm !== "" ? Number(body.mileageKm) : null,
        transmission: String(body.transmission || "Automatic"),
        fuelType: String(body.fuelType || "Petrol"),
        bodyType: body.bodyType ? String(body.bodyType) : null,
        exteriorColor: body.exteriorColor ? String(body.exteriorColor) : null,
        interiorColor: body.interiorColor ? String(body.interiorColor) : null,
        seats: body.seats ? Number(body.seats) : null,
        doors: body.doors ? Number(body.doors) : null,
        vin: body.vin ? String(body.vin).slice(0, 32) : null,
        countryOfOrigin: body.countryOfOrigin ? String(body.countryOfOrigin) : null,
        description: body.description ? String(body.description) : null,
        features: Array.isArray(body.features) ? body.features : [],
        specifications: body.specifications && typeof body.specifications === "object" ? body.specifications : {},
        images: Array.isArray(body.images) ? body.images : [],
        availability: String(body.availability || "in-stock"),
        featured: !!body.featured,
        newArrival: !!body.newArrival,
        location: body.location ? String(body.location) : "Lagos, Nigeria",
        dutyCleared: body.dutyCleared !== false,
        negotiable: !!body.negotiable,
      })
      .returning();
    return NextResponse.json({ vehicle: row }, { status: 201 });
  } catch (e: unknown) {
    console.error("vehicles POST failed", e);
    const msg = e instanceof Error && e.message.includes("unique") ? "A vehicle with this slug already exists" : "Failed to create vehicle";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
