// Loader pro next/image: místo optimalizace na serveru vybere předem
// zmenšený soubor (viz scripts/prepare.mjs) nejbližší požadované šířce.
import images from "../generated/images.json";

export default function imageLoader({ src, width }) {
  const img = images[src];
  if (!img) return src;
  const w = img.widths.find((x) => x >= width) || img.widths[img.widths.length - 1];
  return img.files[w];
}
