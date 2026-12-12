// @ts-check
/* Minimum : une colonne d’affiches qui défile sans fin, de son côté.

   La colonne empile plusieurs copies d’un même cycle d’affiches. On se
   tient vers la copie du milieu ; quand le défilement s’arrête trop loin,
   on revient d’un nombre entier de cycles. Le contenu étant identique
   d’une copie à l’autre, le saut ne se voit pas. Chaque case a une hauteur
   entière en pixels : selon sa forme pour une bande ou une affiche 2:3
   (data-format) ; mesurée pour un flyer avec photo, qui a la hauteur de son
   texte et de sa photo (flyer-forme.js). Le cycle tombe juste et le saut
   n’accumule aucun décalage.

   Vingt et une copies : dix cycles de chaque côté du milieu, des dizaines
   de milliers de pixels. Même lancée très fort, plusieurs fois de suite,
   la colonne n’atteint jamais son bout (sur iPhone, le bout rebondit et
   laisse voir le fond noir). Les affiches sont les mêmes d’une copie à
   l’autre : chacune n’est téléchargée qu’une fois (carte.js).

*/

import { carteHTML } from "./carte.js";
import { fixerLesFlyers, hauteursDesCases } from "./colonne-hauteurs.js";
import { PROPORTIONS } from "./flyer-forme.js";

/** @typedef {import("./types.js").Carte} Carte */
/** @typedef {import("./types.js").FormatCase} FormatCase */

const COPIES = 21;
const CENTRE = 10;
const ATTENTE_ARRET = 120;

/**
 * @typedef {Object} OptionsColonne
 * @property {Carte[]} cartes       Les cases d’un tour de colonne, dans l’ordre.
 * @property {string} racine
 * @property {boolean} accessible   Vrai pour la colonne que lisent le clavier et les lecteurs d’écran.
 * @property {number} depart        Où la colonne commence, en largeurs de colonne (0 : la première case
 *                                  tout en haut ; −0,5 : elle arrive une demi-largeur plus bas).
 */

/**
 * @typedef {Object} Geometrie
 * @property {number} cycle     Hauteur d’un cycle, en pixels (0 : colonne sans largeur).
 * @property {number} largeur   Largeur de la colonne au moment du calcul.
 */

/**
 * Remplit une colonne défilante et renvoie de quoi la démonter.
 * @param {HTMLElement} colonne
 * @param {OptionsColonne} options
 * @returns {() => void}
 */
export function monterColonne(colonne, options) {
  let geometrie = construire(colonne, options);
  colonne.scrollTop = CENTRE * geometrie.cycle + Math.round(options.depart * geometrie.largeur);

  let minuterie = 0;
  let enAttente = false;

  const recentrer = () => {
    const { cycle } = geometrie;
    const y = colonne.scrollTop;
    if (cycle === 0 || (y >= (CENTRE - 2) * cycle && y <= (CENTRE + 2) * cycle)) return;
    colonne.scrollTop = CENTRE * cycle + (((y % cycle) + cycle) % cycle);
  };


  const auDefilement = () => {
    window.clearTimeout(minuterie);
    minuterie = window.setTimeout(recentrer, ATTENTE_ARRET);
    if (enAttente) return;
    enAttente = true;
    window.requestAnimationFrame(() => {
      enAttente = false;
      const { cycle } = geometrie;
      const max = colonne.scrollHeight - colonne.clientHeight;
      if (colonne.scrollTop < cycle || colonne.scrollTop > max - cycle) recentrer();
    });
  };

  /* On redessine en gardant la même affiche en vue. */
  let actif = true;
  const redessiner = () => {
    if (!actif) return;
    const fraction = geometrie.cycle ? (colonne.scrollTop % geometrie.cycle) / geometrie.cycle : 0;
    geometrie = construire(colonne, options);
    colonne.scrollTop = (CENTRE + fraction) * geometrie.cycle;
  };

  /* La largeur change. */
  const observateur = new ResizeObserver(() => {
    if (Math.abs(colonne.clientWidth - geometrie.largeur) < 1) return;
    redessiner();
  });

  /* La police arrive après le premier dessin : le texte des flyers change
     de hauteur, on les mesure à nouveau. */
  if (document.fonts.status !== "loaded") document.fonts.ready.then(redessiner, () => undefined);

  colonne.addEventListener("scroll", auDefilement, { passive: true });
  observateur.observe(colonne);

  return () => {
    actif = false;
    window.clearTimeout(minuterie);
    colonne.removeEventListener("scroll", auDefilement);
    observateur.disconnect();
  };
}

/**
 * Dessine les cases de la colonne et renvoie sa géométrie.
 * @param {HTMLElement} colonne
 * @param {OptionsColonne} options
 * @returns {Geometrie}
 */
function construire(colonne, options) {
  const largeur = colonne.clientWidth;
  if (largeur < 1 || options.cartes.length === 0) {
    colonne.innerHTML = "";
    return { cycle: 0, largeur };
  }
  const joint = parseFloat(getComputedStyle(colonne).rowGap) || 0;
  for (const format of /** @type {FormatCase[]} */ (Object.keys(PROPORTIONS))) {
    colonne.style.setProperty(`--hauteur-${format}`, `${Math.round(largeur * PROPORTIONS[format])}px`);
  }
  const hauteurs = hauteursDesCases(colonne, options, largeur);
  const serie = hauteurs.reduce((somme, hauteur) => somme + hauteur + joint, 0);

  /* Assez de tours par cycle pour qu’un cycle dépasse l’écran. */
  const ecran = colonne.clientHeight || window.innerHeight;
  const tours = Math.max(1, Math.ceil((ecran * 1.5) / serie));

  const cycle = serie * tours;
  const debut = Math.round(options.depart * largeur);
  colonne.innerHTML = casesHTML(options, { tours, hauteurs, joint, cycle, ecran, debut });
  fixerLesFlyers(colonne, options.cartes, hauteurs);
  return { cycle, largeur };
}

/**
 * @typedef {Object} Mesures
 * @property {number} tours     Combien de fois la liste des cases dans un cycle.
 * @property {number[]} hauteurs  En pixels, pour chaque case d’un tour.
 * @property {number} joint
 * @property {number} cycle
 * @property {number} ecran
 * @property {number} debut     Le haut de l’écran à l’arrivée, depuis le début du cycle du milieu.
 */

/**
 * Toutes les copies du cycle, de haut en bas.
 * @param {OptionsColonne} options
 * @param {Mesures} mesures
 * @returns {string}
 */
function casesHTML({ cartes, racine, accessible }, { tours, hauteurs, joint, cycle, ecran, debut }) {
  const parCycle = cartes.length * tours;
  let html = "";
  for (let copie = 0; copie < COPIES; copie++) {
    let y = 0;
    for (let place = 0; place < parCycle; place++) {
      const carte = cartes[place % cartes.length];
      if (!carte) continue;
      const hauteur = hauteurs[place % cartes.length] ?? 0;
      /* Une seule fois chaque affiche pour les lecteurs d’écran et le clavier :
         la première série de la copie du milieu, dans la colonne accessible.
         La case d’une rubrique, elle, est lue dans chaque colonne. */
      const lisible = copie === CENTRE && place < cartes.length && (accessible || carte.genre === "rubrique");
      /* À l’arrivée, on voit le haut de la copie du milieu, et parfois le bas
         de celle d’avant. */
      const prioritaire =
        (copie === CENTRE && y < ecran + debut) || (copie === CENTRE - 1 && y + hauteur > cycle + debut);
      html += carteHTML(carte, racine, lisible, prioritaire);
      y += hauteur + joint;
    }
  }
  return html;
}
