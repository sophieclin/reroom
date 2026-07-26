"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import TopBar from "@/components/TopBar";
import SearchPanel from "@/components/SearchPanel";
import InspectorPanel from "@/components/InspectorPanel";
import SetupModal from "@/components/SetupModal";
import OneClickDesign from "@/components/OneClickDesign";
import AutoTrellis from "@/components/AutoTrellis";
import AutoWalls from "@/components/AutoWalls";
import { useRoom } from "@/lib/store";
import { money } from "@/lib/format";

const PlannerCanvas = dynamic(() => import("@/components/PlannerCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center">
      <div className="h-8 w-8 rounded-full border-2 border-[var(--border)] border-t-[var(--accent)] spin" />
    </div>
  ),
});

function SnapshotModal({
  src,
  onClose,
}: {
  src: string;
  onClose: () => void;
}) {
  const items = useRoom((s) => s.items);
  const total = items.reduce((sum, i) => sum + (i.product.price ?? 0), 0);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="panel card-shadow fade-up flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl md:flex-row">
        <div className="flex-1 bg-[var(--panel-2)] p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="Your room" className="h-full w-full rounded-lg object-contain" />
        </div>
        <div className="flex w-full flex-col md:w-80">
          <div className="border-b border-[var(--border)] p-4">
            <div className="text-lg font-semibold">Your shoppable room</div>
            <div className="text-sm text-[var(--muted)]">
              {items.length} items · {money(total)}
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {items.map((i) => (
              <a
                key={i.uid}
                href={i.product.buyUrl ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-2 flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--panel-2)] p-2 hover:border-[var(--accent)]"
              >
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.product.image ?? ""} alt="" className="h-full w-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs">{i.product.title}</div>
                  <div className="text-xs font-semibold text-[var(--good)]">
                    {money(i.product.price, i.product.currency)}
                  </div>
                </div>
                <span className="chip rounded-md px-2 py-1 text-[10px]">Buy →</span>
              </a>
            ))}
          </div>
          <div className="flex gap-2 border-t border-[var(--border)] p-4">
            <a
              href={src}
              download="plop-room.png"
              className="btn-accent flex-1 rounded-lg px-3 py-2 text-center text-sm font-semibold"
            >
              Download PNG
            </a>
            <button
              onClick={onClose}
              className="chip rounded-lg px-3 py-2 text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PlannerPage() {
  const configured = useRoom((s) => s.configured);
  const loadDemo = useRoom((s) => s.loadDemo);
  const captureRef = useRef<(() => string | null) | null>(null);
  const [snap, setSnap] = useState<string | null>(null);

  // Demo mode: /planner?demo=1 preloads the curated room with GLBs attached.
  const demoLoaded = useRef(false);
  useEffect(() => {
    if (demoLoaded.current) return;
    if (new URLSearchParams(window.location.search).get("demo") === "1") {
      demoLoaded.current = true;
      loadDemo();
    }
  }, [loadDemo]);

  function onSnapshot() {
    const fn = captureRef.current;
    if (fn) {
      const url = fn();
      if (url) setSnap(url);
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <AutoTrellis />
      <AutoWalls />
      <TopBar onSnapshot={onSnapshot} />
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[300px] shrink-0 border-r border-[var(--border)] bg-[var(--panel)] md:block">
          <SearchPanel />
        </aside>
        <main className="relative min-w-0 flex-1">
          <PlannerCanvas captureRef={captureRef} />
          <OneClickDesign />
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-[var(--border)] bg-white/90 px-3 py-1.5 text-[11px] text-[var(--muted)]">
            Drag to move · drag empty space to orbit · scroll to zoom
          </div>
        </main>
        <aside className="hidden w-[330px] shrink-0 border-l border-[var(--border)] bg-[var(--panel)] lg:block">
          <InspectorPanel />
        </aside>
      </div>

      {!configured && <SetupModal />}
      {snap && <SnapshotModal src={snap} onClose={() => setSnap(null)} />}
    </div>
  );
}
