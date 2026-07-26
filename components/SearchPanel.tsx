"use client";

import { useState } from "react";
import { useRoom } from "@/lib/store";
import type { Product } from "@/lib/types";
import { money } from "@/lib/format";

const CATEGORIES = [
  "Modern sofa",
  "Accent chair",
  "Coffee table",
  "Area rug",
  "Floor lamp",
  "Bookshelf",
  "Indoor plant",
  "TV stand",
  "Bed frame",
  "Desk",
];

export default function SearchPanel() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const addItem = useRoom((s) => s.addItem);

  async function runSearch(q: string) {
    const term = q.trim();
    if (!term) return;
    setQuery(q);
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const res = await fetch("/api/products/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: term, limit: 12 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Search failed");
      setResults(data.products || []);
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e));
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-[var(--border)] p-4">
        <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
          Add items · powered by Channel3
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query);
          }}
          className="flex gap-2"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any real product…"
            className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--panel-2)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            className="btn-accent rounded-lg px-3 py-2 text-sm font-medium"
          >
            Search
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => runSearch(c)}
              className="chip rounded-full px-2.5 py-1 text-xs"
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {loading && (
          <div className="flex flex-col items-center gap-3 py-10 text-[var(--muted)]">
            <div className="h-6 w-6 rounded-full border-2 border-[var(--border)] border-t-[var(--accent)] spin" />
            <span className="text-sm">Searching the product catalog…</span>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {!loading && !error && !searched && (
          <div className="py-10 text-center text-sm text-[var(--muted)]">
            Search or tap a category to pull real, buyable products into your
            room.
          </div>
        )}

        {!loading && !error && searched && results.length === 0 && (
          <div className="py-10 text-center text-sm text-[var(--muted)]">
            No products found. Try another search.
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {results.map((p) => (
            <button
              key={p.id}
              onClick={() => addItem(p)}
              className="group fade-up overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--panel-2)] text-left transition hover:border-[var(--accent)]"
            >
              <div className="relative aspect-square overflow-hidden bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image ?? ""}
                  alt={p.title}
                  className="h-full w-full object-contain transition group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-[var(--accent)] py-1 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">
                  + Add to room
                </div>
              </div>
              <div className="p-2">
                <div className="line-clamp-2 text-xs leading-snug">
                  {p.title}
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-sm font-semibold text-[var(--good)]">
                    {money(p.price, p.currency)}
                  </span>
                  {p.brand && (
                    <span className="max-w-[70px] truncate text-[10px] text-[var(--muted)]">
                      {p.brand}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
