// Příprava před sestavením (spouští ji npm run build i npm run dev):
// 1. zmenší fotky z public/assets do public/_img (WebP v několika šířkách
//    a JPEG 1200 px pro náhled při sdílení) a zapíše generated/images.json,
// 2. vytvoří public/sitemap.xml a public/robots.txt s adresou ze site.config.js.
// Výstupy jsou v .gitignore, zdrojem pravdy zůstávají originály v public/assets.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = require(path.join(root, "site.config.js"));
const nextConfig = require(path.join(root, "next.config.js"));
const widths = [...nextConfig.images.deviceSizes].sort((a, b) => a - b);

const assetsDir = path.join(root, "public", "assets");
const outDir = path.join(root, "public", "_img");
const manifestFile = path.join(root, "generated", "images.json");
const OG_WIDTH = 1200;

function listImages(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return listImages(p);
    return /\.(jpe?g|png)$/i.test(e.name) ? [p] : [];
  });
}

async function processImage(file, keep) {
  const buf = fs.readFileSync(file);
  const hash = crypto.createHash("sha1").update(buf).digest("hex").slice(0, 8);
  const rel = path.relative(assetsDir, file).split(path.sep).join("/");
  const base = rel.replace(/\.[^.]+$/, "");
  const meta = await sharp(buf).metadata();
  const rotated = (meta.orientation || 1) >= 5;
  const width = rotated ? meta.height : meta.width;
  const height = rotated ? meta.width : meta.height;

  // Šířky menší než originál a navíc originální šířka, nikdy nezvětšujeme.
  const sizes = widths.filter((w) => w < width);
  if (sizes.length === 0 || width <= widths[widths.length - 1]) sizes.push(width);
  const files = {};
  const ext = path.extname(file).toLowerCase();
  for (const w of sizes) {
    // V plné šířce zůstane originál, pokud je menší než WebP (už silně zkomprimované fotky).
    const original = `${base}-${hash}-${w}${ext}`;
    let name = `${base}-${hash}-${w}.webp`;
    if (w === width && fs.existsSync(path.join(outDir, original))) name = original;
    files[w] = `/_img/${name}`;
    keep.add(name);
    const target = path.join(outDir, name);
    if (fs.existsSync(target)) continue;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const webp = await sharp(buf).rotate().resize({ width: w }).webp({ quality: 80 }).toBuffer();
    if (w === width && (meta.orientation || 1) === 1 && buf.length < webp.length) {
      fs.writeFileSync(path.join(outDir, original), buf);
      files[w] = `/_img/${original}`;
      keep.delete(name);
      keep.add(original);
    } else {
      fs.writeFileSync(target, webp);
    }
  }
  const ogName = `${base}-${hash}-og.jpg`;
  keep.add(ogName);
  const ogTarget = path.join(outDir, ogName);
  const ogWidth = Math.min(OG_WIDTH, width);
  if (!fs.existsSync(ogTarget)) {
    fs.mkdirSync(path.dirname(ogTarget), { recursive: true });
    await sharp(buf).rotate().resize({ width: ogWidth }).jpeg({ quality: 80, mozjpeg: true }).toFile(ogTarget);
  }
  return [
    `/assets/${rel}`,
    {
      width,
      height,
      widths: sizes,
      files,
      og: { src: `/_img/${ogName}`, width: ogWidth, height: Math.round((height * ogWidth) / width) },
    },
  ];
}

function removeStale(dir, keep, prefix = "") {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      removeStale(p, keep, rel);
      if (fs.readdirSync(p).length === 0) fs.rmdirSync(p);
    } else if (!keep.has(rel)) {
      fs.unlinkSync(p);
    }
  }
}

function writeSeoFiles() {
  const slugs = fs
    .readdirSync(path.join(root, "_posts"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""))
    .sort();
  const urls = ["/", ...slugs.map((s) => `/posts/${s}`)];
  const sitemap =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${site.url}${u}</loc></url>\n`).join("") +
    `</urlset>\n`;
  fs.writeFileSync(path.join(root, "public", "sitemap.xml"), sitemap);
  fs.writeFileSync(
    path.join(root, "public", "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`
  );
}

const keep = new Set();
const entries = [];
for (const file of listImages(assetsDir).sort()) entries.push(await processImage(file, keep));
removeStale(outDir, keep);
fs.mkdirSync(path.dirname(manifestFile), { recursive: true });
fs.writeFileSync(manifestFile, JSON.stringify(Object.fromEntries(entries), null, 2) + "\n");
writeSeoFiles();
console.log(`prepare: ${entries.length} fotek, ${keep.size} souborů v public/_img, adresa webu ${site.url}`);
