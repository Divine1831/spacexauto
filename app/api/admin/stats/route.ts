import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, isSupabaseConfigured, isMissingTableError } from "@/db";
import { toEnquiry } from "@/db/mappers";
import { getFallbackCatalog } from "@/lib/catalog-fallback";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function tableCount(
  db: NonNullable<ReturnType<typeof getDb>>,
  table: string
): Promise<number> {
  const { count } = await db.from(table).select("id", { count: "exact", head: true });
  return count ?? 0;
}

export async function GET() {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();
  if (!db) {
    const catalog = getFallbackCatalog();
    const catMap = new Map<string, number>();
    let inventoryValueUsd = 0;
    for (const v of catalog) {
      catMap.set(v.category, (catMap.get(v.category) ?? 0) + 1);
      if (v.availability !== "sold") inventoryValueUsd += v.priceUsd;
    }
    return NextResponse.json({
      configured: false,
      source: "demo-catalog",
      totals: {
        vehicles: catalog.length,
        enquiries: 0,
        viewings: 0,
        sellSubmissions: 0,
        financing: 0,
        inventoryValueUsd,
        newEnquiries: 0,
        pendingViewings: 0,
      },
      byCategory: Array.from(catMap.entries()).map(([category, value]) => ({ category, value })),
      recentEnquiries: [],
      topViewed: [],
    });
  }
  try {
    const [v, e, vw, s, f] = await Promise.all([
      tableCount(db, "vehicles"),
      tableCount(db, "enquiries"),
      tableCount(db, "viewing_requests"),
      tableCount(db, "sell_submissions"),
      tableCount(db, "financing_applications"),
    ]);

    const inv = await db.from("vehicles").select("price_usd, availability").limit(5000);
    if (inv.error && !isMissingTableError(inv.error)) throw inv.error;
    let inventoryValueUsd = 0;
    const catMap = new Map<string, number>();
    for (const r of inv.data ?? []) {
      const row = r as { price_usd?: unknown; availability?: unknown };
      if (String(row.availability ?? "").toLowerCase() !== "sold") {
        inventoryValueUsd += Number(row.price_usd ?? 0);
      }
    }
    const cats = await db.from("vehicles").select("category").limit(5000);
    if (!cats.error && cats.data) {
      for (const r of cats.data) {
        const c = String((r as { category?: unknown }).category ?? "unknown");
        catMap.set(c, (catMap.get(c) ?? 0) + 1);
      }
    }

    const [newEnq, pendingView] = await Promise.all([
      db.from("enquiries").select("id", { count: "exact", head: true }).ilike("status", "new"),
      db.from("viewing_requests").select("id", { count: "exact", head: true }).ilike("status", "pending"),
    ]);

    const recent = await db
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);
    const top = await db
      .from("vehicles")
      .select("slug, name, views")
      .order("views", { ascending: false })
      .limit(5);

    return NextResponse.json({
      configured: isSupabaseConfigured(),
      totals: {
        vehicles: v,
        enquiries: e,
        viewings: vw,
        sellSubmissions: s,
        financing: f,
        inventoryValueUsd,
        newEnquiries: newEnq.count ?? 0,
        pendingViewings: pendingView.count ?? 0,
      },
      byCategory: Array.from(catMap.entries()).map(([category, value]) => ({ category, value })),
      recentEnquiries: (recent.data ?? []).map((r) => toEnquiry(r as Record<string, unknown>)),
      topViewed: (top.data ?? []).map((r) => {
        const row = r as { slug?: unknown; name?: unknown; views?: unknown };
        return { slug: String(row.slug ?? ""), name: String(row.name ?? ""), views: Number(row.views ?? 0) };
      }),
    });
  } catch (err) {
    console.error("stats failed", err);
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}
