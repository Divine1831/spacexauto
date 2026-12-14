import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const jar = await cookies();
  const ok = verifyAdminSession(jar.get(adminCookieName())?.value);
  if (!ok) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({ authenticated: true, user: "admin" });
}
