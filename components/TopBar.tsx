"use client";

import { useRoom } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { money } from "@/lib/format";
import AutoDesignButton from "./AutoDesignButton";

export default function TopBar({ onSnapshot }: { onSnapshot: () => void }) {
  const items = useRoom((s) => s.items);
  const room = useRoom((s) => s.room);
  const reset = useRoom((s) => s.reset);
  const { user, enabled, signIn, signOut } = useAuth();

  const total = items.reduce((sum, i) => sum + (i.product.price ?? 0), 0);

  return (
    <header className="flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--panel)] px-4">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)] text-sm font-black">
          R
        </div>
        <div className="leading-tight">
          <div className="text-sm font-bold">Roomcart</div>
          <div className="text-[10px] text-[var(--muted)]">
            Design in 3D · buy the whole room
          </div>
        </div>
        <span className="ml-2 hidden rounded-full bg-[var(--panel-2)] px-2 py-0.5 text-xs text-[var(--muted)] sm:inline">
          {room.name}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-1 rounded-lg bg-[var(--panel-2)] px-3 py-1.5 sm:flex">
          <span className="text-xs text-[var(--muted)]">Room total</span>
          <span className="text-sm font-bold text-[var(--good)]">
            {money(total)}
          </span>
        </div>
        <AutoDesignButton />
        <button
          onClick={onSnapshot}
          className="rounded-lg border border-[var(--border)] bg-[var(--panel-2)] px-3 py-1.5 text-sm hover:border-[var(--accent)]"
        >
          ⤓ Snapshot
        </button>
        <button
          onClick={reset}
          className="hidden rounded-lg border border-[var(--border)] bg-[var(--panel-2)] px-3 py-1.5 text-sm hover:border-[var(--accent)] md:block"
        >
          New room
        </button>

        {user ? (
          <button
            onClick={enabled ? signOut : signIn}
            className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--panel-2)] px-3 py-1.5 text-sm hover:border-[var(--accent)]"
            title={enabled ? "Sign out" : "Guest mode"}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold">
              {user.displayName?.[0]?.toUpperCase() ?? "G"}
            </span>
            <span className="max-w-[110px] truncate">{user.displayName}</span>
          </button>
        ) : (
          <button
            onClick={signIn}
            className="btn-accent rounded-lg px-3 py-1.5 text-sm font-medium"
          >
            Sign in
          </button>
        )}
      </div>
    </header>
  );
}
