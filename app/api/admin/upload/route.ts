import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";

export const dynamic = "force-dynamic";

const BUCKET = "vehicle-images";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

/** Admin-only image upload to Supabase Storage. Returns a public URL. */
export async function POST(req: NextRequest) {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(adminCookieName())?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();
  if (!db) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (!ALLOWED.has(file.type)) {
      return NextResponse.json({ error: "Only JPEG, PNG, WEBP or AVIF images are allowed" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image must be under 5MB" }, { status: 400 });
    }
    const folder = form.get("folder") === "estates" ? "estates" : "vehicles";
    const ext = file.type.split("/")[1] || "jpg";
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    const { error } = await db.storage.from(BUCKET).upload(path, bytes, {
      contentType: file.type,
      upsert: false,
    });
    if (error) {
      if (error.message.toLowerCase().includes("bucket")) {
        return NextResponse.json(
          { error: `Storage bucket "${BUCKET}" not found. Create a public bucket named "${BUCKET}" in Supabase → Storage.` },
          { status: 500 }
        );
      }
      throw error;
    }
    const { data } = db.storage.from(BUCKET).getPublicUrl(path);
    return NextResponse.json({ ok: true, url: data.publicUrl, path }, { status: 201 });
  } catch (e) {
    console.error("upload failed", e);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
