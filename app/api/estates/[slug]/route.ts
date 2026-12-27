import { NextRequest, NextResponse } from "next/server";
import { getDb, isMissingTableError } from "@/db";
export const dynamic = "force-dynamic";
export async function GET(_req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Property database is not configured." }, { status: 503 });
  try {
    const { data, error } = await db.from("properties").select("*").eq("slug", slug).eq("published", true).maybeSingle();
    if (error) { if (isMissingTableError(error)) return NextResponse.json({ error: "Property tables are not installed yet." }, { status: 503 }); throw error; }
    if (!data) return NextResponse.json({ error: "Property not found." }, { status: 404 });
    return NextResponse.json({ property: data });
  } catch (error) { console.error("estate detail", error); return NextResponse.json({ error: "Unable to load property." }, { status: 500 }); }
}
