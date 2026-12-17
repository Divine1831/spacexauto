import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { toCustomer, toPublicCustomer } from "@/db/mappers";
import { ensureDatabase } from "@/lib/db-bootstrap";
import {
  verifyPassword,
  createCustomerSession,
  customerCookieName,
  customerSessionMaxAge,
} from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureDatabase();
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }
    const { data, error } = await db.from("customers").select("*").eq("email", email).maybeSingle();
    if (error) throw error;
    if (!data) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    const row = toCustomer(data as Record<string, unknown>);
    if (!verifyPassword(password, row.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    const res = NextResponse.json({ ok: true, customer: toPublicCustomer(data as Record<string, unknown>) });
    res.cookies.set(customerCookieName(), createCustomerSession(row.id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: customerSessionMaxAge(),
    });
    return res;
  } catch (e) {
    console.error("customer login failed", e);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
