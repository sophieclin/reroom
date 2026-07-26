"use client";

import { useState } from "react";
import { useRoom } from "./store";
import { defaultScaleFor, worldFromNormalized, metersToFeet } from "./scale";
import type { Product } from "./types";

interface PlanItem {
  name: string;
  searchQuery: string;
  x: number;
  z: number;
}

/** Shared AI auto-design orchestration used by the top-bar and one-click CTA. */
export function useAutoDesign() {
  const room = useRoom((s) => s.room);
  const clearItems = useRoom((s) => s.clearItems);
  const addItemAt = useRoom((s) => s.addItemAt);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function run() {
    if (busy) return;
    setBusy(true);
    setStatus("Analyzing your room…");
    try {
      const res = await fetch("/api/autodesign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photo: room.photo,
          widthFt: metersToFeet(room.width),
          depthFt: metersToFeet(room.depth),
        }),
      });
      const plan = await res.json();
      if (!res.ok || !Array.isArray(plan.items)) {
        throw new Error(plan?.error || "design failed");
      }

      const items: PlanItem[] = plan.items;
      setStatus(`Sourcing ${items.length} pieces from Channel3…`);

      const sourced = await Promise.all(
        items.map(async (it) => {
          try {
            const r = await fetch("/api/products/search", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ query: it.searchQuery, limit: 1 }),
            });
            const d = await r.json();
            const prod: Product | undefined = d.products?.[0];
            return prod ? { prod, it } : null;
          } catch {
            return null;
          }
        })
      );

      clearItems();
      let n = 0;
      for (const s of sourced) {
        if (!s) continue;
        const pos = worldFromNormalized(s.it.x, s.it.z, room.width, room.depth);
        addItemAt(s.prod, pos, defaultScaleFor(s.prod, room.height));
        n++;
      }
      setStatus(
        n ? `Designed your room · ${n} pieces placed` : "No products found"
      );
    } catch (e) {
      setStatus("Auto-design failed: " + (e instanceof Error ? e.message : e));
    } finally {
      setBusy(false);
      setTimeout(() => setStatus(null), 3500);
    }
  }

  return { run, busy, status };
}
