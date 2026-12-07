import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { toFinancingApplication, financingToRow } from "@/db/mappers";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const body = await req.json();
    if (!body.name || !body.phone) {
      return NextResponse.json({ error: "Name and phone are required" }, { status: 400 });
    }
    const { data, error } = await db
      .from("financing_applications")
      .insert(
        financingToRow({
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
      )
      .select("*")
      .single();
    if (error) throw error;
    return NextResponse.json({ ok: true, application: toFinancingApplication(data as Record<string, unknown>) }, { status: 201 });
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
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const { data, error } = await db
      .from("financing_applications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return NextResponse.json({
      applications: (data ?? []).map((r) => toFinancingApplication(r as Record<string, unknown>)),
    });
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
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const body = await req.json();
    if (!body.id || !body.status) return NextResponse.json({ error: "id and status required" }, { status: 400 });
    const { data, error } = await db
      .from("financing_applications")
      .update({ status: String(body.status) })
      .eq("id", Number(body.id))
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return NextResponse.json({
      application: data ? toFinancingApplication(data as Record<string, unknown>) : null,
    });
  } catch (e) {
    console.error("financing PATCH failed", e);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
