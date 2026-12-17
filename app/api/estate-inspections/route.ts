import { NextRequest, NextResponse } from "next/server";
import { getDb, isMissingTableError } from "@/db";
import { cookies } from "next/headers";
import { verifyCustomerSession, customerCookieName } from "@/lib/customer-auth";
import { headers } from "next/headers";
import { clientIp, rateLimit } from "@/lib/rate-limit";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  if (!rateLimit(`estate-inspection:${clientIp(req)}`, 5, 60_000)) return NextResponse.json({ error: "Too many requests. Please wait before trying again." }, { status: 429 });
  const jar = await cookies();
  const customerId = verifyCustomerSession(jar.get(customerCookieName())?.value);
  const h = await headers();
  const origin = h.get("origin");
  if (origin && origin !== req.nextUrl.origin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Inspection requests are temporarily unavailable." }, { status: 503 });
  try {
    const body = await req.json();
    const name = String(body.name || "").trim().slice(0, 100);
    const email = String(body.email || "").trim().slice(0, 160);
    const phone = String(body.phone || "").trim().slice(0, 40);
    const slug = String(body.propertySlug || "").trim().slice(0, 120);
    const date = String(body.preferredDate || "").trim();
    const message = String(body.message || "").trim().slice(0, 1500);
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || phone.length < 7 || !slug || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < new Date().toISOString().slice(0,10)) return NextResponse.json({ error: "Enter your name, valid email, phone, property and preferred date." }, { status: 400 });
    const { data: property, error: lookupError } = await db.from("properties").select("id,slug,title").eq("slug", slug).eq("published", true).maybeSingle();
    if (lookupError) { if (isMissingTableError(lookupError)) return NextResponse.json({ error: "Property request tables are not installed. Apply the included migration." }, { status: 503 }); throw lookupError; }
    if (!property) return NextResponse.json({ error: "This property is not currently available for enquiries." }, { status: 404 });
    const { error } = await db.from("property_inspections").insert({ property_id: property.id, property_slug: property.slug, property_title: property.title, customer_id: customerId, name, email, phone, preferred_date: date, message, status: "pending" });
    if (error) throw error;
    return NextResponse.json({ ok: true, message: "Your inspection request has been received. The team must confirm availability before it is booked." }, { status: 201 });
  } catch (error) { console.error("inspection POST", error); return NextResponse.json({ error: "Unable to submit your request right now." }, { status: 500 }); }
}
