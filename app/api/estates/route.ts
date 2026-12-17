import { NextRequest, NextResponse } from "next/server";
import { getDb, isMissingTableError } from "@/db";

export const dynamic = "force-dynamic";
const clean = (v: string) => v.replace(/[%,()]/g, "").trim().slice(0, 100);

export async function GET(req: NextRequest) {
  const db = getDb();
  if (!db) return NextResponse.json({ properties: [], configured: false, message: "Property database is not configured." });
  const search = clean(req.nextUrl.searchParams.get("search") || "");
  const type = clean(req.nextUrl.searchParams.get("type") || "");
  const listing = clean(req.nextUrl.searchParams.get("listing") || "");
  try {
    let query = db.from("properties").select("id,slug,title,property_type,listing_type,price,currency,location,bedrooms,bathrooms,parking_spaces,floor_area,land_area,description,amenities,images,availability,featured,created_at", { count: "exact" }).eq("published", true);
    if (search) query = query.or(`title.ilike.%${search}%,location.ilike.%${search}%,description.ilike.%${search}%`);
    if (type) query = query.eq("property_type", type);
    if (listing) query = query.eq("listing_type", listing);
    const { data, error, count } = await query.order("featured", { ascending: false }).order("created_at", { ascending: false }).limit(48);
    if (error) {
      if (isMissingTableError(error)) return NextResponse.json({ properties: [], configured: true, setupRequired: true, message: "Apply the included Supabase migration to activate property listings." });
      throw error;
    }
    return NextResponse.json({ properties: data ?? [], total: count ?? 0, configured: true });
  } catch (error) {
    console.error("estates GET", error);
    return NextResponse.json({ error: "Unable to load property listings." }, { status: 500 });
  }
}
