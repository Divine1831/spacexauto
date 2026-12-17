import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { toPublicCustomer } from "@/db/mappers";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";

export const dynamic = "force-dynamic";

function isAdmin(cookieVal: string | undefined): boolean {
  return verifyAdminSession(cookieVal);
}

/** List customer accounts (password hashes never leave the server). */
export async function GET() {
  const jar = await cookies();
  if (!isAdmin(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const { data, error } = await db
      .from("customers")
      .select("id, name, email, phone, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return NextResponse.json({
      users: (data ?? []).map((r) => toPublicCustomer(r as Record<string, unknown>)),
    });
  } catch (e) {
    console.error("admin users GET failed", e);
    return NextResponse.json({ error: "Failed to load users" }, { status: 500 });
  }
}

/** Delete a customer account (confirmation handled in the dashboard). */
export async function DELETE(req: NextRequest) {
  const jar = await cookies();
  if (!isAdmin(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    const { data, error } = await db.from("customers").delete().eq("id", id).select("id").maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("admin users DELETE failed", e);
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}
