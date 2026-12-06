import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { viewingRequests } from "@/db/schema";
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
      .insert(viewingRequests)
      .values({
        vehicleId: body.vehicleId ?? null,
        vehicleSlug: body.vehicleSlug ?? null,
        vehicleName: body.vehicleName ?? null,
        name: String(body.name).slice(0, 120),
        email: body.email ? String(body.email).slice(0, 160) : null,
        phone: String(body.phone).slice(0, 60),
        date: body.date ? String(body.date).slice(0, 40) : null,
        time: body.time ? String(body.time).slice(0, 40) : null,
        location: body.location ? String(body.location).slice(0, 160) : "SPACEX Showroom, Lagos",
        message: body.message ? String(body.message).slice(0, 2000) : null,
      })
      .returning();
    return NextResponse.json({ ok: true, viewing: row }, { status: 201 });
  } catch (e) {
    console.error("viewing POST failed", e);
    return NextResponse.json({ error: "Failed to submit viewing request" }, { status: 500 });
  }
}

export async function GET() {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const rows = await db.select().from(viewingRequests).orderBy(desc(viewingRequests.createdAt)).limit(200);
    return NextResponse.json({ viewings: rows });
  } catch (e) {
    console.error("viewings GET failed", e);
    return NextResponse.json({ error: "Failed to load viewing requests" }, { status: 500 });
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
    const [row] = await db.update(viewingRequests).set({ status: String(body.status) }).where(eq(viewingRequests.id, Number(body.id))).returning();
    return NextResponse.json({ viewing: row });
  } catch (e) {
    console.error("viewing PATCH failed", e);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
