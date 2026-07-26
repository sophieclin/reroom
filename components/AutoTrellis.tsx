"use client";

import { useEffect, useRef } from "react";
import { useRoom } from "@/lib/store";

const ENABLED = process.env.NEXT_PUBLIC_TRELLIS_ENABLED === "1";

/** Automatically generates a real TRELLIS-2 3D mesh for every placed product. */
export default function AutoTrellis() {
  const items = useRoom((s) => s.items);
  const updateItem = useRoom((s) => s.updateItem);
  const attempted = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!ENABLED) return;
    for (const it of items) {
      // Demo pieces ship with a pre-baked local GLB — never regenerate them
      // (that would burn fal credits), even if their mesh is toggled to 2D.
      if (it.demo) continue;
      if (it.glbUrl || it.generating || !it.product.image) continue;
      if (attempted.current.has(it.uid)) continue;
      attempted.current.add(it.uid);
      updateItem(it.uid, { generating: true });
      fetch("/api/generate3d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: it.product.image }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d?.glbUrl) updateItem(it.uid, { glbUrl: d.glbUrl, generating: false });
          else updateItem(it.uid, { generating: false });
        })
        .catch(() => updateItem(it.uid, { generating: false }));
    }
  }, [items, updateItem]);

  return null;
}
