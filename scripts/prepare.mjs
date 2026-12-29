// Příprava před sestavením (spouští ji npm run build i npm run dev):
// 1. zmenší fotky z public/assets do public/_img (WebP v několika šířkách
//    a JPEG 1200 px pro náhled při sdílení) a zapíše generated/images.json,
// 2. vytvoří public/sitemap.xml a public/robots.txt s adresou ze site.config.js,
// 3. zastaví sestavení, když projekt v _posts odkazuje na fotku, která neexistuje
//    (i jen jinou velikostí písmen) nebo je ve formátu, který skript neumí (HEIC).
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

// Název souboru v public/_img jen z písmen bez diakritiky, číslic, tečky,
// pomlčky a podtržítka, ať adresu nerozbije mezera, # ani jiný znak.
function safeName(rel) {
  return rel
    .split("/")
    .map((part) =>
      part
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^A-Za-z0-9._-]+/g, "-")
    )
    .join("/");
}

async function processImage(file, keep) {
  const buf = fs.readFileSync(file);
  const hash = crypto.createHash("sha1").update(buf).digest("hex").slice(0, 8);
  const rel = path.relative(assetsDir, file).split(path.sep).join("/");
  const base = safeName(rel.replace(/\.[^.]+$/, ""));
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
    await sharp(buf)
      .rotate()
      .resize({ width: ogWidth })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(ogTarget);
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

// Všechny cesty /assets/... v _posts a homeImage musí odpovídat existujícímu
// souboru přesně, včetně velikosti písmen (macOS je nerozliší, Vercel ano).
// Fotky musí být JPEG nebo PNG, jiné formáty se nezmenší a HEIC Chrome nezobrazí.
function checkReferences(manifest) {
  const existing = new Set();
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else existing.add("/" + path.relative(path.join(root, "public"), p).split(path.sep).join("/"));
    }
  })(assetsDir);
  const refs = [];
  const postsDir = path.join(root, "_posts");
  for (const f of fs.readdirSync(postsDir).filter((f) => f.endsWith(".md")).sort()) {
    const text = fs.readFileSync(path.join(postsDir, f), "utf8");
    for (const line of text.split("\n")) {
      if (line.trimStart().startsWith("#")) continue;
      for (const m of line.matchAll(/\/assets\/[^"'()<>\]\n]*?\.[A-Za-z0-9]{2,5}(?=["'()<>\]\s]|$)/g)) {
        refs.push([f, m[0]]);
      }
    }
  }
  if (site.homeImage) refs.push(["site.config.js", site.homeImage]);
  const problems = [];
  for (const [where, ref] of refs) {
    let p = ref;
    try {
      p = decodeURI(ref);
    } catch {}
    if (!existing.has(p)) problems.push(`${where}: ${ref} neexistuje (zkontrolujte název včetně velkých a malých písmen)`);
    else if (/\.(jpe?g|png)$/i.test(p) && !manifest[p]) problems.push(`${where}: ${ref} se nezpracovala`);
    else if (!/\.(jpe?g|png)$/i.test(p)) problems.push(`${where}: ${ref} není JPEG ani PNG`);
  }
  if (problems.length) {
    console.error("prepare: chyby v odkazech na fotky:\n  " + problems.join("\n  "));
    process.exit(1);
  }
}

const keep = new Set();
const entries = [];
for (const file of listImages(assetsDir).sort()) entries.push(await processImage(file, keep));
removeStale(outDir, keep);
fs.mkdirSync(path.dirname(manifestFile), { recursive: true });
const manifest = Object.fromEntries(entries);
fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
checkReferences(manifest);
writeSeoFiles();
console.log(`prepare: ${entries.length} fotek, ${keep.size} souborů v public/_img, adresa webu ${site.url}`);
