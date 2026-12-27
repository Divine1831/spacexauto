/**
 * SPACEX demo-inventory seed script (Supabase).
 *
 * Usage (Supabase env vars must be set):
 *   npx tsx src/db/seed.ts
 *
 * Reads: NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) +
 *        SUPABASE_SERVICE_ROLE_KEY (preferred) or NEXT_PUBLIC_SUPABASE_ANON_KEY.
 * Upserts both demo batches idempotently on vehicle slug.
 */
import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { SEED_VEHICLES } from "./seed-data";
import { SEED_VEHICLES_2 } from "./seed-data-2";
import { vehicleToRow } from "./mappers";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    "";
  if (!url || !key) {
    console.error("Missing Supabase URL/key env vars. Aborting.");
    process.exit(1);
  }
  const db = createClient(url, key, { auth: { persistSession: false } });

  const { count, error: countError } = await db
    .from("vehicles")
    .select("id", { count: "exact", head: true });
  if (countError) {
    console.error("Could not read vehicles table. Apply supabase/schema.sql first.", countError.message);
    process.exit(1);
  }
  console.log(`Vehicles table currently has ${count ?? 0} rows.`);

  for (const batch of [SEED_VEHICLES, SEED_VEHICLES_2]) {
    const { data, error } = await db
      .from("vehicles")
      .upsert(batch.map((v) => vehicleToRow(v)), { onConflict: "slug", ignoreDuplicates: true })
      .select("id");
    if (error) {
      console.error("Seed batch failed:", error.message);
      process.exit(1);
    }
    console.log(`Upserted batch: ${data?.length ?? 0} new rows.`);
  }
  console.log("Seed complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
