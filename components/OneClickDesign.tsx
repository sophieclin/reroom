"use client";

import { useRoom } from "@/lib/store";
import { useAutoDesign } from "@/lib/useAutoDesign";

export default function OneClickDesign() {
  const configured = useRoom((s) => s.configured);
  const count = useRoom((s) => s.items.length);
  const { run, busy, status } = useAutoDesign();

  // Show the big CTA on an empty room, and keep it while designing.
  if (!configured || (count > 0 && !busy)) return null;

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="pointer-events-auto flex flex-col items-center gap-3 rounded-2xl border border-[var(--border)] bg-white/95 px-8 py-7 text-center card-shadow fade-up">
        <button
          onClick={run}
          disabled={busy}
          className="btn-accent flex items-center gap-2.5 rounded-xl px-8 py-4 text-lg font-semibold shadow-lg disabled:opacity-80"
        >
          {busy ? (
            <span className="h-5 w-5 rounded-full border-2 border-white/40 border-t-white spin" />
          ) : (
            <span className="text-xl">✨</span>
          )}
          Design my room in one click
        </button>
        <div className="max-w-xs text-xs text-[var(--muted)]">
          {status ??
            "AI reads your room and furnishes it with real, shoppable products."}
        </div>
      </div>
    </div>
  );
}
