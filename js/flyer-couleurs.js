// @ts-check
/* Minimum : les couleurs des flyers.

   Le 15.12.2026, le client (Laurent, par message) : « il faudrait que je
   puisse choisir entre 3 ou 4 couleurs », « une palette de 3-4 couleurs
   fluo » ; puis, sur les essais : « C'est bien les 4 couleurs (le orange
   un peu plus orange plus clair : là il est trop proche du rouge) ». Le
   vert acide reste la couleur de départ ; les autres se choisissent dans
   Sanity (« Couleur du flyer », sur une soirée et sur un live). Les
   teintes sont dans css/jetons.css (--vert-flyer, --rose-flyer,
   --orange-flyer, --bleu-flyer) et, pour les visuels Instagram, dans le
   Studio (studio/sanity/minimum/flyer/couleurs.ts). */

/** @typedef {import("./types.js").CouleurFlyer} CouleurFlyer */

/** Les couleurs, dans l’ordre du Studio ; la première est celle de départ.
    @type {readonly CouleurFlyer[]} */
export const COULEURS_FLYER = Object.freeze(["vert", "rose", "orange", "bleu"]);

/** Leur nom, comme dans le Studio. @type {Readonly<Record<CouleurFlyer, string>>} */
export const NOMS_DES_COULEURS = Object.freeze({
  vert: "Vert acide",
  rose: "Rose fluo",
  orange: "Orange fluo",
  bleu: "Bleu fluo",
});

/**
 * La couleur d’un flyer telle que Sanity (ou une adresse) la donne ; null
 * si ce n’en est pas une.
 * @param {unknown} valeur
 * @returns {CouleurFlyer | null}
 */
export function lireCouleurFlyer(valeur) {
  return COULEURS_FLYER.find((c) => c === valeur) ?? null;
}
