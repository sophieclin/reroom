"use client";

import { useRef, useState } from "react";
import { useRoom } from "@/lib/store";

const FT = 0.3048;

export default function SetupModal() {
  const configure = useRoom((s) => s.configure);
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState("Living Room");
  const [widthFt, setWidthFt] = useState(15);
  const [depthFt, setDepthFt] = useState(13);
  const [heightFt, setHeightFt] = useState(9);
  const fileRef = useRef<HTMLInputElement>(null);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  }

  function create() {
    configure({
      name,
      photo,
      width: widthFt * FT,
      depth: depthFt * FT,
      height: heightFt * FT,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="panel fade-up w-full max-w-2xl overflow-hidden rounded-2xl">
        <div className="border-b border-[var(--border)] p-5">
          <div className="text-lg font-semibold">
            Set up your <span className="grad-text">room</span>
          </div>
          <div className="text-sm text-[var(--muted)]">
            Upload a photo of your empty room and confirm the dimensions. We
            build a 3D model you can furnish with real products.
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2">
          {/* photo */}
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Empty room photo
            </div>
            <button
              onClick={() => fileRef.current?.click()}
              className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-[var(--border)] bg-[var(--panel-2)] transition hover:border-[var(--accent)]"
            >
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo}
                  alt="room"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-center text-sm text-[var(--muted)]">
                  <div className="text-2xl">＋</div>
                  Click to upload
                </div>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={onFile}
              className="hidden"
            />
            <div className="mt-1 text-[11px] text-[var(--muted)]">
              Becomes the back wall of your 3D room. Optional — you can skip.
            </div>
          </div>

          {/* dims */}
          <div className="space-y-4">
            <div>
              <div className="mb-1 text-xs text-[var(--muted)]">Room name</div>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--panel-2)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
            {[
              ["Width", widthFt, setWidthFt] as const,
              ["Depth", depthFt, setDepthFt] as const,
              ["Ceiling height", heightFt, setHeightFt] as const,
            ].map(([label, val, set]) => (
              <label key={label} className="block">
                <div className="mb-1 flex justify-between text-xs text-[var(--muted)]">
                  <span>{label}</span>
                  <span className="text-[var(--text)]">{val} ft</span>
                </div>
                <input
                  type="range"
                  min={label === "Ceiling height" ? 7 : 8}
                  max={label === "Ceiling height" ? 12 : 30}
                  step={0.5}
                  value={val}
                  onChange={(e) => set(parseFloat(e.target.value))}
                  className="w-full"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] p-5">
          <button
            onClick={() => {
              setPhoto(null);
              create();
            }}
            className="text-sm text-[var(--muted)] hover:text-[var(--text)]"
          >
            Skip photo
          </button>
          <button
            onClick={create}
            className="btn-accent rounded-lg px-6 py-2.5 text-sm font-semibold"
          >
            Create room →
          </button>
        </div>
      </div>
    </div>
  );
}
