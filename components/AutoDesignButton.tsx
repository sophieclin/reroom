"use client";

import { useAutoDesign } from "@/lib/useAutoDesign";

export default function AutoDesignButton() {
  const { run, busy, status } = useAutoDesign();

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
