"use client";

import { useEffect, useState } from "react";

const shots = [
  { src: "/demo/demo-1.png", label: "AI furnishes your room with real products" },
  { src: "/demo/demo-2.png", label: "Every product becomes a real 3D model" },
];

export default function DemoShowcase() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % shots.length), 3200);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="w-full max-w-4xl">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-white card-shadow">
        {shots.map((s, idx) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.src}
            src={s.src}
            alt={s.label}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              idx === i ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 text-xs text-[var(--muted)] backdrop-blur">
          {shots[i].label}
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-1.5">
        {shots.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              idx === i ? "w-5 bg-[var(--accent)]" : "w-1.5 bg-black/20"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
