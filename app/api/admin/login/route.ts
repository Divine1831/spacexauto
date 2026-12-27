
import { NextRequest, NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import {
  createAdminSession,
  adminCookieName,
  sessionMaxAge,
  adminPassword,
  adminUsername,
  isAdminConfigured,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!rateLimit(`admin-login:${clientIp(req)}`, 8, 60_000)) {
    return NextResponse.json(
      { error: "Too many login attempts. Wait before trying again." },
      { status: 429 }
    );
  }

  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "Admin authentication is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request." },
        { status: 400 }
      );
    }

    const username = String(body.username ?? "").trim();
    const password =
      typeof body.password === "string" ? body.password : "";

    if (
      username !== adminUsername() ||
      password !== adminPassword()
    ) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = createAdminSession();

    const res = NextResponse.json({ ok: true });

    res.cookies.set(adminCookieName(), token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: sessionMaxAge(),
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
