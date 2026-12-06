import "dotenv/config";
import { db } from "./index";
import { vehicles } from "./schema";
import { SEED_VEHICLES } from "./seed-data";
import { count } from "drizzle-orm";

async function main() {
  const [{ value }] = await db.select({ value: count() }).from(vehicles);
  if (value > 0) {
    console.log(`Vehicles table already has ${value} rows — skipping seed.`);
    process.exit(0);
  }
  await db.insert(vehicles).values(SEED_VEHICLES).onConflictDoNothing();
  console.log(`Seeded ${SEED_VEHICLES.length} demo vehicles.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
