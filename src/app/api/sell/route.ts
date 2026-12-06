import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { sellSubmissions } from "@/db/schema";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name || !body.phone || !body.manufacturer || !body.model) {
      return NextResponse.json({ error: "Name, phone, manufacturer and model are required" }, { status: 400 });
    }
    const [row] = await db
      .insert(sellSubmissions)
      .values({
        name: String(body.name).slice(0, 120),
        email: body.email ? String(body.email).slice(0, 160) : null,
        phone: String(body.phone).slice(0, 60),
        manufacturer: String(body.manufacturer).slice(0, 120),
        model: String(body.model).slice(0, 120),
        year: body.year ? Number(body.year) : null,
        mileageKm: body.mileageKm ? Number(body.mileageKm) : null,
        condition: body.condition ? String(body.condition).slice(0, 60) : null,
        priceExpectationUsd: body.priceExpectationUsd ? Math.round(Number(body.priceExpectationUsd)) : null,
        description: body.description ? String(body.description).slice(0, 3000) : null,
        images: Array.isArray(body.images) ? body.images.slice(0, 10) : [],
      })
      .returning();
    return NextResponse.json({ ok: true, submission: row }, { status: 201 });
  } catch (e) {
    console.error("sell POST failed", e);
    return NextResponse.json({ error: "Failed to submit vehicle" }, { status: 500 });
  }
}

export async function GET() {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const rows = await db.select().from(sellSubmissions).orderBy(desc(sellSubmissions.createdAt)).limit(200);
    return NextResponse.json({ submissions: rows });
  } catch (e) {
    console.error("sell GET failed", e);
    return NextResponse.json({ error: "Failed to load submissions" }, { status: 500 });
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
    const [row] = await db.update(sellSubmissions).set({ status: String(body.status) }).where(eq(sellSubmissions.id, Number(body.id))).returning();
    return NextResponse.json({ submission: row });
  } catch (e) {
    console.error("sell PATCH failed", e);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
