import images from "../generated/images.json";

type ImageInfo = {
  width: number;
  height: number;
  widths: number[];
  files: Record<string, string>;
  og: { src: string; width: number; height: number };
};

const manifest = images as Record<string, ImageInfo>;

export function getImage(src: string): ImageInfo | undefined {
  return manifest[src];
}

// Atributy pro <img> s předem zmenšenými variantami.
export function responsiveAttributes(src: string, sizes: string) {
  const img = getImage(src);
  if (!img) return null;
  const srcSet = img.widths.map((w) => `${img.files[w]} ${w}w`).join(", ");
  const fallback = img.widths.find((w) => w >= 1280) || img.widths[img.widths.length - 1];
  return {
    src: img.files[fallback],
    srcSet,
    sizes,
    width: img.width,
    height: img.height,
  };
}
