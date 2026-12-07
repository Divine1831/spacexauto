import { getDb, isMissingTableError } from "@/db";
import { toVehicle } from "@/db/mappers";
import type { Vehicle } from "@/db/schema";
import { ensureDatabase } from "@/lib/db-bootstrap";
import {
  getFallbackCatalog,
  relatedFallback,
} from "@/lib/catalog-fallback";

export async function ensureSeeded(): Promise<void> {
  await ensureDatabase();
}

/** Supabase client only when it is configured AND tables are ready. */
async function usableDb() {
  const status = await ensureDatabase();
  const db = getDb();
  return db && status.tablesReady ? db : null;
}

export async function getFeatured(limit = 6): Promise<Vehicle[]> {
  try {
    const db = await usableDb();
    if (!db) return getFallbackCatalog().filter((v) => v.featured).slice(0, limit);
    const { data, error } = await db
      .from("vehicles")
      .select("*")
      .eq("featured", true)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) {
      if (isMissingTableError(error)) {
        return getFallbackCatalog().filter((v) => v.featured).slice(0, limit);
      }
      return [];
    }
    return (data ?? []).map((r) => toVehicle(r as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function getNewArrivals(limit = 6): Promise<Vehicle[]> {
  try {
    const db = await usableDb();
    if (!db) return getFallbackCatalog().filter((v) => v.newArrival).slice(0, limit);
    const { data, error } = await db
      .from("vehicles")
      .select("*")
      .eq("new_arrival", true)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) {
      if (isMissingTableError(error)) {
        return getFallbackCatalog().filter((v) => v.newArrival).slice(0, limit);
      }
      return [];
    }
    return (data ?? []).map((r) => toVehicle(r as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function getVehicleBySlug(
  slug: string
): Promise<{ vehicle: Vehicle | null; related: Vehicle[] }> {
  const fallback = () => {
    const vehicle = getFallbackCatalog().find((v) => v.slug === slug) ?? null;
    return { vehicle, related: vehicle ? relatedFallback(vehicle) : [] };
  };
  try {
    const db = await usableDb();
    if (!db) return fallback();
    const { data, error } = await db
      .from("vehicles")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) {
      if (isMissingTableError(error)) return fallback();
      return { vehicle: null, related: [] };
    }
    if (!data) return { vehicle: null, related: [] };
    const vehicle = toVehicle(data as Record<string, unknown>);

    const [byCat, byMaker] = await Promise.all([
      db
        .from("vehicles")
        .select("*")
        .eq("category", vehicle.category)
        .neq("slug", slug)
        .limit(4),
      db
        .from("vehicles")
        .select("*")
        .eq("manufacturer", vehicle.manufacturer)
        .neq("slug", slug)
        .limit(4),
    ]);
    const seen = new Set<string>();
    const related: Vehicle[] = [];
    for (const row of [...(byCat.data ?? []), ...(byMaker.data ?? [])]) {
      const v = toVehicle(row as Record<string, unknown>);
      if (!seen.has(v.slug)) {
        seen.add(v.slug);
        related.push(v);
      }
      if (related.length >= 4) break;
    }

    // Increment views (fire and forget)
    void (async () => {
      try {
        await db.from("vehicles").update({ views: vehicle.views + 1 }).eq("slug", slug);
      } catch {
        /* ignore */
      }
    })();

    return { vehicle: { ...vehicle, views: vehicle.views + 1 }, related };
  } catch {
    return { vehicle: null, related: [] };
  }
}

export async function getAllSlugs(): Promise<string[]> {
  try {
    const db = await usableDb();
    if (!db) return getFallbackCatalog().map((v) => v.slug);
    const { data, error } = await db.from("vehicles").select("slug").limit(5000);
    if (error) {
      if (isMissingTableError(error)) return getFallbackCatalog().map((v) => v.slug);
      return [];
    }
    return (data ?? [])
      .map((r) => String((r as { slug?: unknown }).slug ?? ""))
      .filter(Boolean);
  } catch {
    return [];
  }
}

export async function getStockCount(): Promise<number> {
  try {
    const db = await usableDb();
    if (!db) return getFallbackCatalog().filter((v) => v.availability !== "sold").length;
    const { count, error } = await db
      .from("vehicles")
      .select("id", { count: "exact", head: true })
      .neq("availability", "sold");
    if (error) {
      if (isMissingTableError(error)) {
        return getFallbackCatalog().filter((v) => v.availability !== "sold").length;
      }
      return 0;
    }
    return count ?? 0;
  } catch {
    return 0;
  }
}

export async function getPopular(limit = 3): Promise<Vehicle[]> {
  try {
    const db = await usableDb();
    if (!db) return getFallbackCatalog().filter((v) => v.featured).slice(0, limit);
    const { data, error } = await db
      .from("vehicles")
      .select("*")
      .order("views", { ascending: false })
      .limit(limit);
    if (error || !data) {
      if (error && isMissingTableError(error)) {
        return getFallbackCatalog().filter((v) => v.featured).slice(0, limit);
      }
      return [];
    }
    return data.map((r) => toVehicle(r as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function getPremium(limit = 3): Promise<Vehicle[]> {
  try {
    const db = await usableDb();
    if (!db) {
      return getFallbackCatalog()
        .filter((v) => v.category === "supercar" || v.priceUsd >= 100000)
        .sort((a, b) => b.priceUsd - a.priceUsd)
        .slice(0, limit);
    }
    const { data, error } = await db
      .from("vehicles")
      .select("*")
      .in("category", ["supercar", "luxury"])
      .order("price_usd", { ascending: false })
      .limit(limit);
    if (error || !data) {
      if (error && isMissingTableError(error)) {
        return getFallbackCatalog()
          .filter((v) => v.category === "supercar" || v.priceUsd >= 100000)
          .sort((a, b) => b.priceUsd - a.priceUsd)
          .slice(0, limit);
      }
      return [];
    }
    return data.map((r) => toVehicle(r as Record<string, unknown>));
  } catch {
    return [];
  }
}
