import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { SEED_VEHICLES } from "@/db/seed-data";
import { SEED_VEHICLES_2 } from "@/db/seed-data-2";
import { sql, count } from "drizzle-orm";

/**
 * Safety net: creates tables (if a fresh database was provisioned),
 * backfills newer columns on existing databases, and seeds demo
 * inventory when empty. Idempotent.
 */
export async function ensureDatabase(): Promise<void> {
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "vehicles" (
        "id" serial PRIMARY KEY,
        "slug" text NOT NULL UNIQUE,
        "name" text NOT NULL,
        "manufacturer" text NOT NULL,
        "model" text NOT NULL,
        "year" integer NOT NULL,
        "trim" text,
        "category" text NOT NULL DEFAULT 'luxury',
        "subcategory" text,
        "condition" text NOT NULL DEFAULT 'foreign-used',
        "price_usd" integer NOT NULL,
        "original_price_usd" integer,
        "price_type" text NOT NULL DEFAULT 'fixed',
        "sample_price" boolean NOT NULL DEFAULT true,
        "mileage_km" integer,
        "transmission" text DEFAULT 'Automatic',
        "fuel_type" text DEFAULT 'Petrol',
        "body_type" text,
        "exterior_color" text,
        "interior_color" text,
        "seats" integer,
        "doors" integer,
        "vin" text,
        "country_of_origin" text,
        "description" text,
        "features" jsonb DEFAULT '[]'::jsonb,
        "specifications" jsonb DEFAULT '{}'::jsonb,
        "images" jsonb DEFAULT '[]'::jsonb,
        "availability" text NOT NULL DEFAULT 'in-stock',
        "featured" boolean NOT NULL DEFAULT false,
        "new_arrival" boolean NOT NULL DEFAULT false,
        "location" text DEFAULT 'Lagos, Nigeria',
        "duty_cleared" boolean NOT NULL DEFAULT true,
        "negotiable" boolean NOT NULL DEFAULT false,
        "views" integer NOT NULL DEFAULT 0,
        "created_at" timestamp NOT NULL DEFAULT now(),
        "updated_at" timestamp NOT NULL DEFAULT now()
      );
      ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "trim" text;
      ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "original_price_usd" integer;
      ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "price_type" text NOT NULL DEFAULT 'fixed';
      ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "seats" integer;
      ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "doors" integer;
      ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "vin" text;
      ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "country_of_origin" text;
      CREATE TABLE IF NOT EXISTS "enquiries" (
        "id" serial PRIMARY KEY,
        "vehicle_id" integer,
        "vehicle_slug" text,
        "vehicle_name" text,
        "name" text NOT NULL,
        "email" text,
        "phone" text NOT NULL,
        "message" text,
        "type" text NOT NULL DEFAULT 'vehicle-enquiry',
        "status" text NOT NULL DEFAULT 'new',
        "created_at" timestamp NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS "viewing_requests" (
        "id" serial PRIMARY KEY,
        "vehicle_id" integer,
        "vehicle_slug" text,
        "vehicle_name" text,
        "name" text NOT NULL,
        "email" text,
        "phone" text NOT NULL,
        "date" text,
        "time" text,
        "location" text DEFAULT 'SPACEX Showroom, Lagos',
        "message" text,
        "status" text NOT NULL DEFAULT 'pending',
        "created_at" timestamp NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS "sell_submissions" (
        "id" serial PRIMARY KEY,
        "name" text NOT NULL,
        "email" text,
        "phone" text NOT NULL,
        "manufacturer" text NOT NULL,
        "model" text NOT NULL,
        "year" integer,
        "mileage_km" integer,
        "condition" text,
        "price_expectation_usd" integer,
        "description" text,
        "images" jsonb DEFAULT '[]'::jsonb,
        "status" text NOT NULL DEFAULT 'pending',
        "created_at" timestamp NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS "financing_applications" (
        "id" serial PRIMARY KEY,
        "vehicle_id" integer,
        "vehicle_slug" text,
        "vehicle_name" text,
        "name" text NOT NULL,
        "email" text,
        "phone" text NOT NULL,
        "vehicle_price_usd" integer,
        "deposit_usd" integer,
        "term_months" integer,
        "interest_rate" integer,
        "monthly_payment_usd" integer,
        "employment" text,
        "message" text,
        "plan" text DEFAULT 'flexible-financing',
        "status" text NOT NULL DEFAULT 'new',
        "created_at" timestamp NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS "customers" (
        "id" serial PRIMARY KEY,
        "name" text NOT NULL,
        "email" text NOT NULL UNIQUE,
        "phone" text,
        "password_hash" text NOT NULL,
        "created_at" timestamp NOT NULL DEFAULT now()
      );
    `);

    const [{ value }] = await db.select({ value: count() }).from(vehicles);
    if (value === 0) {
      await db.insert(vehicles).values(SEED_VEHICLES).onConflictDoNothing();
    }
    // Batch 2 is always safe to attempt (slug-conflict guarded).
    await db.insert(vehicles).values(SEED_VEHICLES_2).onConflictDoNothing();
  } catch (e) {
    console.error("db bootstrap failed", e);
  }
}
