"use client";

import { useState } from "react";
import { useRoom } from "@/lib/store";
import {
  defaultScaleFor,
  worldFromNormalized,
  metersToFeet,
} from "@/lib/scale";
import type { Product } from "@/lib/types";

interface PlanItem {
  name: string;
  searchQuery: string;
  x: number;
  z: number;
}

export default function AutoDesignButton() {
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

      // fetch a real product for each planned piece, in parallel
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
        const pos = worldFromNormalized(
          s.it.x,
          s.it.z,
          room.width,
          room.depth
        );
        addItemAt(s.prod, pos, defaultScaleFor(s.prod, room.height));
        n++;
      }
      setStatus(
        n ? `✓ Designed your room — ${n} pieces placed` : "No products found"
      );
    } catch (e) {
      setStatus("Auto-design failed: " + (e instanceof Error ? e.message : e));
    } finally {
      setBusy(false);
      setTimeout(() => setStatus(null), 3500);
    }
  }

  return (
    <>
      <button
        onClick={run}
        disabled={busy}
        className="btn-accent flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium disabled:opacity-70"
        title="Let AI furnish the whole room with real products"
      >
        {busy ? (
          <span className="h-3.5 w-3.5 rounded-full border-2 border-white/40 border-t-white spin" />
        ) : (
          <span>✨</span>
        )}
        Auto-Design
      </button>

      {status && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[var(--border)] bg-[var(--panel)] px-4 py-2 text-sm shadow-xl backdrop-blur fade-up">
          {busy && (
            <span className="mr-2 inline-block h-3 w-3 -mb-0.5 rounded-full border-2 border-[var(--border)] border-t-[var(--accent)] spin" />
          )}
          {status}
        </div>
      )}
    </>
  );
}
