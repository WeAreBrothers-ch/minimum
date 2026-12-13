// Minimum : au déploiement, donne à chaque feuille de style et à chaque
// module JavaScript une adresse propre à ce déploiement (« detail.css?v=… »).
//
// Pourquoi : un navigateur qui a gardé une ancienne copie d'un fichier la
// réutilise tant que son cache la croit fraîche, quoi que le serveur dise
// ensuite. Le 13.12.2026, entre 15 h 15 et 15 h 47, les fichiers étaient
// gardés une semaine et réécrits en place pendant l'envoi : un navigateur a
// gardé un detail.css coupé en deux, et l'affiche d'une soirée s'affichait
// recadrée en très grand. Avec une adresse nouvelle à chaque déploiement, le
// navigateur ne peut que demander le fichier neuf, et jamais mélanger des
// modules de deux déploiements.
//
// Lancé par .github/workflows/deploy.yml sur la copie envoyée (_site), jamais
// sur le dépôt lui-même :  node outils/versionner.mjs _site <version>

import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

const [dossier, version] = process.argv.slice(2);
if (!dossier || !version || !/^[A-Za-z0-9._-]+$/.test(version)) {
  console.error("Usage : node outils/versionner.mjs <dossier> <version>  (version : lettres, chiffres, . _ -)");
  process.exit(1);
}
const suffixe = `?v=${version}`;

/** Dans le HTML : href et src relatifs vers une feuille de style ou un script. */
const DANS_HTML = /(\s(?:href|src)=")((?![a-z]+:|\/\/)[^"?#]+\.(?:css|js))(")/g;
/** Dans un module : les chemins relatifs vers un autre module (import … from "./x.js", import("../x.js")). */
const DANS_JS = /(["'])(\.\.?\/[^"'?#\s]+\.js)\1/g;

/**
 * Tous les fichiers d'un dossier, sous-dossiers compris.
 * @param {string} d
 * @returns {Generator<string>}
 */
function* fichiers(d) {
  for (const nom of readdirSync(d)) {
    const chemin = join(d, nom);
    if (statSync(chemin).isDirectory()) yield* fichiers(chemin);
    else yield chemin;
  }
}

let html = 0;
let js = 0;
let liens = 0;
for (const chemin of fichiers(dossier)) {
  const genre = extname(chemin);
  if (genre !== ".html" && genre !== ".js") continue;
  const avant = readFileSync(chemin, "utf8");
  const apres =
    genre === ".html"
      ? avant.replace(DANS_HTML, (_, debut, adresse, fin) => (liens++, `${debut}${adresse}${suffixe}${fin}`))
      : avant.replace(DANS_JS, (_, guillemet, adresse) => (liens++, `${guillemet}${adresse}${suffixe}${guillemet}`));
  if (apres === avant) continue;
  writeFileSync(chemin, apres);
  if (genre === ".html") html++;
  else js++;
}
console.log(`Version ${version} : ${liens} adresses dans ${html} pages et ${js} modules.`);
