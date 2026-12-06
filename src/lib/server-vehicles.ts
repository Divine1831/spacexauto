import { db } from "@/db";
import { vehicles, type Vehicle } from "@/db/schema";
import { ensureDatabase } from "@/lib/db-bootstrap";
import { count, desc, eq, ne, or } from "drizzle-orm";

export async function ensureSeeded(): Promise<void> {
  await ensureDatabase();
}

export async function getFeatured(limit = 6): Promise<Vehicle[]> {
  try {
    await ensureSeeded();
    return await db.select().from(vehicles).where(eq(vehicles.featured, true)).orderBy(desc(vehicles.createdAt)).limit(limit);
  } catch {
    return [];
  }
}

export async function getNewArrivals(limit = 6): Promise<Vehicle[]> {
  try {
    await ensureSeeded();
    return await db.select().from(vehicles).where(eq(vehicles.newArrival, true)).orderBy(desc(vehicles.createdAt)).limit(limit);
  } catch {
    return [];
  }
}

export async function getVehicleBySlug(slug: string): Promise<{ vehicle: Vehicle | null; related: Vehicle[] }> {
  try {
    await ensureSeeded();
    const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.slug, slug)).limit(1);
    if (!vehicle) return { vehicle: null, related: [] };
    const related = await db
      .select()
      .from(vehicles)
      .where(or(eq(vehicles.category, vehicle.category), eq(vehicles.manufacturer, vehicle.manufacturer)))
      .limit(8);
    return { vehicle, related: related.filter((r) => r.slug !== slug).slice(0, 4) };
  } catch {
    return { vehicle: null, related: [] };
  }
}

export async function getAllSlugs(): Promise<string[]> {
  try {
    await ensureSeeded();
    const rows = await db.select({ slug: vehicles.slug }).from(vehicles);
    return rows.map((r) => r.slug);
  } catch {
    return [];
  }
}

export async function getStockCount(): Promise<number> {
  try {
    await ensureSeeded();
    const [{ value }] = await db.select({ value: count() }).from(vehicles).where(ne(vehicles.availability, "sold"));
    return value;
  } catch {
    return 0;
  }
}
