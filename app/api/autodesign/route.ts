import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const NEBIUS_URL = "https://api.studio.nebius.com/v1/chat/completions";
const MODEL = "Qwen/Qwen2.5-VL-72B-Instruct";

function stripFences(s: string) {
  return s
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function coerceNum(v: any): number {
  const n = typeof v === "number" ? v : parseFloat(v);
  if (Number.isNaN(n)) return 0;
  return Math.max(-1, Math.min(1, n));
}

export async function POST(req: NextRequest) {
  const key = process.env.NEBIUS_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Missing NEBIUS_API_KEY" },
      { status: 501 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const { photo, style, widthFt = 14, depthFt = 13 } = body;

  const system = `You are an expert interior designer furnishing a room that is ${widthFt} ft wide (x axis) by ${depthFt} ft deep (z axis).
Choose a set of furniture appropriate to that size — a small room gets fewer pieces, do NOT overcrowd. Anchor large pieces (sofa, bed, shelving) against the walls and keep the center walkable.
Coordinates: x from -1 (left wall) to +1 (right wall), z from -1 (back wall) to +1 (front/open side). Spread items out so they do not overlap.`;

  const schema = `{"style": string, "palette": [hex strings], "items": [{"name": string, "searchQuery": string, "x": number, "z": number}]}`;
  const userText = `Design this room and return ONLY strict JSON matching: ${schema}
- searchQuery must be a concrete, shoppable product query, e.g. "modern gray fabric 3-seat sofa", "round wood coffee table", "arc floor lamp".
- Include 4-7 items for a normal room.${
    style ? `\n- Style preference: ${style}.` : ""
  }
- If a room photo is provided, match its lighting, wall color and vibe.`;

  const userContent = photo
    ? [
        { type: "text", text: userText },
        { type: "image_url", image_url: { url: photo } },
      ]
    : [{ type: "text", text: userText }];

  try {
    const res = await fetch(NEBIUS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: userContent },
        ],
        temperature: 0.5,
        max_tokens: 900,
      }),
      signal: AbortSignal.timeout(55000),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return NextResponse.json(
        { error: `Nebius ${res.status}`, detail },
        { status: 502 }
      );
    }

    const data = await res.json();
    let text: string = data?.choices?.[0]?.message?.content ?? "";
    text = stripFences(text);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let plan: any = null;
    try {
      plan = JSON.parse(text);
    } catch {
      const m = text.match(/\{[\s\S]*\}/);
      if (m) {
        try {
          plan = JSON.parse(m[0]);
        } catch {
          plan = null;
        }
      }
    }

    if (!plan || !Array.isArray(plan.items)) {
      return NextResponse.json(
        { error: "Could not parse design plan", raw: text.slice(0, 500) },
        { status: 502 }
      );
    }

    plan.items = plan.items
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .slice(0, 10)
      .map((it: any) => ({
        name: String(it?.name || it?.searchQuery || "item"),
        searchQuery: String(it?.searchQuery || it?.name || "furniture"),
        x: coerceNum(it?.x),
        z: coerceNum(it?.z),
      }));

    return NextResponse.json({
      style: plan.style ?? null,
      palette: Array.isArray(plan.palette) ? plan.palette.slice(0, 6) : [],
      items: plan.items,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Auto-design failed", detail: String(err) },
      { status: 502 }
    );
  }
}
