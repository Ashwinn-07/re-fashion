export const CATEGORIES = [
  "Tops",
  "Bottoms",
  "Dresses",
  "Outerwear",
  "Shoes",
  "Bags",
  "Accessories",
  "Denim",
  "Knitwear",
  "Vintage",
] as const;

export type Category = (typeof CATEGORIES)[number];

export function formatPrice(n: number | string) {
  const v = typeof n === "string" ? parseFloat(n) : n;
  return "₹" + v.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}
