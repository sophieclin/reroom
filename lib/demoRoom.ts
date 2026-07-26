import type { Product } from "./types";

/**
 * Preloaded demo room. The products below were sourced live from Channel3 and
 * each product image was turned into a real TRELLIS-2 GLB, saved under
 * public/demo/models/. Demo mode ("See the demo" -> /planner?demo=1) drops these
 * in with their meshes already attached, so the room renders in 3D instantly --
 * no generation, no fal credits. The normal "design your own room" flow is
 * untouched and still generates live.
 *
 * Regenerate with the scratchpad generator (gen-demo.mjs + write-demoroom.mjs).
 */

export interface DemoItem {
  product: Product;
  /** [x, y, z] in meters; -z is the back wall. */
  position: [number, number, number];
  rotationY: number;
  /** Local path to the pre-generated GLB, e.g. /demo/models/sofa.glb */
  glbUrl: string;
}

export const DEMO_ROOM = {
  name: "Demo living room",
  width: 4.6,
  depth: 4.0,
  height: 2.7,
  floorColor: "#d8c6ab",
  wallColor: "#f2ece3",
  // Real room background on the back wall (side walls use wallColor to blend).
  photo: "/demo/room-bg.jpg",
};

export const DEMO_ITEMS: DemoItem[] = [
  {
    "product": {
      "id": "vW8UOCb",
      "title": "79.9\" Light Grey Blue Linen 3-seater Sofa For Home Or Office",
      "description": "This is a stylish three-seater sofa, upholstered in a light grey/blue linen fabric, designed to complement modern living spaces in a home or office setting. It features a tufted back cushion design, providing both comfort and a refined aesthetic. The sofa stands on slim, black legs, offering a contemporary profile. It is built for seating three individuals comfortably with solid rectangular seat cushions.",
      "image": "https://cdn.trychannel3.com/01KDEMKGA0829T8SBC23W11RNR?aid=01KYECSJFM1NN0Q2266TDV7QRA&mid=QP55",
      "price": 79.9,
      "currency": "USD",
      "buyUrl": "https://buy.trychannel3.com/vW8UOCb-QP55-qfTU1e?o=01KDEMKSQP6YDVNEQ9P4PSZVDC&aid=01KYECSJFM1NN0Q2266TDV7QRA",
      "retailer": "overstock.com",
      "brand": "Taomika",
      "category": "Sofas",
      "commissionRate": null,
      "dimensions": null
    },
    "position": [
      -0.5,
      0,
      -1.45
    ],
    "rotationY": 0,
    "glbUrl": "/demo/models/sofa.glb"
  },
  {
    "product": {
      "id": "nucZ3st",
      "title": "Cavell Tall Reclaimed Pine And Metal Adjustable Bookshelf",
      "description": "This tall bookshelf features five adjustable and reversible shelves made from reclaimed pine wood set within a sturdy, matte-black metal frame, offering a unique, asymmetrical storage solution. Due to the reclaimed nature of the wood, each unit presents unique variations in grain and color, ensuring no two pieces are identical.",
      "image": "https://cdn.trychannel3.com/nucZ3st?aid=01KYECVWKXQZ6B4DJCYWVGPZF6&mid=KgEF",
      "price": 1999.99,
      "currency": "USD",
      "buyUrl": "https://buy.trychannel3.com/nucZ3st-KgEF-qfTU1e?o=01KCAVQMR9A9MXFFVEJ7YPHK8B&aid=01KYECVWKXQZ6B4DJCYWVGPZF6",
      "retailer": "worldmarket.com",
      "brand": "World Market",
      "category": "Bookcases & Standing Shelves",
      "commissionRate": null,
      "dimensions": null
    },
    "position": [
      1.75,
      0,
      -1.5
    ],
    "rotationY": 0,
    "glbUrl": "/demo/models/bookshelf.glb"
  },
  {
    "product": {
      "id": "kIMBRaG",
      "title": "Beige Sherpa Upholstered Accent Armchair",
      "description": "Accent armchair in beige sherpa fabric with high back and rounded armrests. Soft, plush upholstery offering comfortable seating and mid-century modern inspired design. Features a compact footprint suitable for living rooms or home offices. Lightweight and disassemblable for versatile placement.",
      "image": "https://cdn.trychannel3.com/6b11675c-7ab8-4293-8ffa-3fb6e7fd7712?aid=01KYED4ERN16E5JZCFKGRW9GGM&mid=FP7n",
      "price": 278.05,
      "currency": "USD",
      "buyUrl": "https://buy.trychannel3.com/kIMBRaG-FP7n-qfTU1e?o=01KY524G5PQD9RPX9PMN24VZQ3&aid=01KYED4ERN16E5JZCFKGRW9GGM",
      "retailer": "homedepot.com",
      "brand": "CSC DECOR INC",
      "category": "Arm Chairs, Recliners & Sleeper Chairs",
      "commissionRate": null,
      "dimensions": null
    },
    "position": [
      -1.55,
      0,
      0.95
    ],
    "rotationY": 0.5,
    "glbUrl": "/demo/models/chair.glb"
  },
  {
    "product": {
      "id": "18n2CiK",
      "title": "Madilynn 35 In. Natural Round Wood Coffee Table",
      "description": "Update your home with the effortless style and charm of our Madilynn round coffee table. A gracefully rounded table top sits upon a T-shaped base to feature a simple yet striking visual play. Crafted from solid mango wood, the table exuberantly displaying the rich grains of the wood. It is finished off in a refined natural finish to elevate your surroundings with a sleek and modern look. Our coffee table can set the perfect backdrop for your decorative accents.",
      "image": "https://cdn.trychannel3.com/0d005ec9-8f0e-4ed3-8af7-4817b3b89555?aid=01KYECZ5NNXV8MB9BV1TNFZ8E9&mid=FP7n",
      "price": 602,
      "currency": "USD",
      "buyUrl": "https://buy.trychannel3.com/18n2CiK-FP7n-qfTU1e?o=01KY4CKGYFQJEYJTVR653VSN2Q&aid=01KYECZ5NNXV8MB9BV1TNFZ8E9",
      "retailer": "homedepot.com",
      "brand": "Safavieh",
      "category": "Coffee Tables",
      "commissionRate": null,
      "dimensions": {
        "length": 35,
        "width": 35,
        "height": 18,
        "unit": "in"
      }
    },
    "position": [
      -0.35,
      0,
      -0.2
    ],
    "rotationY": 0,
    "glbUrl": "/demo/models/table.glb"
  },
  {
    "product": {
      "id": "d6ppQPE",
      "title": "Arc Floor Lamp, Off White Linen Shade, Black Metal Frame, 68 Inch",
      "description": "Make a bold statement with this 68 inch arc floor lamp. The sweeping arched black metal frame supports an off white linen shade that delivers soft, diffused light—ideal for reading or adding ambient warmth. The arc angle is adjustable and a convenient foot switch makes it easy to turn the lamp on and off. Uses one E26 standard bulb (up to 150W).",
      "image": "https://cdn.trychannel3.com/a5a0d100-2f55-40c4-adce-f03542a18309?aid=01KYED1XKGHAMBZMMH33X4F6MZ&mid=Z87s",
      "price": 312.99,
      "currency": "USD",
      "buyUrl": "https://buy.trychannel3.com/d6ppQPE-Z87s-qfTU1e?o=01KM17KM6QHTA5980BBTKNKA3T&aid=01KYED1XKGHAMBZMMH33X4F6MZ",
      "retailer": "kohls.com",
      "brand": "Benzara Inc.",
      "category": "Lamps",
      "commissionRate": null,
      "dimensions": {
        "length": 15,
        "width": 15,
        "height": 68,
        "unit": "in"
      }
    },
    "position": [
      -1.85,
      0,
      -1.35
    ],
    "rotationY": 0,
    "glbUrl": "/demo/models/lamp.glb"
  }
];
