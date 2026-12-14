import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { toPublicCustomer, customerToRow } from "@/db/mappers";
import { ensureDatabase } from "@/lib/db-bootstrap";
import {
  hashPassword,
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
    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().toLowerCase().slice(0, 160);
    const phone = String(body.phone || "").trim().slice(0, 60);
    const password = String(body.password || "");

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email and password are required" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const { data: existing, error: lookupError } = await db
      .from("customers")
      .select("id")
      .eq("email", email)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const { data, error } = await db
      .from("customers")
      .insert(customerToRow({ name, email, phone: phone || null, passwordHash: hashPassword(password) }))
      .select("id, name, email, phone, created_at")
      .single();
    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
      }
      throw error;
    }

    const customer = toPublicCustomer(data as Record<string, unknown>);
    const res = NextResponse.json({ ok: true, customer }, { status: 201 });
    res.cookies.set(customerCookieName(), createCustomerSession(customer.id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: customerSessionMaxAge(),
    });
    return res;
  } catch (e) {
    console.error("register failed", e);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
