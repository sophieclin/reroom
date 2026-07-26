# Roomcart — design your room in 3D, buy the whole thing

A shoppable 3D room planner. Upload a photo of your empty room, furnish it in a
rotatable 3D space with **real, in-stock products**, and check out the entire
look — every item is buyable with an affiliate link. Not another AI render: a
shoppable room.

Built for the c0mpiled-13 / YC Startup School hackathon (RFS: SaaS Challengers /
AI-Native Service Companies).

## What it does

- **3D room planner** — confirm room dimensions, orbit/zoom, place & drag
  furniture like a real planner (React Three Fiber).
- **Real products (Channel3)** — search the live product catalog; every placed
  item carries a real price, retailer, and affiliate buy link.
- **✨ AI Auto-Design (Nebius)** — one click: a vision LLM (Qwen2.5-VL-72B) reads
  your empty-room photo + dimensions and furnishes the whole room with real,
  **true-to-scale** products sourced from Channel3.
- **Shoppable snapshot** — export a PNG of your room plus a one-click shopping
  list with total price and estimated affiliate commission.
- **Accounts (Hexclave)** — user auth wired via Hexclave, with a zero-config
  guest mode so the app runs out of the box.

## Providers

| Provider | Role |
|----------|------|
| **Channel3** | Real product catalog — search, prices, images, affiliate buy links |
| **Nebius** (Qwen2.5-VL-72B) | AI Auto-Designer: room photo → furniture plan |
| **Hexclave** | User authentication / accounts |
| **fal.ai TRELLIS-2** *(optional)* | Image → real 3D furniture meshes |

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 ·
React Three Fiber + drei · Zustand.

## Run locally

```bash
npm install
# create .env.local and fill in keys (see below)
npm run dev
```

Open http://localhost:3000 → **Start designing** → set up the room →
**✨ Auto-Design**.

### Environment variables (`.env.local`)

```bash
CHANNEL3_API_KEY=            # required — product catalog
NEBIUS_API_KEY=             # required for AI Auto-Design
# HEXCLAVE_PROJECT_ID=      # optional — enables real accounts (else guest mode)
# NEXT_PUBLIC_HEXCLAVE_ENABLED=1
# FAL_KEY=                  # optional — enables TRELLIS-2 "Make 3D" meshes
```

## Architecture

- `app/planner` — the planner UI (search panel, 3D canvas, inspector).
- `components/PlannerCanvas.tsx` — the 3D scene (room shell, product standees,
  drag, orbit, snapshot).
- `app/api/products/search` — server proxy to Channel3 (keeps the key server-side,
  normalizes the response).
- `app/api/autodesign` — Nebius vision LLM → structured furniture plan.
- `app/api/img` — same-origin image proxy so three.js can texture Channel3 images.
- `lib/store.ts` — Zustand room/item state · `lib/scale.ts` — true-to-scale sizing.
