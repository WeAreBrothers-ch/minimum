// Minimum : redessine l'image qui accompagne un lien vers le site
// (assets/img/apercu-lien.jpg, 1200 × 630, annoncée par og:image dans
// chaque page). Le dessin est dans outils/apercu/apercu.html.
//
//   node outils/apercu-lien.mjs      (il faut Playwright et son Chromium)
//
// Après un changement, donner un nouveau nom au fichier (et le changer dans
// les pages) : WhatsApp et Facebook gardent longtemps l'ancienne image
// d'une même adresse.

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const SORTIE = join(RACINE, "assets/img/apercu-lien.jpg");

/** Un fichier du site, en adresse data: (la page est posée sans serveur). */
const enDonnees = (/** @type {string} */ chemin, /** @type {string} */ type) =>
  `data:${type};base64,${readFileSync(join(RACINE, chemin)).toString("base64")}`;

const html = readFileSync(join(RACINE, "outils/apercu/apercu.html"), "utf8")
  .replace("{{POLICE}}", enDonnees("assets/fonts/archivo-latin.woff2", "font/woff2"))
  .replace("{{SALLE}}", enDonnees("assets/img/salle.jpg", "image/jpeg"));

const { chromium } = createRequire(import.meta.url)("playwright");
const navigateur = await chromium.launch();
const page = await navigateur.newPage({ viewport: { width: 600, height: 315 }, deviceScaleFactor: 2 });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
/* Le mot MINIMUM remplit toute la largeur de sa case, ni plus ni moins. */
await page.evaluate(() => {
  const marque = document.querySelector(".marque");
  const pied = marque?.parentElement;
  if (!(marque instanceof HTMLElement) || !pied) return;
  const style = getComputedStyle(pied);
  const place = pied.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  marque.style.width = "fit-content";
  const taille = parseFloat(getComputedStyle(marque).fontSize);
  marque.style.fontSize = `${(taille * place) / marque.getBoundingClientRect().width}px`;
});
await page.screenshot({ path: SORTIE, type: "jpeg", quality: 88 });
await navigateur.close();
console.log(`Image d'aperçu redessinée : ${SORTIE}`);
