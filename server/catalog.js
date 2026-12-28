import { state } from "./db.js";
export const catalog = [
  [
    "wave",
    "Wave Pro",
    "Audio",
    5999,
    3699,
    8,
    "Wireless over-ear headphones · 36 h",
  ],
  [
    "arc",
    "Arc Mini",
    "Lighting",
    2499,
    1599,
    14,
    "Rechargeable aluminium desk lamp",
  ],
  ["type", "Type 68", "Desk", 4599, 3299, 5, "Compact mechanical keyboard"],
  [
    "tempo",
    "Tempo One",
    "Wearables",
    7499,
    4999,
    1,
    "Activity watch · OLED display",
  ],
  [
    "beam",
    "Beam S",
    "Audio",
    3599,
    2299,
    12,
    "Portable speaker · stereo pairing",
  ],
  ["dot", "Dot Air", "Desk", 1999, 1199, 9, "Silent wireless mouse · USB-C"],
];
export async function seed() {
  const products = catalog.map(
    ([sku, title, category, price, sale, stock, description], i) => ({
      sku,
      title,
      category,
      price,
      sale,
      stock,
      description,
      ends: Date.now() + (i + 1) * 3600000,
    }),
  );
  await state.updateOne(
    { _id: "store" },
    { $setOnInsert: { products, rev: 0, orders: [], outbox: [] } },
    { upsert: true },
  );
  // Upgrade only the Day 2 learning document once.
  await state.updateOne({ _id: "store", rev: { $exists: false } },
    { $set: { products, rev: 0, orders: [], outbox: [] } });
}