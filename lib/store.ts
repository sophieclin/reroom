"use client";

import { create } from "zustand";
import type { Product } from "./types";
import { defaultScaleFor } from "./scale";
import { DEMO_ROOM, DEMO_ITEMS } from "./demoRoom";

export interface PlacedItem {
  uid: string;
  product: Product;
  position: [number, number, number];
  rotationY: number;
  rotationX?: number;
  rotationZ?: number;
  scale: number; // rendered height in meters
  glbUrl?: string | null; // real 3D mesh (TRELLIS-2) once generated
  generating?: boolean; // 3D generation in flight
  demo?: boolean; // preloaded demo piece — GLB is pre-baked, never regenerate
}

export type ViewMode = "2d" | "3d";

export interface RoomConfig {
  name: string;
  width: number; // meters (x)
  depth: number; // meters (z)
  height: number; // meters (y)
  floorColor: string;
  wallColor: string;
  photo: string | null; // back-wall region of the uploaded photo (data URL)
  photoLeft: string | null; // left-wall region
  photoRight: string | null; // right-wall region
}

interface RoomState {
  configured: boolean;
  room: RoomConfig;
  items: PlacedItem[];
  selectedUid: string | null;
  isDragging: boolean;
  viewMode: ViewMode; // "2d" = flat product photos, "3d" = real GLB meshes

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
  setViewMode: (m: ViewMode) => void;
  loadDemo: () => void;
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
  photoLeft: null,
  photoRight: null,
};

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
}

// Warm the proxy + browser cache immediately so the 3D texture appears fast.
function preloadTexture(product: Product) {
  if (typeof window === "undefined" || !product.image) return;
  const img = new Image();
  img.src = `/api/img?url=${encodeURIComponent(product.image)}`;
}

export const useRoom = create<RoomState>((set, get) => ({
  configured: false,
  room: DEFAULT_ROOM,
  items: [],
  selectedUid: null,
  isDragging: false,
  viewMode: "3d",

  configure: (r) =>
    set((s) => ({ configured: true, room: { ...s.room, ...r } })),
  setRoom: (r) => set((s) => ({ room: { ...s.room, ...r } })),

  addItem: (product) => {
    preloadTexture(product);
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
    preloadTexture(product);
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
  setViewMode: (m) => set({ viewMode: m }),

  // Preload the curated demo room with GLB meshes already attached (no gen).
  // Opens in 2D (flat product photos against the room background) so a single
  // click flips the whole room into real 3D. GLBs stay attached the whole time.
  loadDemo: () => {
    const height = DEMO_ROOM.height ?? DEFAULT_ROOM.height;
    set({
      configured: true,
      viewMode: "2d",
      room: {
        ...DEFAULT_ROOM,
        ...DEMO_ROOM,
        // Same room photo on all three walls (back + left + right corners).
        photo: DEMO_ROOM.photo ?? null,
        photoLeft: DEMO_ROOM.photo ?? null,
        photoRight: DEMO_ROOM.photo ?? null,
      },
      items: DEMO_ITEMS.map((d) => {
        preloadTexture(d.product);
        return {
          uid: uid(),
          product: d.product,
          position: d.position,
          rotationY: d.rotationY,
          scale: defaultScaleFor(d.product, height),
          glbUrl: d.glbUrl,
          demo: true,
        };
      }),
      selectedUid: null,
    });
  },

  reset: () =>
    set({
      configured: false,
      room: DEFAULT_ROOM,
      items: [],
      selectedUid: null,
      viewMode: "3d",
    }),
}));

// Debug/testing handle (used by headless verification).
if (typeof window !== "undefined") {
  (window as unknown as { __room?: typeof useRoom }).__room = useRoom;
}
