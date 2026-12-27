import { getDb, isSupabaseConfigured, isMissingTableError } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return Response.json({
      ok: true,
      db: "unconfigured",
      warning: "Supabase environment variables are not set. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    });
  }
  try {
    const db = getDb();
    if (!db) {
      return Response.json({ ok: false, db: "unconfigured" }, { status: 500 });
    }
    const { count, error } = await db.from("vehicles").select("id", { count: "exact", head: true });
    if (error) {
      if (isMissingTableError(error)) {
        return Response.json({
          ok: true,
          db: "connected",
          tablesReady: false,
          hint: "Supabase is reachable but tables are missing. Apply supabase/schema.sql once in the Supabase SQL editor.",
        });
      }
      throw error;
    }
    return Response.json({ ok: true, db: "connected", tablesReady: true, vehicles: count ?? 0 });
  } catch {
    return Response.json({ ok: false, db: "error" }, { status: 500 });
  }
}
