"use client";

import { useRoom } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { money } from "@/lib/format";
import AutoDesignButton from "./AutoDesignButton";

export default function TopBar({ onSnapshot }: { onSnapshot: () => void }) {
  const items = useRoom((s) => s.items);
  const reset = useRoom((s) => s.reset);
  const viewMode = useRoom((s) => s.viewMode);
  const setViewMode = useRoom((s) => s.setViewMode);
  const { user, enabled, signIn, signOut } = useAuth();

  const total = items.reduce((sum, i) => sum + (i.product.price ?? 0), 0);

  return (
    <header className="flex h-14 items-center justify-between border-b border-[var(--border)] bg-white px-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-sm font-bold text-white">
          P
        </div>
        <span className="text-[15px] font-medium tracking-tight">Plop</span>
      </div>

      <div className="flex items-center gap-2">
        {items.length > 0 && (
          <span className="mr-1 text-sm font-medium">{money(total)}</span>
        )}
        <div className="flex items-center rounded-full border border-[var(--border)] bg-[var(--panel-2)] p-0.5 text-sm">
          {(["2d", "3d"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setViewMode(m)}
              className={`rounded-full px-3 py-1 font-medium transition ${
                viewMode === m
                  ? "bg-white text-[var(--text)] card-shadow"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>
        <AutoDesignButton />
        <button
          onClick={onSnapshot}
          className="chip rounded-full px-3.5 py-1.5 text-sm"
        >
          Snapshot
        </button>
        <button
          onClick={reset}
          className="chip hidden rounded-full px-3.5 py-1.5 text-sm md:block"
        >
          New room
        </button>
        <button
          onClick={enabled ? (user ? signOut : signIn) : signIn}
          title={
            user ? (enabled ? "Sign out" : "Guest") : "Sign in"
          }
          className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-white"
        >
          {user?.displayName?.[0]?.toUpperCase() ?? "G"}
        </button>
      </div>
    </header>
  );
}
