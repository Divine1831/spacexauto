import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, isMissingTableError } from "@/db";
import { toVehicle, vehicleToRow } from "@/db/mappers";
import {
  getFallbackCountries,
  getFallbackManufacturers,
  queryFallbackCatalog,
} from "@/lib/catalog-fallback";
import { ensureDatabase } from "@/lib/db-bootstrap";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Strip PostgREST filter control characters from user input. */
function clean(v: string): string {
  return v.replace(/[%_\\,()]/g, "").trim().slice(0, 120);
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const search = clean(sp.get("search") || "");
  const category = clean(sp.get("category") || "");
  const manufacturer = clean(sp.get("manufacturer") || "");
  const model = clean(sp.get("model") || "");
  const condition = clean(sp.get("condition") || "");
  const fuel = clean(sp.get("fuel") || "");
  const transmission = clean(sp.get("transmission") || "");
  const bodyStyle = clean(sp.get("bodyStyle") || "");
  const country = clean(sp.get("country") || "");
  const availability = clean(sp.get("availability") || "");
  const minPrice = Number(sp.get("minPrice")) || 0;
  const maxPrice = Number(sp.get("maxPrice")) || 0;
  const sort = sp.get("sort") || "newest";
  const featured = sp.get("featured") === "true";
  const newArrival = sp.get("newArrival") === "true";
  const slugsParam = sp.get("slugs") || "";
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const limit = Math.min(60, Math.max(1, Number(sp.get("limit")) || 24));
  const slugs = slugsParam
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const fallbackResponse = () => {
    const { vehicles, total } = queryFallbackCatalog({
      search,
      category,
      manufacturer,
      model,
      condition,
      fuel,
      transmission,
      bodyStyle,
      country,
      availability,
      minPrice,
      maxPrice,
      featured,
      newArrival,
      slugs,
      sort,
      page,
      limit,
    });
    return NextResponse.json({
      vehicles,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      manufacturers: getFallbackManufacturers(),
      countries: getFallbackCountries(),
      dbReady: false,
      source: "demo-catalog",
    });
  };

  const status = await ensureDatabase();
  const db = getDb();
  if (!db || !status.tablesReady) return fallbackResponse();

  try {
    let q = db.from("vehicles").select("*", { count: "exact" });

    if (search) {
      const term = `%${search}%`;
      q = q.or(
        `name.ilike.${term},manufacturer.ilike.${term},model.ilike.${term},subcategory.ilike.${term}`
      );
    }
    if (category) q = q.ilike("category", category);
    if (manufacturer) q = q.ilike("manufacturer", manufacturer);
    if (model) q = q.ilike("model", `%${model}%`);
    if (condition) q = q.ilike("condition", condition);
    if (fuel) q = q.ilike("fuel_type", fuel);
    if (transmission) q = q.ilike("transmission", transmission);
    if (bodyStyle) q = q.ilike("body_type", bodyStyle);
    if (country) q = q.ilike("country_of_origin", country);
    if (availability === "available") q = q.neq("availability", "sold");
    else if (availability) q = q.ilike("availability", availability);
    if (minPrice > 0) q = q.gte("price_usd", minPrice);
    if (maxPrice > 0) q = q.lte("price_usd", maxPrice);
    if (featured) q = q.eq("featured", true);
    if (newArrival) q = q.eq("new_arrival", true);
    if (slugs.length > 0) q = q.in("slug", slugs);

    if (sort === "price-asc") q = q.order("price_usd", { ascending: true });
    else if (sort === "price-desc") q = q.order("price_usd", { ascending: false });
    else if (sort === "year-desc") q = q.order("year", { ascending: false });
    else if (sort === "year-asc") q = q.order("year", { ascending: true });
    else q = q.order("created_at", { ascending: false });

    q = q.range((page - 1) * limit, page * limit - 1);

    const { data, error, count } = await q;
    if (error) {
      if (isMissingTableError(error)) return fallbackResponse();
      throw error;
    }

    let makers: string[] = [];
    let countries: string[] = [];
    try {
      const [m, c] = await Promise.all([
        db.from("vehicles").select("manufacturer").limit(2000),
        db.from("vehicles").select("country_of_origin").limit(2000),
      ]);
      if (!m.error && m.data) {
        makers = Array.from(
          new Set(
            m.data.map((r) => String((r as { manufacturer?: unknown }).manufacturer ?? "").trim()).filter(Boolean)
          )
        ).sort();
      }
      if (!c.error && c.data) {
        countries = Array.from(
          new Set(
            c.data.map((r) => String((r as { country_of_origin?: unknown }).country_of_origin ?? "").trim()).filter(Boolean)
          )
        ).sort();
      }
    } catch {
      /* non-fatal */
    }

    const total = count ?? 0;
    return NextResponse.json({
      vehicles: (data ?? []).map((r) => toVehicle(r as Record<string, unknown>)),
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      manufacturers: makers,
      countries,
      dbReady: true,
      source: "supabase",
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
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const body = await req.json();
    if (!body.slug || !body.name || !body.manufacturer || !body.model || !body.priceUsd) {
      return NextResponse.json({ error: "slug, name, manufacturer, model and priceUsd are required" }, { status: 400 });
    }
    const row = vehicleToRow({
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
    });
    const { data, error } = await db.from("vehicles").insert(row).select("*").single();
    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ error: "A vehicle with this slug already exists" }, { status: 409 });
      }
      throw error;
    }
    return NextResponse.json({ vehicle: toVehicle(data as Record<string, unknown>) }, { status: 201 });
  } catch (e) {
    console.error("vehicles POST failed", e);
    return NextResponse.json({ error: "Failed to create vehicle" }, { status: 500 });
  }
}
