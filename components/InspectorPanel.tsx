"use client";

import { useRoom } from "@/lib/store";
import { money } from "@/lib/format";

function M_TO_FT(m: number) {
  return (m / 0.3048).toFixed(1);
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <div className="mb-1 flex justify-between text-xs text-[var(--muted)]">
        <span>{label}</span>
        <span className="text-[var(--text)]">
          {value.toFixed(step < 1 ? 1 : 0)}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
    </label>
  );
}

export default function InspectorPanel() {
  const items = useRoom((s) => s.items);
  const room = useRoom((s) => s.room);
  const selectedUid = useRoom((s) => s.selectedUid);
  const setRoom = useRoom((s) => s.setRoom);
  const updateItem = useRoom((s) => s.updateItem);
  const removeItem = useRoom((s) => s.removeItem);
  const moveItem = useRoom((s) => s.moveItem);
  const select = useRoom((s) => s.select);

  const selected = items.find((i) => i.uid === selectedUid) || null;

  const TRELLIS_ENABLED = process.env.NEXT_PUBLIC_TRELLIS_ENABLED === "1";
  async function make3D(uid: string, imageUrl: string | null) {
    if (!imageUrl) return;
    updateItem(uid, { generating: true });
    try {
      const r = await fetch("/api/generate3d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl }),
      });
      const d = await r.json();
      if (!r.ok || !d.glbUrl) throw new Error(d.error || "generation failed");
      updateItem(uid, { glbUrl: d.glbUrl, generating: false });
    } catch (e) {
      updateItem(uid, { generating: false });
      alert("3D generation failed: " + (e instanceof Error ? e.message : e));
    }
  }

  const total = items.reduce((sum, i) => sum + (i.product.price ?? 0), 0);

  return (
    <div className="flex h-full flex-col">
      {/* selected item OR room controls */}
      <div className="border-b border-[var(--border)] p-4">
        {selected ? (
          <div className="fade-up">
            <div className="flex gap-3">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.product.image ?? ""}
                  alt={selected.product.title}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="line-clamp-2 text-sm">
                  {selected.product.title}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-[var(--good)]">
                  {money(selected.product.price, selected.product.currency)}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <Slider
                label="Rotate (Y)"
                value={(selected.rotationY * 180) / Math.PI}
                min={-180}
                max={180}
                step={1}
                suffix="°"
                onChange={(v) =>
                  updateItem(selected.uid, { rotationY: (v * Math.PI) / 180 })
                }
              />
              <Slider
                label="Tilt (X)"
                value={((selected.rotationX ?? 0) * 180) / Math.PI}
                min={-180}
                max={180}
                step={1}
                suffix="°"
                onChange={(v) =>
                  updateItem(selected.uid, { rotationX: (v * Math.PI) / 180 })
                }
              />
              <Slider
                label="Roll (Z)"
                value={((selected.rotationZ ?? 0) * 180) / Math.PI}
                min={-180}
                max={180}
                step={1}
                suffix="°"
                onChange={(v) =>
                  updateItem(selected.uid, { rotationZ: (v * Math.PI) / 180 })
                }
              />
              <Slider
                label="Size"
                value={selected.scale}
                min={0.4}
                max={3}
                step={0.05}
                suffix="m"
                onChange={(v) => updateItem(selected.uid, { scale: v })}
              />
            </div>

            <div className="mt-4 flex gap-2">
              {selected.product.buyUrl && (
                <a
                  href={selected.product.buyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-accent flex-1 rounded-lg px-3 py-2 text-center text-sm font-medium"
                >
                  Buy · {money(selected.product.price, selected.product.currency)}
                </a>
              )}
              <button
                onClick={() => moveItem(selected.uid, [0, 0, 0])}
                className="chip rounded-lg px-3 py-2 text-sm"
                title="Center"
              >
                Center
              </button>
              <button
                onClick={() => removeItem(selected.uid)}
                className="rounded-lg border border-red-500/40 px-3 py-2 text-sm text-red-300 hover:bg-red-500/10"
              >
                Remove
              </button>
            </div>
            {TRELLIS_ENABLED && (
              <button
                onClick={() =>
                  selected.glbUrl
                    ? updateItem(selected.uid, { glbUrl: null })
                    : make3D(selected.uid, selected.product.image)
                }
                disabled={selected.generating}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--accent)] bg-[var(--accent)]/10 px-3 py-2 text-sm font-medium disabled:opacity-60"
              >
                {selected.generating && (
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-[var(--accent)] border-t-transparent spin" />
                )}
                {selected.generating
                  ? "Generating 3D (~1-2 min)"
                  : selected.glbUrl
                  ? "Revert to 2D image"
                  : "✨ Make 3D (TRELLIS-2)"}
              </button>
            )}
            <button
              onClick={() => select(null)}
              className="mt-2 w-full text-center text-xs text-[var(--muted)] hover:text-[var(--text)]"
            >
              Edit room instead ↑
            </button>
          </div>
        ) : (
          <div className="fade-up">
            <div className="space-y-3">
              <Slider
                label={`Width (${M_TO_FT(room.width)} ft)`}
                value={room.width}
                min={2.5}
                max={9}
                step={0.1}
                suffix="m"
                onChange={(v) => setRoom({ width: v })}
              />
              <Slider
                label={`Length (${M_TO_FT(room.depth)} ft)`}
                value={room.depth}
                min={2.5}
                max={9}
                step={0.1}
                suffix="m"
                onChange={(v) => setRoom({ depth: v })}
              />
              <Slider
                label={`Height (${M_TO_FT(room.height)} ft)`}
                value={room.height}
                min={2.2}
                max={3.6}
                step={0.1}
                suffix="m"
                onChange={(v) => setRoom({ height: v })}
              />
            </div>
            <div className="mt-4 flex items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-[var(--muted)]">
                Floor
                <input
                  type="color"
                  value={room.floorColor}
                  onChange={(e) => setRoom({ floorColor: e.target.value })}
                  className="h-6 w-8 cursor-pointer rounded border border-[var(--border)] bg-transparent"
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-[var(--muted)]">
                Walls
                <input
                  type="color"
                  value={room.wallColor}
                  onChange={(e) => setRoom({ wallColor: e.target.value })}
                  className="h-6 w-8 cursor-pointer rounded border border-[var(--border)] bg-transparent"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* shopping list */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <div className="text-sm font-medium">Shopping list</div>
          <span className="text-xs text-[var(--muted)]">
            {items.length} item{items.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3">
          {items.length === 0 ? (
            <div className="px-1 py-6 text-center text-sm text-[var(--muted)]">
              Items you place appear here with live prices and buy links.
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((i) => (
                <div
                  key={i.uid}
                  onClick={() => select(i.uid)}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2 transition ${
                    selectedUid === i.uid
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--border)] bg-[var(--panel-2)] hover:border-[var(--accent)]"
                  }`}
                >
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={i.product.image ?? ""}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs">{i.product.title}</div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-[var(--good)]">
                        {money(i.product.price, i.product.currency)}
                      </span>
                      {i.generating && (
                        <span className="flex items-center gap-1 text-[10px] text-[var(--accent)]">
                          <span className="h-2 w-2 rounded-full border border-[var(--accent)] border-t-transparent spin" />
                          building 3D
                        </span>
                      )}
                    </div>
                  </div>
                  {i.product.buyUrl && (
                    <a
                      href={i.product.buyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="chip rounded-md px-2 py-1 text-[10px]"
                    >
                      Buy
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[var(--border)] p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--muted)]">Total</span>
            <span className="text-lg font-medium">{money(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
