import { remark } from "remark";
import html from "remark-html";
import { defaultSchema } from "hast-util-sanitize";
import { responsiveAttributes } from "./images";

// Fotky v textu projektu: zmenšené varianty, rozměry proti poskakování
// stránky a líné načítání všech kromě první.
const sanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    img: [
      ...(defaultSchema.attributes?.img || []),
      "srcSet",
      "sizes",
      "loading",
      "decoding",
    ],
  },
};

type Node = {
  type: string;
  url?: string;
  data?: { hProperties?: Record<string, unknown> };
  children?: Node[];
};

function walk(node: Node, fn: (node: Node) => void) {
  fn(node);
  (node.children || []).forEach((child) => walk(child, fn));
}

function responsiveImages() {
  return (tree: Node) => {
    let first = true;
    walk(tree, (node) => {
      if (node.type !== "image" || !node.url) return;
      const attrs = responsiveAttributes(node.url, "100vw");
      if (!attrs) return;
      const { src, ...rest } = attrs;
      node.url = src;
      node.data = {
        ...node.data,
        hProperties: {
          ...rest,
          loading: first ? "eager" : "lazy",
          decoding: "async",
        },
      };
      first = false;
    });
  };
}

export default async function markdownToHtml(markdown: string) {
  const result = await remark()
    .use(responsiveImages)
    .use(html, { sanitize: sanitizeSchema })
    .process(markdown);
  return result.toString();
}
