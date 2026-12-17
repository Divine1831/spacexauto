
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!rateLimit(`assistant:${clientIp(req)}`, 12, 60_000)) {
    return NextResponse.json(
      { error: "Please wait before sending another question." },
      { status: 429 }
    );
  }

  const key = process.env.OPENAI_API_KEY;

  if (!key) {
    return NextResponse.json(
      { error: "SPACEX AI is not configured. Add OPENAI_API_KEY in Vercel." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const question = String(body?.message ?? "").trim().slice(0, 1200);

    if (question.length < 2) {
      return NextResponse.json(
        { error: "Please enter a question." },
        { status: 400 }
      );
    }

    let inventory =
      "Inventory database unavailable. Do not claim specific listings are available.";

    const db = getDb();

    if (db) {
      const { data, error } = await db
        .from("vehicles")
        .select("name,manufacturer,model,year,price_usd,availability,slug")
        .neq("availability", "sold")
        .limit(30);

      if (!error && data) {
        inventory = JSON.stringify(data);
      }
    }

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.3,
          messages: [
            {
              role: "system",
              content: `You are SPACEX AI, a helpful website guide.

Help visitors navigate the SPACEX Auto platform, explore vehicles, compare listings, and understand enquiries.

Only claim vehicle availability when supported by this inventory snapshot.

Never invent property listings, prices, specifications, contact details, or appointments.

For properties, direct visitors to /estates.

SPACEX Auto is independent and is not affiliated with SpaceX Inc or Tesla.

Provide general information, not financial advice.

Inventory snapshot: ${inventory}`,
            },
            {
              role: "user",
              content: question,
            },
          ],
        }),
        signal: AbortSignal.timeout(25000),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenAI API error:", {
        status: response.status,
        error: data?.error?.message || "Unknown provider error",
        type: data?.error?.type,
        code: data?.error?.code,
      });

      return NextResponse.json(
        {
          error:
            response.status === 401
              ? "SPACEX AI authentication failed. Check the API key."
              : response.status === 429
                ? "SPACEX AI has reached an API usage or rate limit. Check your OpenAI usage and billing."
                : "SPACEX AI could not reach the AI service. Please try again later.",
        },
        { status: 502 }
      );
    }

    const answer = data.choices?.[0]?.message?.content;

    if (typeof answer !== "string" || !answer.trim()) {
      throw new Error("Empty AI response");
    }

    return NextResponse.json({ answer: answer.trim() });
  } catch (error) {
    console.error("SPACEX assistant error:", error);

    return NextResponse.json(
      {
        error: "SPACEX AI encountered a server error. Please try again.",
      },
      { status: 500 }
    );
  }
}
