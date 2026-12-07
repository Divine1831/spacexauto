import { getDb, isSupabaseConfigured, isMissingTableError } from "@/db";
import { vehicleToRow } from "@/db/mappers";
import type { NewVehicle } from "@/db/schema";
import { SEED_VEHICLES } from "@/db/seed-data";
import { SEED_VEHICLES_2 } from "@/db/seed-data-2";
import type { SupabaseClient } from "@supabase/supabase-js";

export type DbStatus = {
  ok: boolean;
  configured: boolean;
  tablesReady: boolean;
  vehicles: number;
  seededNow: number;
};

const NOT_CONFIGURED: DbStatus = {
  ok: false,
  configured: false,
  tablesReady: false,
  vehicles: 0,
  seededNow: 0,
};

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function insertChunked(
  db: SupabaseClient,
  list: NewVehicle[]
): Promise<number> {
  let inserted = 0;
  for (const part of chunk(list, 25)) {
    const { data, error } = await db
      .from("vehicles")
      .insert(part.map((v) => vehicleToRow(v)))
      .select("id");
    if (error) throw error;
    inserted += data?.length ?? 0;
  }
  return inserted;
}

async function upsertChunked(
  db: SupabaseClient,
  list: NewVehicle[]
): Promise<number> {
  let inserted = 0;
  for (const part of chunk(list, 25)) {
    const { data, error } = await db
      .from("vehicles")
      .upsert(part.map((v) => vehicleToRow(v)), {
        onConflict: "slug",
        ignoreDuplicates: true,
      })
      .select("id");
    if (error) throw error;
    inserted += data?.length ?? 0;
  }
  return inserted;
}

/**
 * Ensures the Supabase database is reachable and demo inventory exists.
 * Idempotent and safe to call on every request. Table DDL itself must
 * be applied once via `supabase/schema.sql` (Supabase SQL editor).
 */
export async function ensureDatabase(): Promise<DbStatus> {
  if (!isSupabaseConfigured()) return NOT_CONFIGURED;
  const db = getDb();
  if (!db) return NOT_CONFIGURED;
  try {
    const { count, error } = await db
      .from("vehicles")
      .select("id", { count: "exact", head: true });
    if (error) {
      if (isMissingTableError(error)) {
        return { ...NOT_CONFIGURED, configured: true };
      }
      throw error;
    }
    let seededNow = 0;
    if ((count ?? 0) === 0) {
      seededNow += await insertChunked(db, SEED_VEHICLES);
    }
    // Batch 2 is always safe to attempt (slug-conflict guarded).
    seededNow += await upsertChunked(db, SEED_VEHICLES_2);
    return {
      ok: true,
      configured: true,
      tablesReady: true,
      vehicles: (count ?? 0) + seededNow,
      seededNow,
    };
  } catch (e) {
    console.error("db bootstrap failed", e);
    return { ...NOT_CONFIGURED, configured: true };
  }
}

/** Manual (re)seeding used by the admin dashboard. Upserts both batches. */
export async function seedDemoData(): Promise<{ inserted: number }> {
  const db = getDb();
  if (!db) throw new Error("Supabase is not configured");
  let inserted = 0;
  inserted += await upsertChunked(db, SEED_VEHICLES);
  inserted += await upsertChunked(db, SEED_VEHICLES_2);
  return { inserted };
}
