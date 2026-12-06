import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { ensureDatabase } from "@/lib/db-bootstrap";
import {
  verifyPassword,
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
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }
    const [row] = await db.select().from(customers).where(eq(customers.email, email)).limit(1);
    if (!row || !verifyPassword(password, row.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    const res = NextResponse.json({
      ok: true,
      customer: { id: row.id, name: row.name, email: row.email, phone: row.phone },
    });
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
