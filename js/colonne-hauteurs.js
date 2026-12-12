// @ts-check
/* Minimum : la hauteur de chaque case d’une colonne du mur (colonne.js),
   en pixels entiers, pour que le défilement sans fin tombe juste. Une
   bande ou une affiche : selon sa forme (PROPORTIONS). Un flyer avec
   photo : à la hauteur de son texte et de sa photo (flyer-forme.js), donc
   mesuré une fois dessiné. */

import { carteHTML } from "./carte.js";
import { PROPORTIONS } from "./flyer-forme.js";

/** @typedef {import("./types.js").Carte} Carte */

/**
 * La hauteur de chaque case d’un tour, en pixels entiers. Une bande ou une
 * affiche : selon sa forme. Un flyer avec photo : on dessine le tour une
 * fois et on le mesure ; arrondi vers le bas, au pire le dernier pixel de
 * sa photo est caché.
 * @param {HTMLElement} colonne
 * @param {{ cartes: Carte[], racine: string }} options
 * @param {number} largeur
 * @returns {number[]}
 */
export function hauteursDesCases(colonne, { cartes, racine }, largeur) {
  const fixe = (/** @type {Carte} */ carte) => Math.round(largeur * PROPORTIONS[carte.format]);
  if (!cartes.some((carte) => carte.format === "flyer")) return cartes.map(fixe);
  colonne.innerHTML = cartes.map((carte) => carteHTML(carte, racine, false, false)).join("");
  const cases = [...colonne.children];
  return cartes.map((carte, i) => {
    const mesure = hauteurDuContenu(cases[i]);
    return carte.format === "flyer" && mesure > 0 ? Math.floor(mesure) : fixe(carte);
  });
}

/**
 * La hauteur d’un flyer : jusqu’au bas de son dernier enfant (la photo).
 * Pas celle de sa boîte : la grille du mur la compte trop courte, parce
 * qu’elle mesure l’image (100 % de large) avant de connaître sa largeur.
 * @param {Element | undefined} element
 * @returns {number}
 */
function hauteurDuContenu(element) {
  const dernier = element?.lastElementChild;
  if (!element || !dernier) return 0;
  return dernier.getBoundingClientRect().bottom - element.getBoundingClientRect().top;
}

/**
 * Donne à chaque flyer avec photo sa hauteur mesurée. Par le script et non
 * dans le HTML : la politique de sécurité du site (.htaccess) refuse les
 * attributs style.
 * @param {HTMLElement} colonne
 * @param {Carte[]} cartes
 * @param {number[]} hauteurs  Pour chaque case d’un tour.
 */
export function fixerLesFlyers(colonne, cartes, hauteurs) {
  [...colonne.children].forEach((element, i) => {
    const place = i % cartes.length;
    if (cartes[place]?.format === "flyer" && element instanceof HTMLElement) element.style.height = `${hauteurs[place] ?? 0}px`;
  });
}
