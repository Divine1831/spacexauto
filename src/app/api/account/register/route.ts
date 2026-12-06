import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { ensureDatabase } from "@/lib/db-bootstrap";
import {
  hashPassword,
  createCustomerSession,
  customerCookieName,
  customerSessionMaxAge,
} from "@/lib/customer-auth";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureDatabase();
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

    const [existing] = await db.select().from(customers).where(eq(customers.email, email)).limit(1);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const [row] = await db
      .insert(customers)
      .values({ name, email, phone: phone || null, passwordHash: hashPassword(password) })
      .returning({ id: customers.id, name: customers.name, email: customers.email, phone: customers.phone });

    const res = NextResponse.json({ ok: true, customer: row }, { status: 201 });
    res.cookies.set(customerCookieName(), createCustomerSession(row.id), {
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
