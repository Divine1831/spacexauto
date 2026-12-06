import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { verifyCustomerSession, customerCookieName } from "@/lib/customer-auth";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const jar = await cookies();
  const id = verifyCustomerSession(jar.get(customerCookieName())?.value);
  if (!id) return NextResponse.json({ authenticated: false }, { status: 401 });
  const [row] = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
  if (!row) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({
    authenticated: true,
    customer: { id: row.id, name: row.name, email: row.email, phone: row.phone, createdAt: row.createdAt },
  });
}

export async function PATCH(req: NextRequest) {
  const jar = await cookies();
  const id = verifyCustomerSession(jar.get(customerCookieName())?.value);
  if (!id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const patch: { name?: string; phone?: string } = {};
    if (body.name) patch.name = String(body.name).slice(0, 120);
    if (body.phone !== undefined) patch.phone = String(body.phone).slice(0, 60);
    const [row] = await db.update(customers).set(patch).where(eq(customers.id, id)).returning({
      id: customers.id,
      name: customers.name,
      email: customers.email,
      phone: customers.phone,
    });
    return NextResponse.json({ ok: true, customer: row });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
