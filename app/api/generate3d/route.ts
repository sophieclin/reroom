import { NextRequest, NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

export const runtime = "nodejs";
export const maxDuration = 300;

// Per-process cache so a re-generated product returns instantly (great for demos).
const cache = new Map<string, string>();

export async function POST(req: NextRequest) {
  const key = process.env.FAL_KEY;
  if (!key) {
    return NextResponse.json({ error: "Missing FAL_KEY" }, { status: 501 });
  }

  const { imageUrl } = await req.json().catch(() => ({}));
  if (!imageUrl || typeof imageUrl !== "string") {
    return NextResponse.json({ error: "imageUrl required" }, { status: 400 });
  }

  if (cache.has(imageUrl)) {
    return NextResponse.json({ glbUrl: cache.get(imageUrl), cached: true });
  }

  fal.config({ credentials: key });

  try {
    const result = await fal.subscribe("fal-ai/trellis-2", {
      input: { image_url: imageUrl },
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const d: any = (result as any)?.data ?? result;
    const glbUrl =
      d?.model_glb?.url ??
      d?.model_mesh?.url ??
      d?.glb?.url ??
      d?.mesh?.url ??
      d?.model?.url ??
      null;

    if (!glbUrl) {
      return NextResponse.json(
        { error: "No GLB in TRELLIS response", raw: d },
        { status: 502 }
      );
    }

    cache.set(imageUrl, glbUrl);
    return NextResponse.json({ glbUrl });
  } catch (err) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const msg = (err as any)?.message || String(err);
    return NextResponse.json(
      { error: "TRELLIS generation failed", detail: msg },
      { status: 502 }
    );
  }
}
