// @ts-check
/* Minimum : lecture du contenu publié dans Sanity (le projet de Minimum, config.js). */

import { SANITY } from "./config.js";

/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").Cadre} Cadre */

const ADRESSE = `https://${SANITY.projet}.apicdn.sanity.io/v${SANITY.version}/data/query/${SANITY.jeu}`;

/**
 * Envoie une requête GROQ. « perspective=published » : jamais de brouillon.
 * @param {string} requete
 * @param {Record<string, unknown>} [parametres]
 * @returns {Promise<unknown>}
 */
export async function requeteSanity(requete, parametres = {}) {
  const url = new URL(ADRESSE);
  url.searchParams.set("perspective", "published");
  url.searchParams.set("query", requete);
  for (const [nom, valeur] of Object.entries(parametres)) {
    url.searchParams.set(`$${nom}`, JSON.stringify(valeur));
  }
  const reponse = await fetch(url);
  if (!reponse.ok) throw new Error(`Sanity a répondu ${reponse.status}`);
  /** @type {{ result?: unknown }} */
  const json = await reponse.json();
  return json.result;
}

/**
 * Vérifie qu’une valeur reçue de Sanity a bien la forme d’une image.
 * @param {unknown} valeur
 * @returns {valeur is Image}
 */
function estUneImage(valeur) {
  if (!valeur || typeof valeur !== "object") return false;
  const image = /** @type {Record<string, unknown>} */ (valeur);
  return typeof image.url === "string" && typeof image.alt === "string";
}

/**
 * Ce que le catalogue de Minimum (Sanity) sait d’un film.
 * @typedef {Object} FicheCatalogue
 * @property {Image | null} affiche
 * @property {string | null} titreOriginal
 * @property {Image[]} photos
 * @property {string | null} presse   Adresse d’un article de presse.
 */

const DIMENSIONS = '"largeur": asset->metadata.dimensions.width, "hauteur": asset->metadata.dimensions.height';
const REQUETE_FICHES =
  '*[_type == "film" && lower(title) in $titres]{"titre": lower(title), ' +
  '"affiche": poster{"url": asset->url, "alt": coalesce(alt, "Affiche du film " + ^.title), ' + DIMENSIONS + ", crop, hotspot}, " +
  '"titreOriginal": originalTitle, "presse": presseUrl, ' +
  '"photos": stillImages[defined(asset)]{"url": asset->url, "alt": coalesce(alt, "Image du film " + ^.title), ' + DIMENSIONS + "}}";

/**
 * Une image reçue de Sanity, avec ses dimensions si elles sont valables.
 * @param {unknown} valeur
 * @returns {Image | null}
 */
export function lireImage(valeur) {
  if (!estUneImage(valeur)) return null;
  const { url, alt, largeur, hauteur } = valeur;
  if (typeof largeur !== "number" || typeof hauteur !== "number") return { url, alt };
  const brute = /** @type {Record<string, unknown>} */ (valeur);
  const parts = partsCoupees(brute.crop);
  const cadre = lireRecadrage(parts, largeur, hauteur);
  const point = lirePointDInteret(brute.hotspot, parts, largeur, hauteur);
  return {
    url,
    alt,
    largeur: cadre ? cadre.largeur : largeur,
    hauteur: cadre ? cadre.hauteur : hauteur,
    ...(cadre ? { cadre } : {}),
    ...(point ? { point } : {}),
  };
}

/**
 * Une part de l’image (de 0 à 1), ou 0.
 * @param {unknown} valeur
 * @returns {number}
 */
function part(valeur) {
  return typeof valeur === "number" && Number.isFinite(valeur) && valeur > 0 && valeur < 1 ? valeur : 0;
}

/**
 * Ce que le recadrage choisi dans Sanity (« crop ») coupe en haut, en bas,
 * à gauche et à droite, en parts de l’image.
 * @param {unknown} crop
 * @returns {[number, number, number, number]}
 */
function partsCoupees(crop) {
  if (!crop || typeof crop !== "object") return [0, 0, 0, 0];
  const c = /** @type {Record<string, unknown>} */ (crop);
  return [part(c.top), part(c.bottom), part(c.left), part(c.right)];
}

/**
 * Le recadrage choisi dans Sanity, en pixels ; null s’il ne coupe rien.
 * Comme studio/sanity/minimum/flyer/adresse.ts, recadrageDe.
 * @param {[number, number, number, number]} parts  En haut, en bas, à gauche, à droite.
 * @param {number} largeur
 * @param {number} hauteur
 * @returns {Cadre | null}
 */
