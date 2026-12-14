import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  if (!rateLimit(`assistant:${clientIp(req)}`, 12, 60_000)) return NextResponse.json({ error: "Please wait a moment before sending another question." }, { status: 429 });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return NextResponse.json({ error: "SPACEX AI is not configured yet. Add OPENAI_API_KEY on your hosting environment to activate the assistant." }, { status: 503 });
  try {
    const body = await req.json();
    const question = String(body.message || "").trim().slice(0, 1200);
    if (question.length < 2) return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
    const db = getDb();
    let inventory = "Inventory database is unavailable; do not claim specific listings are available.";
    if (db) {
      const { data } = await db.from("vehicles").select("name,manufacturer,model,year,price_usd,availability,slug").neq("availability", "sold").limit(30);
      inventory = JSON.stringify(data ?? []);
    }
    const response = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", temperature: 0.3, messages: [{ role: "system", content: `You are SPACEX AI, a helpful website guide. Only claim current vehicle availability when supported by this inventory snapshot. Do not invent properties, prices, specifications, contact details, or appointments. For property listings say to browse /estates because the property inventory may be separate. SPACEX AUTO is independent and is not affiliated with SpaceX Inc or Tesla. You provide general information, not financial advice. Inventory snapshot: ${inventory}` }, { role: "user", content: question }] }) });
    const data = await response.json();
    if (!response.ok) { console.error("AI provider error", response.status); return NextResponse.json({ error: "The assistant is temporarily unavailable. Please try again later." }, { status: 502 }); }
    const answer = data.choices?.[0]?.message?.content;
    if (typeof answer !== "string") throw new Error("Empty AI response");
    return NextResponse.json({ answer });
  } catch (error) { console.error("assistant POST", error); return NextResponse.json({ error: "Unable to answer right now." }, { status: 500 }); }
}
