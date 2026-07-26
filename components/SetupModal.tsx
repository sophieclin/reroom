"use client";

import { useRef, useState } from "react";
import { useRoom } from "@/lib/store";

const FT = 0.3048;

export default function SetupModal() {
  const configure = useRoom((s) => s.configure);
  const [photo, setPhoto] = useState<string | null>(null); // full image (preview)
  const [backCrop, setBackCrop] = useState<string | null>(null);
  const [wallColor, setWallColor] = useState("#e9e4dc");
  const [name, setName] = useState("Living Room");
  const [widthFt, setWidthFt] = useState(15);
  const [depthFt, setDepthFt] = useState(13);
  const [heightFt, setHeightFt] = useState(9);
  const fileRef = useRef<HTMLInputElement>(null);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      setPhoto(url);
      processImage(url);
    };
    reader.readAsDataURL(file);
  }

  // Slice the photo into left / back / right wall regions and sample the wall
  // color, so the uploaded room wraps onto the 3D walls.
  function processImage(url: string) {
    const img = new Image();
    img.onload = () => {
      setWallColor(computeWallColor(img));
      setBackCrop(cropRegion(img, 0.28, 0.72));
    };
    img.src = url;
  }

  function cropRegion(img: HTMLImageElement, x0: number, x1: number) {
    const sw = img.naturalWidth || img.width;
    const sh = img.naturalHeight || img.height;
    const sx = Math.floor(x0 * sw);
    const ex = Math.floor(x1 * sw);
    const c = document.createElement("canvas");
    c.width = Math.max(1, ex - sx);
    c.height = sh;
    const ctx = c.getContext("2d");
    if (ctx) ctx.drawImage(img, sx, 0, ex - sx, sh, 0, 0, ex - sx, sh);
    return c.toDataURL("image/jpeg", 0.9);
  }

  function computeWallColor(img: HTMLImageElement) {
    const c = document.createElement("canvas");
    const w = (c.width = 48);
    const h = (c.height = 48);
    const ctx = c.getContext("2d");
    if (!ctx) return "#e9e4dc";
    ctx.drawImage(img, 0, 0, w, h);
    const rows = Math.max(1, Math.floor(h * 0.4));
    const data = ctx.getImageData(0, 0, w, rows).data;
    let r = 0,
      g = 0,
      b = 0,
      n = 0;
    for (let i = 0; i < data.length; i += 4) {
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
      n++;
    }
    const hex = (v: number) =>
      Math.round(v / n)
        .toString(16)
        .padStart(2, "0");
    return `#${hex(r)}${hex(g)}${hex(b)}`;
  }

  function create() {
    configure({
      name,
      photo: backCrop ?? photo,
      photoLeft: null,
      photoRight: null,
      wallColor,
      width: widthFt * FT,
      depth: depthFt * FT,
      height: heightFt * FT,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="panel card-shadow fade-up w-full max-w-2xl overflow-hidden rounded-2xl">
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
              Becomes the back wall of your 3D room. Optional.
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
              ["Length", depthFt, setDepthFt] as const,
              ["Height", heightFt, setHeightFt] as const,
            ].map(([label, val, set]) => (
              <label key={label} className="block">
                <div className="mb-1 flex justify-between text-xs text-[var(--muted)]">
                  <span>{label}</span>
                  <span className="text-[var(--text)]">{val} ft</span>
                </div>
                <input
                  type="range"
                  min={label === "Height" ? 7 : 8}
                  max={label === "Height" ? 12 : 30}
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
            onClick={() =>
              configure({
                name,
                photo: null,
                photoLeft: null,
                photoRight: null,
                wallColor: "#e9e4dc",
                width: widthFt * FT,
                depth: depthFt * FT,
                height: heightFt * FT,
              })
            }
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
