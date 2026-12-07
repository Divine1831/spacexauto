import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!rateLimit(`newsletter:${clientIp(req)}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Service is temporarily unavailable" }, { status: 503 });
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase().slice(0, 160);
    const name = body.name ? String(body.name).trim().slice(0, 120) : null;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }
    const { error } = await db
      .from("newsletter_subscribers")
      .upsert({ email, name }, { onConflict: "email", ignoreDuplicates: true });
    if (error) throw error;
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error("newsletter POST failed", e);
    return NextResponse.json({ error: "Subscription failed. Please try again later." }, { status: 500 });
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
      .from("newsletter_subscribers")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw error;
    return NextResponse.json({ subscribers: data ?? [] });
  } catch (e) {
    console.error("newsletter GET failed", e);
    return NextResponse.json({ error: "Failed to load subscribers" }, { status: 500 });
  }
}
