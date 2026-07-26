import { NextRequest, NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

export const runtime = "nodejs";
export const maxDuration = 120;

const NEBIUS = "https://api.studio.nebius.com/v1/chat/completions";
const VLM = "Qwen/Qwen2.5-VL-72B-Instruct";

async function describeWalls(photo: string, key: string): Promise<string | null> {
  try {
    const res = await fetch(NEBIUS, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: VLM,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "In one short phrase (under 15 words), describe this room's walls for an image generator: wall color, paint/material, lighting, and any windows. Reply with only the phrase.",
              },
              { type: "image_url", image_url: { url: photo } },
            ],
          },
        ],
        max_tokens: 60,
        temperature: 0.2,
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) return null;
    const d = await res.json();
    const t = (d?.choices?.[0]?.message?.content || "").trim().replace(/^["']|["']$/g, "");
    return t || null;
  } catch {
    return null;
  }
}

async function genWall(desc: string, side: string): Promise<string | null> {
  const prompt = `empty interior ${side} wall of a room, ${desc}, straight-on eye-level view, photorealistic, evenly lit, no furniture, no people`;
  const r = await fal.subscribe("fal-ai/flux/schnell", {
    input: { prompt, image_size: "landscape_4_3", num_images: 1 },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d: any = (r as any)?.data ?? r;
  return d?.images?.[0]?.url ?? null;
}

export async function POST(req: NextRequest) {
  const falKey = process.env.FAL_KEY;
  const nebiusKey = process.env.NEBIUS_API_KEY;
  if (!falKey) {
    return NextResponse.json({ error: "Missing FAL_KEY" }, { status: 501 });
  }
  fal.config({ credentials: falKey });

  const { photo, wallColorHint } = await req.json().catch(() => ({}));

  let desc: string | null = null;
  if (photo && nebiusKey) desc = await describeWalls(photo, nebiusKey);
  if (!desc) desc = `plain ${wallColorHint || "warm white"} painted wall, soft natural light`;

  try {
    const [left, right] = await Promise.all([
      genWall(desc, "left"),
      genWall(desc, "right"),
    ]);
    if (!left || !right) {
      return NextResponse.json({ error: "No image returned" }, { status: 502 });
    }
    return NextResponse.json({ left, right, description: desc });
  } catch (err) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const msg = (err as any)?.message || String(err);
    return NextResponse.json({ error: "Wall generation failed", detail: msg }, { status: 502 });
  }
}
