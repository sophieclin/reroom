"use client";

import { useEffect, useRef } from "react";
import { useRoom } from "@/lib/store";

/** Generates 2 matching side-wall images (Nebius describes -> fal Flux draws). */
export default function AutoWalls() {
  const configured = useRoom((s) => s.configured);
  const room = useRoom((s) => s.room);
  const setRoom = useRoom((s) => s.setRoom);
  const genFor = useRef<string | null>(null);

  useEffect(() => {
    if (!configured || !room.photo) return;
    if (room.photoLeft && room.photoRight) return;
    if (genFor.current === room.photo) return;
    genFor.current = room.photo;

    (async () => {
      try {
        const r = await fetch("/api/walls", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ photo: room.photo, wallColorHint: room.wallColor }),
        });
        const d = await r.json();
        if (r.ok && d.left && d.right) {
          setRoom({ photoLeft: d.left, photoRight: d.right });
        }
      } catch {
        /* keep solid-color side walls on failure */
      }
    })();
  }, [configured, room.photo, room.photoLeft, room.photoRight, room.wallColor, setRoom]);

  return null;
}
