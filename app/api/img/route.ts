import { NextRequest } from "next/server";

export const runtime = "nodejs";

/**
 * Same-origin image proxy so three.js can load Channel3 product textures
 * without hitting cross-origin / CORS restrictions on <canvas> textures.
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url || !/^https?:\/\//.test(url)) {
    return new Response("missing or invalid url", { status: 400 });
  }

  try {
    const upstream = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Roomcart image proxy)" },
      signal: AbortSignal.timeout(15000),
    });
    if (!upstream.ok) {
      return new Response(`upstream ${upstream.status}`, { status: 502 });
    }
    const buf = await upstream.arrayBuffer();
    return new Response(buf, {
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
        "Cache-Control": "public, max-age=86400, immutable",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return new Response(`proxy error: ${String(err)}`, { status: 502 });
  }
}
