import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { toSellSubmission, sellToRow } from "@/db/mappers";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const body = await req.json();
    if (!body.name || !body.phone || !body.manufacturer || !body.model) {
      return NextResponse.json({ error: "Name, phone, manufacturer and model are required" }, { status: 400 });
    }
    const { data, error } = await db
      .from("sell_submissions")
      .insert(
        sellToRow({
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
      )
      .select("*")
      .single();
    if (error) throw error;
    return NextResponse.json({ ok: true, submission: toSellSubmission(data as Record<string, unknown>) }, { status: 201 });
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
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const { data, error } = await db
      .from("sell_submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return NextResponse.json({
      submissions: (data ?? []).map((r) => toSellSubmission(r as Record<string, unknown>)),
    });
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
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const body = await req.json();
    if (!body.id || !body.status) return NextResponse.json({ error: "id and status required" }, { status: 400 });
    const { data, error } = await db
      .from("sell_submissions")
      .update({ status: String(body.status) })
      .eq("id", Number(body.id))
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return NextResponse.json({
      submission: data ? toSellSubmission(data as Record<string, unknown>) : null,
    });
  } catch (e) {
    console.error("sell PATCH failed", e);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
