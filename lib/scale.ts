import type { Product } from "./types";

const UNIT_TO_M: Record<string, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  in: 0.0254,
  ft: 0.3048,
};

export function toMeters(n?: number | null, unit?: string | null): number | null {
  if (!n || n <= 0) return null;
  const u = (unit || "in").toLowerCase();
  return n * (UNIT_TO_M[u] ?? 0.0254);
}

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

// Fallback real-world heights (meters) by category / title keyword.
const CATEGORY_HEIGHT_M: [RegExp, number][] = [
  [/sectional|sofa|couch|loveseat|settee/, 0.85],
  [/dining table/, 0.75],
  [/coffee table|cocktail table/, 0.45],
  [/side table|end table|nightstand/, 0.55],
  [/table lamp/, 0.5],
  [/floor lamp/, 1.6],
  [/lamp|sconce/, 0.6],
  [/bookshelf|bookcase|shelf|shelving|etagere/, 1.8],
  [/tv stand|media console|credenza|console/, 0.5],
  [/armchair|accent chair|recliner|lounge chair|chair/, 0.9],
  [/rug|carpet|mat/, 0.04],
  [/bed frame|headboard|mattress|bed/, 1.0],
  [/desk/, 0.75],
  [/dresser|cabinet|wardrobe|armoire/, 1.1],
  [/plant|tree|planter|fern/, 1.3],
  [/mirror/, 1.4],
  [/art|painting|poster|canvas|wall/, 0.9],
  [/ottoman|pouf|stool|bench/, 0.45],
];

/** Rendered height in meters — real Channel3 dimensions first, else category guess. */
export function defaultScaleFor(product: Product, maxHeight = 2.6): number {
  const real = toMeters(product.dimensions?.height, product.dimensions?.unit);
  if (real) return clamp(real, 0.15, maxHeight);
  const hay = `${product.category ?? ""} ${product.title ?? ""}`.toLowerCase();
  for (const [re, h] of CATEGORY_HEIGHT_M) if (re.test(hay)) return h;
  return 1.0;
}

/** Map a normalized (-1..1) plan coordinate onto the real room footprint. */
export function worldFromNormalized(
  x: number,
  z: number,
  width: number,
  depth: number
): [number, number, number] {
  const mx = Math.max(0.1, width / 2 - 0.4);
  const mz = Math.max(0.1, depth / 2 - 0.4);
  return [clamp(x, -1, 1) * mx, 0, clamp(z, -1, 1) * mz];
}

export function metersToFeet(m: number) {
  return Math.round(m / 0.3048);
}
