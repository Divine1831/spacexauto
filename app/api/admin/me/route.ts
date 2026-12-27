
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  verifyAdminSession,
  adminCookieName,
  isAdminConfigured,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401 }
    );
  }

  const jar = await cookies();
  const token = jar.get(adminCookieName())?.value;

  const authenticated = verifyAdminSession(token);

  if (!authenticated) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    user: "admin",
  });
}
