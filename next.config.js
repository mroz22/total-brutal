const site = require("./site.config");

/** @type {import('next').NextConfig} */
module.exports = {
  // Statický export do složky out/. Stejný výstup jde na Vercel,
  // Cloudflare Pages i na běžný webhosting přes FTP (viz README).
  output: "export",
  env: {
    SITE_URL: site.url,
  },
  images: {
    // Fotky zmenšuje předem skript scripts/prepare.mjs, loader jen vybírá soubor.
    loader: "custom",
    loaderFile: "./lib/image-loader.js",
    deviceSizes: [640, 960, 1280, 1920, 2560],
    imageSizes: [],
  },
};