function lireRecadrage([haut, bas, gauche, droite], largeur, hauteur) {
  if (haut + bas + gauche + droite === 0) return null;
  const x = Math.round(gauche * largeur);
  const y = Math.round(haut * hauteur);
  const l = Math.min(largeur - x, Math.round(largeur * (1 - gauche - droite)));
  const h = Math.min(hauteur - y, Math.round(hauteur * (1 - haut - bas)));
  return l > 0 && h > 0 ? { x, y, largeur: l, hauteur: h } : null;
}

/**
 * Le point d’intérêt choisi dans Sanity (« hotspot » : son centre, en parts
 * de l’image), en pixels ; null s’il n’y en a pas, ou s’il couvre tout le
 * recadrage (celui de départ, ou celui que le Studio y ajuste quand on
 * recadre sans toucher au cercle). Comme recadrageDe dans le Studio.
 * @param {unknown} hotspot
 * @param {[number, number, number, number]} parts  Le recadrage : en haut, en bas, à gauche, à droite.
 * @param {number} largeur
 * @param {number} hauteur
 * @returns {{ x: number, y: number } | null}
 */
function lirePointDInteret(hotspot, [haut, bas, gauche, droite], largeur, hauteur) {
  if (!hotspot || typeof hotspot !== "object") return null;
  const h = /** @type {Record<string, unknown>} */ (hotspot);
  if (typeof h.x !== "number" || typeof h.y !== "number" || !Number.isFinite(h.x) || !Number.isFinite(h.y)) return null;
  const l = typeof h.width === "number" ? h.width : 1;
  const t = typeof h.height === "number" ? h.height : 1;
  const marge = 0.02;
  const couvreTout =
    h.x - l / 2 <= gauche + marge && h.x + l / 2 >= 1 - droite - marge && h.y - t / 2 <= haut + marge && h.y + t / 2 >= 1 - bas - marge;
  if (couvreTout) return null;
  return { x: Math.round(Math.min(Math.max(h.x, 0), 1) * largeur), y: Math.round(Math.min(Math.max(h.y, 0), 1) * hauteur) };
}

/**
 * @param {unknown} valeur
 * @returns {string | null}
 */
export function lireTexte(valeur) {
  return typeof valeur === "string" && valeur.trim() ? valeur.trim() : null;
}

/**
 * Une adresse web, seulement en http(s) : jamais de « javascript: » dans un lien.
 * @param {unknown} valeur
 * @returns {string | null}
 */
export function lireAdresseWeb(valeur) {
  const texte = lireTexte(valeur);
  if (!texte) return null;
  try {
    const url = new URL(texte);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/**
 * @param {Record<string, unknown>} ligne
 * @returns {FicheCatalogue}
 */
export function lireFiche(ligne) {
  const photos = Array.isArray(ligne.photos) ? ligne.photos.map(lireImage) : [];
  return {
    affiche: lireImage(ligne.affiche),
    titreOriginal: lireTexte(ligne.titreOriginal),
    photos: photos.filter((p) => p !== null),
    presse: lireAdresseWeb(ligne.presse),
  };
}

/**
 * Les fiches du catalogue, retrouvées par le titre du film.
 * Si deux fiches portent le même titre, celle qui a une affiche l’emporte.
 * Clé : le titre en minuscules.
 * @param {string[]} titres
 * @returns {Promise<Map<string, FicheCatalogue>>}
 */
export async function fichesParTitre(titres) {
  const resultat = await requeteSanity(REQUETE_FICHES, { titres: titres.map((t) => t.toLowerCase()) });
  /** @type {Map<string, FicheCatalogue>} */
  const fiches = new Map();
  if (!Array.isArray(resultat)) return fiches;
  for (const brut of /** @type {unknown[]} */ (resultat)) {
    if (!brut || typeof brut !== "object") continue;
    const ligne = /** @type {Record<string, unknown>} */ (brut);
    if (typeof ligne.titre !== "string") continue;
    const fiche = lireFiche(ligne);
    const deja = fiches.get(ligne.titre);
    if (!deja || (!deja.affiche && fiche.affiche)) fiches.set(ligne.titre, fiche);
  }
  return fiches;
}

/**
 * Adresse d’une image Sanity à la largeur voulue ; recadrée (rect) si un
 * cadre est donné, en pixels de l’image d’origine.
 * @param {string} url
 * @param {number} largeur
 * @param {Cadre} [cadre]
 * @returns {string}
 */
export function imageALaLargeur(url, largeur, cadre) {
  const adresse = new URL(url);
  if (cadre) adresse.searchParams.set("rect", `${cadre.x},${cadre.y},${cadre.largeur},${cadre.hauteur}`);
  adresse.searchParams.set("w", String(largeur));
  adresse.searchParams.set("auto", "format");
  adresse.searchParams.set("fit", "max");
  return adresse.toString();
}
