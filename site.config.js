// Nastavení webu na jednom místě.
//
// url je veřejná adresa webu bez lomítka na konci. Používají ji značky
// canonical, og:url a og:image a soubory sitemap.xml a robots.txt.
// Dokud na www.totalbrutal.cz běží starý web, zůstává tu adresa na Vercelu,
// aby vyhledávače neposílaly lidi na jiný web.
// Při sestavení ji jde přepsat proměnnou prostředí SITE_URL.
const url = (process.env.SITE_URL || "https://total-brutal.vercel.app").replace(
  /\/+$/,
  ""
);

module.exports = {
  url,
  description: "T0tal brutal atelier.",
  // Fotka pro náhled úvodní stránky při sdílení odkazu.
  homeImage: "/assets/200-atelier-hermanova-34/1.JPG",
};
