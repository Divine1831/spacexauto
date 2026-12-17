import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/db";
import { ensureDatabase, seedDemoData } from "@/lib/db-bootstrap";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";

export const dynamic = "force-dynamic";

function isAdmin(cookieVal: string | undefined): boolean {
  return verifyAdminSession(cookieVal);
}

/** Database status for the admin dashboard. */
export async function GET() {
  const jar = await cookies();
  if (!isAdmin(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      tablesReady: false,
      vehicles: 0,
      hint: "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then apply supabase/schema.sql once in the Supabase SQL editor.",
    });
  }
  const status = await ensureDatabase();
  return NextResponse.json({
    configured: status.configured,
    tablesReady: status.tablesReady,
    vehicles: status.vehicles,
    hint: status.tablesReady
      ? undefined
      : "Supabase is reachable but tables are missing. Apply supabase/schema.sql once in the Supabase SQL editor.",
  });
}

/** (Re)seed demo inventory. Idempotent — existing slugs are skipped. */
export async function POST() {
  const jar = await cookies();
  if (!isAdmin(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }
  try {
    const { inserted } = await seedDemoData();
    const status = await ensureDatabase();
    return NextResponse.json({ ok: true, inserted, vehicles: status.vehicles });
  } catch (e) {
    console.error("admin seed failed", e);
    return NextResponse.json(
      { error: "Seeding failed. Ensure supabase/schema.sql has been applied to your Supabase project." },
      { status: 500 }
    );
  }
}
