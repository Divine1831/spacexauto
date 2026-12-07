import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSession,
  adminCookieName,
  sessionMaxAge,
  adminPassword,
  adminUsername,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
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
