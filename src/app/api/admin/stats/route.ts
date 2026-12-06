import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { vehicles, enquiries, viewingRequests, sellSubmissions, financingApplications } from "@/db/schema";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";
import { count, sum, sql, desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const [[v], [e], [vw], [s], [f]] = await Promise.all([
      db.select({ value: count() }).from(vehicles),
      db.select({ value: count() }).from(enquiries),
      db.select({ value: count() }).from(viewingRequests),
      db.select({ value: count() }).from(sellSubmissions),
      db.select({ value: count() }).from(financingApplications),
    ]);
    const [invValue] = await db
      .select({ value: sum(vehicles.priceUsd) })
      .from(vehicles)
      .where(sql`lower(${vehicles.availability}) <> 'sold'`);
    const byCategory = await db
      .select({ category: vehicles.category, value: count() })
      .from(vehicles)
      .groupBy(vehicles.category);
    const newEnq = await db
      .select({ value: count() })
      .from(enquiries)
      .where(sql`lower(${enquiries.status}) = 'new'`);
    const pendingView = await db
      .select({ value: count() })
      .from(viewingRequests)
      .where(sql`lower(${viewingRequests.status}) = 'pending'`);
    const recent = await db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(5);
    const topViewed = await db.select().from(vehicles).orderBy(desc(vehicles.views)).limit(5);

    return NextResponse.json({
      totals: {
        vehicles: v.value,
        enquiries: e.value,
        viewings: vw.value,
        sellSubmissions: s.value,
        financing: f.value,
        inventoryValueUsd: Number(invValue?.value ?? 0),
        newEnquiries: newEnq[0]?.value ?? 0,
        pendingViewings: pendingView[0]?.value ?? 0,
      },
      byCategory,
      recentEnquiries: recent,
      topViewed: topViewed.map((t) => ({ slug: t.slug, name: t.name, views: t.views })),
    });
  } catch (err) {
    console.error("stats failed", err);
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}
