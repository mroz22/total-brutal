# T0TALBRUTAL

Web architektonického studia T0TALBRUTAL. Je to statický web v Next.js: projekty jsou soubory Markdown ve složce `_posts`, fotky leží v `public/assets` a sestavení vytvoří hotové stránky ve složce `out/`. Server ani databázi web nepotřebuje.

## Jak přidat nebo upravit projekt

1. Fotky nahraj do nové složky v `public/assets`, například `public/assets/500-novy-projekt/1.jpg`. Stačí originály v plném rozlišení, zmenšené verze se vytvoří při sestavení samy.
   - Fotky musí být JPEG nebo PNG. Formát HEIC z iPhonu skript nezpracuje (na iPhonu nastav Fotoaparát > Formáty > Nejkompatibilnější, nebo fotky vyexportuj jako JPEG).
   - Repozitář je veřejný a originály jsou na webu ke stažení. Před nahráním z fotek odstraň polohu (GPS), jinak ji uvidí kdokoli.
2. Vytvoř soubor `_posts/500-novy-projekt.md`. Název souboru je zároveň adresa stránky (`/posts/500-novy-projekt`) a číslo na začátku určuje pořadí na úvodní stránce.
3. Na začátek souboru napiš hlavičku a pod ni text a fotky:

```markdown
---
title: "Nový projekt"
excerpt: "Jedna nebo dvě věty o projektu. Zobrazí se ve vyhledávači a při sdílení odkazu."
coverImage: "/assets/500-novy-projekt/1.jpg"
date: "5/2026"
author:
  - name: T0TALBRUTAL
    link: "https://www.totalbrutal.cz/"
  - name: Spolupracovník bez webu
ogImage:
  url: "/assets/500-novy-projekt/1.jpg"
price: ""
size:
address: ""
---

Text projektu.

![Nový projekt, pohled z ulice](/assets/500-novy-projekt/1.jpg)
![Nový projekt, interiér](/assets/500-novy-projekt/2.jpg)
```

Co znamenají pole v hlavičce:

- `title`: název projektu, zobrazí se na úvodní stránce i v detailu.
- `excerpt`: krátký popis pro vyhledávače a náhled při sdílení. Když je prázdný, použije se popis webu ze `site.config.js`.
- `coverImage`: fotka na úvodní stránce. `ogImage` je fotka pro náhled při sdílení.
- `date`, `address`, `size` (v m2) a `price`: údaje pod názvem projektu. Prázdné pole se nezobrazí. Řádek začínající `#` je poznámka a na webu se neobjeví.
- `author`: jeden nebo více autorů. `link` je nepovinný, bez něj se jméno vypíše bez odkazu.

Text v hranatých závorkách u fotky je její popis pro nevidomé a pro vyhledávače.

## Spuštění na počítači

Potřebuješ Node.js 24 (verze je v `.node-version`).

```bash
npm ci
npm run dev      # vývojový server na http://localhost:3000
npm run build    # hotový web do složky out/
npm start        # zobrazí obsah out/ na http://localhost:3000
```

`npm run dev` i `npm run build` nejdřív spustí `scripts/prepare.mjs`. Ten zmenší fotky do `public/_img` (WebP v šířkách 640 až 2560 px a JPEG 1200 px pro náhled při sdílení) a vytvoří `sitemap.xml` a `robots.txt`. Tyto soubory se do gitu neukládají. Když projekt odkazuje na fotku, která neexistuje (stačí jiná velikost písmen, `1.JPG` místo `1.jpg`), nebo není JPEG či PNG, skript vypíše chybu a sestavení se zastaví.

## Adresa webu

Adresa je na jednom místě v `site.config.js`. Používají ji značky canonical a og:url, náhledové obrázky, `sitemap.xml` a `robots.txt`. Při sestavení ji jde přepsat proměnnou prostředí `SITE_URL`, například `SITE_URL=https://www.totalbrutal.cz npm run build`.

Dokud na www.totalbrutal.cz běží starý web, zůstává v nastavení adresa na Vercelu.

## Nasazení

Všechny tři možnosti používají stejný statický výstup ze složky `out/`.

**Vercel (současný stav).** Každý push do `main` se nasadí do produkce, každý pull request dostane náhled. Hlavičky a cache jsou ve `vercel.json`.

**Cloudflare Pages.** Při zakládání projektu z GitHubu nastav:

- Build command: `npm run build:cloudflare`
- Build output directory: `out`
- Proměnná prostředí `SITE_URL` s adresou webu

Verzi Node.js vezme Cloudflare ze souboru `.node-version`. Hlavičky jsou v `hosting/cloudflare/_headers` a příkaz je zkopíruje do `out/`.

**Webhosting přes FTP (například Forpsi).**

```bash
SITE_URL=https://www.totalbrutal.cz npm run build:ftp
```

Pak nahraj celý obsah složky `out/` do kořene webu, včetně skrytého souboru `.htaccess`. Ten zajistí adresy bez přípony `.html` (adresa s lomítkem na konci se přesměruje na verzi bez něj), stránku 404, hlavičky a cache (`hosting/forpsi/.htaccess`). Přesměrování z http na https je v něm zakomentované, zapni ho až po vyzkoušení na hostingu.

## Písmo

Web používá písmo W95FA od Alina Sava (FontsArena.com) pod licencí SIL Open Font License 1.1. Licence je v `public/fonts/OFL.txt` a musí zůstat u souborů písma. Ostatní text používá systémová písma.
