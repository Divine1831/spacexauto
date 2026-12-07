import { getDb } from "@/db";
import { toVehicle } from "@/db/mappers";
import type { Vehicle } from "@/db/schema";
import { ensureDatabase } from "@/lib/db-bootstrap";

export async function ensureSeeded(): Promise<void> {
  await ensureDatabase();
}

export async function getFeatured(limit = 6): Promise<Vehicle[]> {
  try {
    await ensureDatabase();
    const db = getDb();
    if (!db) return [];
    const { data, error } = await db
      .from("vehicles")
      .select("*")
      .eq("featured", true)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return data.map((r) => toVehicle(r as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function getNewArrivals(limit = 6): Promise<Vehicle[]> {
  try {
    await ensureDatabase();
    const db = getDb();
    if (!db) return [];
    const { data, error } = await db
      .from("vehicles")
      .select("*")
      .eq("new_arrival", true)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return data.map((r) => toVehicle(r as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function getVehicleBySlug(
  slug: string
): Promise<{ vehicle: Vehicle | null; related: Vehicle[] }> {
  try {
    await ensureDatabase();
    const db = getDb();
    if (!db) return { vehicle: null, related: [] };
    const { data, error } = await db
      .from("vehicles")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error || !data) return { vehicle: null, related: [] };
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
    await ensureDatabase();
    const db = getDb();
    if (!db) return [];
    const { data, error } = await db.from("vehicles").select("slug").limit(5000);
    if (error || !data) return [];
    return data
      .map((r) => String((r as { slug?: unknown }).slug ?? ""))
      .filter(Boolean);
  } catch {
    return [];
  }
}

export async function getStockCount(): Promise<number> {
  try {
    await ensureDatabase();
    const db = getDb();
    if (!db) return 0;
    const { count, error } = await db
      .from("vehicles")
      .select("id", { count: "exact", head: true })
      .neq("availability", "sold");
    if (error) return 0;
    return count ?? 0;
  } catch {
    return 0;
  }
}
