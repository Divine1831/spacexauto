import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name || !body.phone) {
      return NextResponse.json({ error: "Name and phone are required" }, { status: 400 });
    }
    const [row] = await db
      .insert(enquiries)
      .values({
        vehicleId: body.vehicleId ?? null,
        vehicleSlug: body.vehicleSlug ?? null,
        vehicleName: body.vehicleName ?? null,
        name: String(body.name).slice(0, 120),
        email: body.email ? String(body.email).slice(0, 160) : null,
        phone: String(body.phone).slice(0, 60),
        message: body.message ? String(body.message).slice(0, 2000) : null,
        type: String(body.type || "vehicle-enquiry").slice(0, 60),
      })
      .returning();
    return NextResponse.json({ ok: true, enquiry: row }, { status: 201 });
  } catch (e) {
    console.error("enquiry POST failed", e);
    return NextResponse.json({ error: "Failed to submit enquiry" }, { status: 500 });
  }
}

export async function GET() {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const rows = await db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(200);
    return NextResponse.json({ enquiries: rows });
  } catch (e) {
    console.error("enquiries GET failed", e);
    return NextResponse.json({ error: "Failed to load enquiries" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (!body.id || !body.status) return NextResponse.json({ error: "id and status required" }, { status: 400 });
    const [row] = await db.update(enquiries).set({ status: String(body.status) }).where(eq(enquiries.id, Number(body.id))).returning();
    return NextResponse.json({ enquiry: row });
  } catch (e) {
    console.error("enquiry PATCH failed", e);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
