export interface ProductDimensions {
  length?: number;
  width?: number;
  height?: number;
  unit?: string;
}

/** Normalized product shape our UI consumes (built server-side from Channel3). */
export interface Product {
  id: string;
  title: string;
  description: string | null;
  image: string | null;
  price: number | null;
  currency: string;
  buyUrl: string | null;
  retailer: string | null;
  brand: string | null;
  category: string | null;
  commissionRate: number | null;
  dimensions: ProductDimensions | null;
}
