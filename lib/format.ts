export function money(value: number | null | undefined, currency = "USD") {
  if (value == null || Number.isNaN(value)) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `$${value.toFixed(2)}`;
  }
}

/** Channel3 commission_rate may arrive as a fraction (0.08) or percent (8). */
export function commissionValue(
  price: number | null,
  rate: number | null
): number | null {
  if (price == null || rate == null) return null;
  const frac = rate > 1 ? rate / 100 : rate;
  return price * frac;
}
