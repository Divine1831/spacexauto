-- ═══════════════════════════════════════════════════════════════════
-- SPACEX Auto — Supabase schema (one-time setup)
-- ───────────────────────────────────────────────────────────────────────────
-- How to use:
--   1. Open your Supabase project → SQL Editor → New query.
--   2. Paste this entire file and run it (safe to re-run: IF NOT EXISTS,
--      no destructive statements, existing data is preserved).
--   3. Set these env vars on Vercel / hosting:
--        NEXT_PUBLIC_SUPABASE_URL
--        NEXT_PUBLIC_SUPABASE_ANON_KEY
--      Recommended (server-only, NEVER NEXT_PUBLIC_): SUPABASE_SERVICE_ROLE_KEY
--      The service key powers admin writes + customer account reads through
--      RLS from secure server-side endpoints only.
--   4. Demo inventory seeds itself on first visit, or use the
--      Admin Dashboard → Overview → "Seed demo inventory" button.
--   5. For photo uploads: create a public Storage bucket named
--      "vehicle-images" (Supabase → Storage → New bucket → Public ON).
--
-- Tables reuse the existing SPACEX schema (integer PKs preserved so no
-- data migration is needed). Newsletter subscribers are new.
-- ═══════════════════════════════════════════════════════════════════

-- ─── vehicles ────────────────────────────────────────────────────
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
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

-- Backfill newer columns for databases created from an older schema.
ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "trim" text;
ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "original_price_usd" integer;
ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "price_type" text NOT NULL DEFAULT 'fixed';
ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "seats" integer;
ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "doors" integer;
ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "vin" text;
ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "country_of_origin" text;

CREATE INDEX IF NOT EXISTS "vehicles_slug_idx" ON "vehicles" ("slug");
CREATE INDEX IF NOT EXISTS "vehicles_category_idx" ON "vehicles" ("category");
CREATE INDEX IF NOT EXISTS "vehicles_manufacturer_idx" ON "vehicles" ("manufacturer");
CREATE INDEX IF NOT EXISTS "vehicles_price_idx" ON "vehicles" ("price_usd");
CREATE INDEX IF NOT EXISTS "vehicles_availability_idx" ON "vehicles" ("availability");

-- ─── enquiries ───────────────────────────────────────────────────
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
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "enquiries_email_idx" ON "enquiries" ("email");
CREATE INDEX IF NOT EXISTS "enquiries_status_idx" ON "enquiries" ("status");

-- ─── viewing_requests ────────────────────────────────────────────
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
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "viewing_requests_email_idx" ON "viewing_requests" ("email");

-- ─── sell_submissions ────────────────────────────────────────────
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
  "created_at" timestamptz NOT NULL DEFAULT now()
);

-- ─── financing_applications ──────────────────────────────────────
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
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "financing_applications_email_idx" ON "financing_applications" ("email");

-- ─── customers ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "customers" (
  "id" serial PRIMARY KEY,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "phone" text,
  "password_hash" text NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "customers_email_idx" ON "customers" ("email");

-- ─── newsletter_subscribers ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS "newsletter_subscribers" (
  "id" serial PRIMARY KEY,
  "email" text NOT NULL UNIQUE,
  "name" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "newsletter_subscribers_email_idx" ON "newsletter_subscribers" ("email");

-- ─── updated_at trigger ──────────────────────────────────────────
CREATE OR REPLACE FUNCTION "spacex_touch_updated_at"()
RETURNS trigger AS $$
BEGIN
  NEW."updated_at" = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS "vehicles_touch_updated_at" ON "vehicles";
CREATE TRIGGER "vehicles_touch_updated_at"
  BEFORE UPDATE ON "vehicles"
  FOR EACH ROW EXECUTE FUNCTION "spacex_touch_updated_at"();

-- ═══════════════════════════════════════════════════════════════════
-- Row Level Security
-- Public (anon key): read vehicles; submit enquiries, viewing requests,
-- sell submissions, financing applications and newsletter signups.
-- Everything else (admin reads/writes, customer account reads) goes
-- through secure server-side endpoints using SUPABASE_SERVICE_ROLE_KEY,
-- which bypasses RLS. The service key must NEVER be NEXT_PUBLIC_.
-- ═══════════════════════════════════════════════════════════════════
ALTER TABLE "vehicles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "enquiries" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "viewing_requests" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sell_submissions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "financing_applications" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "customers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "newsletter_subscribers" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public read vehicles" ON "vehicles";
CREATE POLICY "public read vehicles" ON "vehicles" FOR SELECT USING (true);

DROP POLICY IF EXISTS "public insert enquiries" ON "enquiries";
CREATE POLICY "public insert enquiries" ON "enquiries" FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "public insert viewing_requests" ON "viewing_requests";
CREATE POLICY "public insert viewing_requests" ON "viewing_requests" FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "public insert sell_submissions" ON "sell_submissions";
CREATE POLICY "public insert sell_submissions" ON "sell_submissions" FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "public insert financing_applications" ON "financing_applications";
CREATE POLICY "public insert financing_applications" ON "financing_applications" FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "public insert newsletter" ON "newsletter_subscribers";
CREATE POLICY "public insert newsletter" ON "newsletter_subscribers" FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "public register customers" ON "customers";
CREATE POLICY "public register customers" ON "customers" FOR INSERT WITH CHECK (true);

-- NOTE: admin dashboard reads/writes and customer login/profile reads
-- require SUPABASE_SERVICE_ROLE_KEY on the server. Without it, those
-- endpoints return clear errors instead of leaking data.
