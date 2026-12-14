import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { toEnquiry, toViewingRequest, toFinancingApplication } from "@/db/mappers";
import { verifyCustomerSession, customerCookieName } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

/** Requests belonging to the signed-in customer (matched by verified email). */
export async function GET() {
  const jar = await cookies();
  const id = verifyCustomerSession(jar.get(customerCookieName())?.value);
  if (!id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const { data: customer, error: customerError } = await db
      .from("customers")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (customerError) throw customerError;
    if (!customer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const email = String((customer as { email?: unknown }).email ?? "");
    const phone = (customer as { phone?: unknown }).phone
      ? String((customer as { phone?: unknown }).phone)
      : null;

    const [enq, views, fin] = await Promise.all([
      db.from("enquiries").select("*").eq("email", email).order("created_at", { ascending: false }).limit(50),
      db.from("viewing_requests").select("*").eq("email", email).order("created_at", { ascending: false }).limit(50),
      db.from("financing_applications").select("*").eq("email", email).order("created_at", { ascending: false }).limit(50),
    ]);
    if (enq.error) throw enq.error;
    if (views.error) throw views.error;
    if (fin.error) throw fin.error;

    // Also match legacy rows that only stored the phone number
    let phoneRows: Record<string, unknown>[] = [];
    if (phone) {
      const { data } = await db
        .from("enquiries")
        .select("*")
        .eq("phone", phone)
        .order("created_at", { ascending: false })
        .limit(50);
      phoneRows = (data ?? []) as Record<string, unknown>[];
    }
    const seen = new Set((enq.data ?? []).map((e) => (e as { id?: unknown }).id));
    const mergedEnq = [
      ...((enq.data ?? []) as Record<string, unknown>[]),
      ...phoneRows.filter((e) => !seen.has(e.id)),
    ];

    return NextResponse.json({
      enquiries: mergedEnq.map((r) => toEnquiry(r)),
      viewings: ((views.data ?? []) as Record<string, unknown>[]).map((r) => toViewingRequest(r)),
      financing: ((fin.data ?? []) as Record<string, unknown>[]).map((r) => toFinancingApplication(r)),
    });
  } catch (e) {
    console.error("account requests failed", e);
    return NextResponse.json({ error: "Failed to load requests" }, { status: 500 });
  }
}
