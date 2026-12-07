import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { toPublicCustomer, customerToRow } from "@/db/mappers";
import { verifyCustomerSession, customerCookieName } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const jar = await cookies();
  const id = verifyCustomerSession(jar.get(customerCookieName())?.value);
  if (!id) return NextResponse.json({ authenticated: false }, { status: 401 });
  const db = getDb();
  if (!db) return NextResponse.json({ authenticated: false }, { status: 401 });
  const { data, error } = await db.from("customers").select("*").eq("id", id).maybeSingle();
  if (error || !data) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({
    authenticated: true,
    customer: toPublicCustomer(data as Record<string, unknown>),
  });
}

export async function PATCH(req: NextRequest) {
  const jar = await cookies();
  const id = verifyCustomerSession(jar.get(customerCookieName())?.value);
  if (!id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const body = await req.json();
    const patch: Record<string, unknown> = {};
    if (body.name) patch.name = String(body.name).slice(0, 120);
    if (body.phone !== undefined) patch.phone = String(body.phone).slice(0, 60);
    const { data, error } = await db
      .from("customers")
      .update(customerToRow(patch))
      .eq("id", id)
      .select("id, name, email, phone, created_at")
      .maybeSingle();
    if (error) throw error;
    return NextResponse.json({
      ok: true,
      customer: data ? toPublicCustomer(data as Record<string, unknown>) : null,
    });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
