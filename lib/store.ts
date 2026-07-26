"use client";

import { create } from "zustand";
import type { Product } from "./types";
import { defaultScaleFor } from "./scale";

export interface PlacedItem {
  uid: string;
  product: Product;
  position: [number, number, number];
  rotationY: number;
  scale: number; // rendered height in meters
}

export interface RoomConfig {
  name: string;
  width: number; // meters (x)
  depth: number; // meters (z)
  height: number; // meters (y)
  floorColor: string;
  wallColor: string;
  photo: string | null; // uploaded empty-room photo (data URL) -> back wall
}

interface RoomState {
  configured: boolean;
  room: RoomConfig;
  items: PlacedItem[];
  selectedUid: string | null;
  isDragging: boolean;

  configure: (r: Partial<RoomConfig>) => void;
  setRoom: (r: Partial<RoomConfig>) => void;
  addItem: (p: Product) => void;
  addItemAt: (
    p: Product,
    position: [number, number, number],
    scale?: number
  ) => void;
  clearItems: () => void;
  removeItem: (uid: string) => void;
  moveItem: (uid: string, pos: [number, number, number]) => void;
  updateItem: (uid: string, patch: Partial<Omit<PlacedItem, "uid">>) => void;
  select: (uid: string | null) => void;
  setDragging: (b: boolean) => void;
  reset: () => void;
}

const DEFAULT_ROOM: RoomConfig = {
  name: "My Room",
  width: 4.5,
  depth: 4.5,
  height: 2.7,
  floorColor: "#c9b39b",
  wallColor: "#e9e4dc",
  photo: null,
};

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
}

export const useRoom = create<RoomState>((set, get) => ({
  configured: false,
  room: DEFAULT_ROOM,
  items: [],
  selectedUid: null,
  isDragging: false,

  configure: (r) =>
    set((s) => ({ configured: true, room: { ...s.room, ...r } })),
  setRoom: (r) => set((s) => ({ room: { ...s.room, ...r } })),

  addItem: (product) => {
    const { items, room } = get();
    // fan items out from center so repeated adds don't stack exactly
    const n = items.length;
    const ring = 0.6 + (n % 4) * 0.5;
    const ang = n * 1.7;
    const x = Math.max(
      -room.width / 2 + 0.4,
      Math.min(room.width / 2 - 0.4, Math.cos(ang) * ring)
    );
    const z = Math.max(
      -room.depth / 2 + 0.4,
      Math.min(room.depth / 2 - 0.4, Math.sin(ang) * ring)
    );
    const id = uid();
    set({
      items: [
        ...items,
        {
          uid: id,
          product,
          position: [x, 0, z],
          rotationY: 0,
          scale: defaultScaleFor(product, room.height),
        },
      ],
      selectedUid: id,
    });
  },

  addItemAt: (product, position, scale) => {
    const id = uid();
    set((s) => ({
      items: [
        ...s.items,
        {
          uid: id,
          product,
          position,
          rotationY: 0,
          scale: scale ?? defaultScaleFor(product, s.room.height),
        },
      ],
      selectedUid: id,
    }));
  },

  clearItems: () => set({ items: [], selectedUid: null }),

  removeItem: (id) =>
    set((s) => ({
      items: s.items.filter((i) => i.uid !== id),
      selectedUid: s.selectedUid === id ? null : s.selectedUid,
    })),

  moveItem: (id, pos) =>
    set((s) => ({
      items: s.items.map((i) => (i.uid === id ? { ...i, position: pos } : i)),
    })),

  updateItem: (id, patch) =>
    set((s) => ({
      items: s.items.map((i) => (i.uid === id ? { ...i, ...patch } : i)),
    })),

  select: (id) => set({ selectedUid: id }),
  setDragging: (b) => set({ isDragging: b }),
  reset: () =>
    set({ configured: false, room: DEFAULT_ROOM, items: [], selectedUid: null }),
}));
