import { NextRequest, NextResponse } from "next/server";
import type { Product } from "@/lib/types";

const CHANNEL3_URL = "https://api.trychannel3.com/v0/search";

export const runtime = "nodejs";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalize(p: any): Product {
  const images: any[] = Array.isArray(p?.images) ? p.images : [];
  const mainImage =
    images.find((i) => i?.is_main_image)?.url ?? images[0]?.url ?? null;

  const offers: any[] = Array.isArray(p?.offers) ? p.offers : [];
  const offer = offers[0] ?? {};

  const brand = Array.isArray(p?.brands) ? p.brands[0]?.name ?? null : null;
  const category =
    p?.category?.title ??
    (Array.isArray(p?.categories) ? p.categories[0] ?? null : null);

  // Channel3 offer.price can be a nested object { price, compare_at_price, currency }
  // or (older shape) a flat number. Handle both.
  const rawPrice = offer?.price;
  const priceNumber =
    typeof rawPrice === "number"
      ? rawPrice
      : typeof rawPrice?.price === "number"
      ? rawPrice.price
      : typeof p?.price === "number"
      ? p.price
      : null;
  const currency = rawPrice?.currency ?? offer?.currency ?? "USD";

  const dims = offer?.dimensions
    ? {
        length: offer.dimensions?.length?.number ?? offer.dimensions?.length,
        width: offer.dimensions?.width?.number ?? offer.dimensions?.width,
        height: offer.dimensions?.height?.number ?? offer.dimensions?.height,
        unit:
          offer.dimensions?.length?.unit ??
          offer.dimensions?.height?.unit ??
          "in",
      }
    : null;

  return {
    id: String(p?.id ?? cryptoId()),
    title: p?.title ?? "Untitled product",
    description: p?.description ?? null,
    image: mainImage,
    price: priceNumber,
    currency,
    buyUrl: offer?.url ?? p?.url ?? null,
    retailer: offer?.domain ?? offer?.retailer ?? null,
    brand,
    category,
    commissionRate:
      typeof offer?.commission_rate === "number" ? offer.commission_rate : null,
    dimensions: dims,
  };
}

function cryptoId() {
  return Math.random().toString(36).slice(2, 10);
}

export async function POST(req: NextRequest) {
  const key = process.env.CHANNEL3_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Missing CHANNEL3_API_KEY" },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const query: string = body?.query ?? "";
  const limit: number = body?.limit ?? 12;
  const filters = body?.filters;

  if (!query.trim()) {
    return NextResponse.json({ products: [] });
  }

  try {
    const res = await fetch(CHANNEL3_URL, {
      method: "POST",
      headers: {
        "x-api-key": key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        limit,
        ...(filters ? { filters } : {}),
        config: { currency: "USD", country: "US", language: "en" },
      }),
      // Channel3 can be slow on cold queries
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return NextResponse.json(
        { error: `Channel3 responded ${res.status}`, detail },
        { status: 502 }
      );
    }

    const data = await res.json();
    const raw = Array.isArray(data) ? data : data?.products ?? [];
    const products = raw.map(normalize).filter((p: Product) => p.image);
    return NextResponse.json({ products });
  } catch (err) {
    return NextResponse.json(
      { error: "Channel3 request failed", detail: String(err) },
      { status: 502 }
    );
  }
}
