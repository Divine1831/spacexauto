import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { toEnquiry, enquiryToRow } from "@/db/mappers";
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
      .from("enquiries")
      .insert(
        enquiryToRow({
          vehicleId: body.vehicleId ?? null,
          vehicleSlug: body.vehicleSlug ?? null,
          vehicleName: body.vehicleName ?? null,
          name: String(body.name).slice(0, 120),
          email: body.email ? String(body.email).slice(0, 160) : null,
          phone: String(body.phone).slice(0, 60),
          message: body.message ? String(body.message).slice(0, 2000) : null,
          type: String(body.type || "vehicle-enquiry").slice(0, 60),
        })
      )
      .select("*")
      .single();
    if (error) throw error;
    return NextResponse.json({ ok: true, enquiry: toEnquiry(data as Record<string, unknown>) }, { status: 201 });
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
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const { data, error } = await db
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return NextResponse.json({
      enquiries: (data ?? []).map((r) => toEnquiry(r as Record<string, unknown>)),
    });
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
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const body = await req.json();
    if (!body.id || !body.status) return NextResponse.json({ error: "id and status required" }, { status: 400 });
    const { data, error } = await db
      .from("enquiries")
      .update({ status: String(body.status) })
      .eq("id", Number(body.id))
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return NextResponse.json({
      enquiry: data ? toEnquiry(data as Record<string, unknown>) : null,
    });
  } catch (e) {
    console.error("enquiry PATCH failed", e);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
