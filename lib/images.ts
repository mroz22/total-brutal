import images from "../generated/images.json";

type ImageInfo = {
  width: number;
  height: number;
  widths: number[];
  files: Record<string, string>;
  og: { src: string; width: number; height: number };
};

const manifest = images as Record<string, ImageInfo>;

// Klíčem je cesta k originálu, jak je zapsaná v _posts. Odkaz v Markdownu
// může mít mezery zapsané jako %20, proto se zkusí i dekódovaná podoba.
export function getImage(src: string): ImageInfo | undefined {
  if (manifest[src]) return manifest[src];
  try {
    return manifest[decodeURI(src)];
  } catch {
    return undefined;
  }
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
