import { NextRequest } from "next/server";

export const runtime = "nodejs";

/**
 * Same-origin asset proxy so three.js can load Channel3 product textures and
 * fal.media GLB meshes without hitting cross-origin / CORS restrictions on
 * <canvas> textures. Streams the upstream body through rather than buffering it
 * in memory, so multi-megabyte GLB meshes don't spike memory or stall.
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url || !/^https?:\/\//.test(url)) {
    return new Response("missing or invalid url", { status: 400 });
  }

  try {
    // 60s: GLB meshes from fal.media are ~15-20MB and slow on a cold fetch.
    const upstream = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Plop image proxy)" },
      signal: AbortSignal.timeout(60000),
    });
    if (!upstream.ok) {
      return new Response(`upstream ${upstream.status}`, { status: 502 });
    }
    const headers: Record<string, string> = {
      "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=86400, immutable",
      "Access-Control-Allow-Origin": "*",
    };
    const len = upstream.headers.get("content-length");
    if (len) headers["Content-Length"] = len;
    return new Response(upstream.body, { headers });
  } catch (err) {
    return new Response(`proxy error: ${String(err)}`, { status: 502 });
  }
}
