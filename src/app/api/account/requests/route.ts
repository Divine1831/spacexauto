import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { customers, enquiries, viewingRequests, financingApplications } from "@/db/schema";
import { verifyCustomerSession, customerCookieName } from "@/lib/customer-auth";
import { desc, eq, or } from "drizzle-orm";

export const dynamic = "force-dynamic";

/** Requests belonging to the signed-in customer (matched by verified email). */
export async function GET() {
  const jar = await cookies();
  const id = verifyCustomerSession(jar.get(customerCookieName())?.value);
  if (!id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
    if (!customer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const [enq, views, fin] = await Promise.all([
      db.select().from(enquiries).where(eq(enquiries.email, customer.email)).orderBy(desc(enquiries.createdAt)).limit(50),
      db.select().from(viewingRequests).where(eq(viewingRequests.email, customer.email)).orderBy(desc(viewingRequests.createdAt)).limit(50),
      db.select().from(financingApplications).where(eq(financingApplications.email, customer.email)).orderBy(desc(financingApplications.createdAt)).limit(50),
    ]);
    // Also match legacy rows that only stored the phone number
    let phoneEnq: typeof enq = [];
    if (customer.phone) {
      phoneEnq = await db.select().from(enquiries).where(or(eq(enquiries.phone, customer.phone))).orderBy(desc(enquiries.createdAt)).limit(50);
    }
    const seen = new Set(enq.map((e) => e.id));
    const mergedEnq = [...enq, ...phoneEnq.filter((e) => !seen.has(e.id))];

    return NextResponse.json({ enquiries: mergedEnq, viewings: views, financing: fin });
  } catch (e) {
    console.error("account requests failed", e);
    return NextResponse.json({ error: "Failed to load requests" }, { status: 500 });
  }
}
