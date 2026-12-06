import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { financingApplications } from "@/db/schema";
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
      .insert(financingApplications)
      .values({
        vehicleId: body.vehicleId ?? null,
        vehicleSlug: body.vehicleSlug ?? null,
        vehicleName: body.vehicleName ?? null,
        name: String(body.name).slice(0, 120),
        email: body.email ? String(body.email).slice(0, 160) : null,
        phone: String(body.phone).slice(0, 60),
        vehiclePriceUsd: body.vehiclePriceUsd ? Math.round(Number(body.vehiclePriceUsd)) : null,
        depositUsd: body.depositUsd ? Math.round(Number(body.depositUsd)) : null,
        termMonths: body.termMonths ? Number(body.termMonths) : null,
        interestRate: body.interestRate ? Math.round(Number(body.interestRate) * 10) : null,
        monthlyPaymentUsd: body.monthlyPaymentUsd ? Math.round(Number(body.monthlyPaymentUsd)) : null,
        employment: body.employment ? String(body.employment).slice(0, 160) : null,
        message: body.message ? String(body.message).slice(0, 2000) : null,
        plan: body.plan ? String(body.plan).slice(0, 60) : "flexible-financing",
      })
      .returning();
    return NextResponse.json({ ok: true, application: row }, { status: 201 });
  } catch (e) {
    console.error("financing POST failed", e);
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 });
  }
}

export async function GET() {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const rows = await db.select().from(financingApplications).orderBy(desc(financingApplications.createdAt)).limit(200);
    return NextResponse.json({ applications: rows });
  } catch (e) {
    console.error("financing GET failed", e);
    return NextResponse.json({ error: "Failed to load applications" }, { status: 500 });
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
    const [row] = await db.update(financingApplications).set({ status: String(body.status) }).where(eq(financingApplications.id, Number(body.id))).returning();
    return NextResponse.json({ application: row });
  } catch (e) {
    console.error("financing PATCH failed", e);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
