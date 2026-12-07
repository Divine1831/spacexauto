import { SEED_VEHICLES } from "@/db/seed-data";
import { SEED_VEHICLES_2 } from "@/db/seed-data-2";
import type { NewVehicle, Vehicle } from "@/db/schema";

/**
 * Bundled demo catalog fallback.
 * Used ONLY when Supabase is not configured or its tables are missing,
 * so the showroom, vehicle pages, sitemap and search always work.
 * When Supabase is usable, it remains the single source of truth.
 */

let cache: Vehicle[] | null = null;

function toFullVehicle(v: NewVehicle, id: number, stamp: string): Vehicle {
  return {
    id,
    slug: v.slug,
    name: v.name,
    manufacturer: v.manufacturer,
    model: v.model,
    year: v.year,
    trim: v.trim ?? null,
    category: v.category ?? "luxury",
    subcategory: v.subcategory ?? null,
    condition: v.condition ?? "foreign-used",
    priceUsd: v.priceUsd,
    originalPriceUsd: v.originalPriceUsd ?? null,
    priceType: v.priceType ?? "fixed",
    samplePrice: v.samplePrice ?? true,
    mileageKm: v.mileageKm ?? null,
    transmission: v.transmission ?? null,
    fuelType: v.fuelType ?? null,
    bodyType: v.bodyType ?? null,
    exteriorColor: v.exteriorColor ?? null,
    interiorColor: v.interiorColor ?? null,
    seats: v.seats ?? null,
    doors: v.doors ?? null,
    vin: v.vin ?? null,
    countryOfOrigin: v.countryOfOrigin ?? null,
    description: v.description ?? null,
    features: v.features ?? null,
    specifications: v.specifications ?? null,
    images: v.images ?? null,
    availability: v.availability ?? "in-stock",
    featured: v.featured ?? false,
    newArrival: v.newArrival ?? false,
    location: v.location ?? "Lagos, Nigeria",
    dutyCleared: v.dutyCleared ?? true,
    negotiable: v.negotiable ?? false,
    views: 0,
    createdAt: stamp,
    updatedAt: stamp,
  };
}

export function getFallbackCatalog(): Vehicle[] {
  if (!cache) {
    const stamp = new Date().toISOString();
    cache = [...SEED_VEHICLES, ...SEED_VEHICLES_2].map((v, i) =>
      toFullVehicle(v, i + 1, stamp)
    );
  }
  return cache;
}

export function getFallbackManufacturers(): string[] {
  return Array.from(new Set(getFallbackCatalog().map((v) => v.manufacturer))).sort();
}

export function getFallbackCountries(): string[] {
  return Array.from(
    new Set(
      getFallbackCatalog()
        .map((v) => v.countryOfOrigin)
        .filter((c): c is string => !!c)
    )
  ).sort();
}

export type CatalogQuery = {
  search?: string;
  category?: string;
  manufacturer?: string;
  model?: string;
  condition?: string;
  fuel?: string;
  transmission?: string;
  bodyStyle?: string;
  country?: string;
  availability?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  newArrival?: boolean;
  slugs?: string[];
  sort?: string;
  page?: number;
  limit?: number;
};

/** In-memory equivalent of GET /api/vehicles over the bundled catalog. */
export function queryFallbackCatalog(q: CatalogQuery): {
  vehicles: Vehicle[];
  total: number;
} {
  const eq = (a: string | null | undefined, b: string) =>
    (a ?? "").toLowerCase() === b.toLowerCase();

  let list = getFallbackCatalog().filter((v) => {
    if (q.search) {
      const s = q.search.toLowerCase();
      const hay = `${v.name} ${v.manufacturer} ${v.model} ${v.subcategory ?? ""}`.toLowerCase();
      if (!hay.includes(s)) return false;
    }
    if (q.category && !eq(v.category, q.category)) return false;
    if (q.manufacturer && !eq(v.manufacturer, q.manufacturer)) return false;
    if (q.model && !v.model.toLowerCase().includes(q.model.toLowerCase())) return false;
    if (q.condition && !eq(v.condition, q.condition)) return false;
    if (q.fuel && !eq(v.fuelType, q.fuel)) return false;
    if (q.transmission && !eq(v.transmission, q.transmission)) return false;
    if (q.bodyStyle && !eq(v.bodyType, q.bodyStyle)) return false;
    if (q.country && !eq(v.countryOfOrigin, q.country)) return false;
    if (q.availability === "available" && v.availability === "sold") return false;
    else if (q.availability && q.availability !== "available" && !eq(v.availability, q.availability)) return false;
    if (q.minPrice && q.minPrice > 0 && v.priceUsd < q.minPrice) return false;
    if (q.maxPrice && q.maxPrice > 0 && v.priceUsd > q.maxPrice) return false;
    if (q.featured && !v.featured) return false;
    if (q.newArrival && !v.newArrival) return false;
    if (q.slugs && q.slugs.length > 0 && !q.slugs.includes(v.slug)) return false;
    return true;
  });

  const sort = q.sort || "newest";
  list = [...list].sort((a, b) => {
    if (sort === "price-asc") return a.priceUsd - b.priceUsd;
    if (sort === "price-desc") return b.priceUsd - a.priceUsd;
    if (sort === "year-desc") return b.year - a.year || b.id - a.id;
    if (sort === "year-asc") return a.year - b.year || a.id - b.id;
    return b.id - a.id; // newest (later batches first)
  });

  const total = list.length;
  const page = Math.max(1, q.page || 1);
  const limit = Math.min(60, Math.max(1, q.limit || 24));
  const start = (page - 1) * limit;
  return { vehicles: list.slice(start, start + limit), total };
}

/** Related vehicles for the fallback catalog (same category, then maker). */
export function relatedFallback(vehicle: Vehicle, limit = 4): Vehicle[] {
  const catalog = getFallbackCatalog();
  const seen = new Set<string>();
  const out: Vehicle[] = [];
  for (const v of catalog) {
    if (v.slug !== vehicle.slug && v.category === vehicle.category && !seen.has(v.slug)) {
      seen.add(v.slug);
      out.push(v);
    }
    if (out.length >= limit) return out;
  }
  for (const v of catalog) {
    if (v.slug !== vehicle.slug && v.manufacturer === vehicle.manufacturer && !seen.has(v.slug)) {
      seen.add(v.slug);
      out.push(v);
    }
    if (out.length >= limit) break;
  }
  return out;
}
