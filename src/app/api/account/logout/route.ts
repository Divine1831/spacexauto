import { NextResponse } from "next/server";
import { customerCookieName } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(customerCookieName(), "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
