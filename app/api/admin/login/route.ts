import { NextRequest, NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import {
  createAdminSession,
  adminCookieName,
  sessionMaxAge,
  adminPassword,
  adminUsername,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!rateLimit(`admin-login:${clientIp(req)}`, 8, 60_000)) return NextResponse.json({ error: "Too many login attempts. Wait before trying again." }, { status: 429 });
  if (process.env.NODE_ENV === "production" && (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET)) return NextResponse.json({ error: "Admin credentials are not securely configured. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET." }, { status: 503 });
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    if (username === adminUsername() && password === adminPassword()) {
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
    }
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
