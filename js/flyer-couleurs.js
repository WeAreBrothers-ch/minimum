// @ts-check
/* Minimum : les couleurs des flyers.

   Le 15.12.2026, le client (Laurent, par message) : « il faudrait que je
   puisse choisir entre 3 ou 4 couleurs », « une palette de 3-4 couleurs
   fluo » ; puis, sur les essais : « C'est bien les 4 couleurs (le orange
   un peu plus orange plus clair : là il est trop proche du rouge) ». Le
   soir : « en changeant juste de manière aléatoire à chaque flyer le
   bandeau de couleur (avec toujours le texte en noir) », et « merci de
   rajouter aussi le jaune fluo à choix pour les flyers (qu'on aie toute
   la gamme des stabiloboss) ».

   Cinq couleurs, au choix dans Sanity (« Couleur du flyer », sur une
   soirée et sur un live), ou « Au hasard », le réglage de départ d’une
   nouvelle fiche : la couleur se tire de l’identifiant de la fiche,
   toujours la même pour elle (sur le mur, la page Musique, l’onglet
   « Flyer », le JPEG et le visuel Instagram). Une fiche sans choix, d’avant
   le 15.12.2026 au soir, reste vert acide. Les teintes sont dans
   css/jetons.css (--vert-flyer, --jaune-flyer, --rose-flyer,
   --orange-flyer, --bleu-flyer) et, pour les visuels Instagram, dans le
   Studio (studio/sanity/minimum/flyer/couleurs.ts, qui tire au hasard de
   la même façon : studio/verifications/flyer.mjs le vérifie). */

/** @typedef {import("./types.js").CouleurFlyer} CouleurFlyer */
/** @typedef {import("./types.js").ChoixCouleurFlyer} ChoixCouleurFlyer */

/** Les couleurs, dans l’ordre du Studio et du tirage.
    @type {readonly CouleurFlyer[]} */
export const COULEURS_FLYER = Object.freeze(["vert", "jaune", "rose", "orange", "bleu"]);

/** « Au hasard » : la valeur, dans Sanity. */
export const AU_HASARD = "hasard";

/** Leur nom, comme dans le Studio. @type {Readonly<Record<CouleurFlyer, string>>} */
export const NOMS_DES_COULEURS = Object.freeze({
  vert: "Vert acide",
  jaune: "Jaune fluo",
  rose: "Rose fluo",
  orange: "Orange fluo",
  bleu: "Bleu fluo",
});

/**
 * Le choix de couleur d’un flyer tel que Sanity (ou une adresse) le donne :
 * une couleur, « hasard », ou null s’il n’y en a pas.
 * @param {unknown} valeur
 * @returns {ChoixCouleurFlyer | null}
 */
export function lireChoixDeCouleur(valeur) {
  if (valeur === AU_HASARD) return AU_HASARD;
  return COULEURS_FLYER.find((c) => c === valeur) ?? null;
}

/**
 * La couleur tirée au hasard pour cette fiche, toujours la même : une
 * empreinte (FNV-1a) de son identifiant, sans « drafts. » ni « versions. »
 * devant, pour que le brouillon et la fiche publiée aient la même.
 * @param {string} id
 * @returns {CouleurFlyer}
 */
export function couleurAuHasard(id) {
  const propre = id.replace(/^drafts\./, "").replace(/^versions\.[^.]+\./, "");
  let empreinte = 0x811c9dc5;
  for (let i = 0; i < propre.length; i++) {
    empreinte ^= propre.charCodeAt(i);
    empreinte = Math.imul(empreinte, 0x01000193) >>> 0;
  }
  return COULEURS_FLYER[empreinte % COULEURS_FLYER.length] ?? "vert";
}

/**
 * La couleur du flyer : celle choisie ; au hasard, celle de la fiche ;
 * sans choix, le vert acide.
 * @param {ChoixCouleurFlyer | null | undefined} choix
 * @param {string} id
 * @returns {CouleurFlyer}
 */
export function couleurDuFlyer(choix, id) {
  if (choix === AU_HASARD) return couleurAuHasard(id);
  return choix ?? "vert";
}
