// @ts-check
/* Minimum : une colonne d’affiches qui défile sans fin, de son côté.

   La colonne empile plusieurs copies d’un même cycle d’affiches. On se
   tient vers la copie du milieu ; quand le défilement s’arrête trop loin,
   on revient d’un nombre entier de cycles. Le contenu étant identique
   d’une copie à l’autre, le saut ne se voit pas. Chaque case a une hauteur
   entière en pixels, selon sa forme (data-format : un carré, une affiche
   2:3, un flyer en 4:5 ou en 3:4) : le cycle tombe juste et le saut
   n’accumule aucun décalage.

   Vingt et une copies : dix cycles de chaque côté du milieu, des dizaines
   de milliers de pixels. Même lancée très fort, plusieurs fois de suite,
   la colonne n’atteint jamais son bout (sur iPhone, le bout rebondit et
   laisse voir le fond noir). Les affiches sont les mêmes d’une copie à
   l’autre : chacune n’est téléchargée qu’une fois (carte.js).

   Les cadres des flyers (demande du client, 09.12.2026) : une couleur à
   gauche, une autre à droite. Sur ordinateur, chaque colonne a la sienne ;
   sur téléphone, un mur n’a qu’une colonne, et ses flyers prennent l’une
   puis l’autre.

   La fenêtre YouTube (même jour) : un seul lecteur par colonne, posé sur
   la case YouTube en vue. Un lecteur dans chaque copie chargerait autant
   de vidéos, et le son de l’une continuerait hors de vue. Quand la colonne
   revient d’un cycle, le lecteur suit : déplacé, il ne se recharge pas. */

import { carteHTML, estUnFlyer } from "./carte.js";

/** @typedef {import("./types.js").Carte} Carte */
/** @typedef {import("./types.js").FormatCase} FormatCase */

const COPIES = 21;
const CENTRE = 10;
const ATTENTE_ARRET = 120;

/** La hauteur d’une case, en largeurs de colonne, selon sa forme.
    @type {Readonly<Record<FormatCase, number>>} */
export const PROPORTIONS = Object.freeze({ carre: 1, "45": 1.25, "34": 4 / 3, "23": 1.5 });

/**
 * @typedef {Object} OptionsColonne
 * @property {Carte[]} cartes       Les cases d’un tour de colonne, dans l’ordre.
 * @property {string} racine
 * @property {boolean} accessible   Vrai pour la colonne que lisent le clavier et les lecteurs d’écran.
 * @property {number} depart        Où la colonne commence, en largeurs de colonne (0 : la première case
 *                                  tout en haut ; −0,5 : elle arrive une demi-largeur plus bas).
 * @property {"gauche" | "droite" | "alterne"} cadre  La couleur des cadres de ses flyers.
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
  /** @type {HTMLIFrameElement | null} */
  let lecteur = poserLecteur(colonne, null);

  let minuterie = 0;
  let enAttente = false;

  const recentrer = () => {
    const { cycle } = geometrie;
    const y = colonne.scrollTop;
    if (cycle === 0 || (y >= (CENTRE - 2) * cycle && y <= (CENTRE + 2) * cycle)) return;
    colonne.scrollTop = CENTRE * cycle + (((y % cycle) + cycle) % cycle);
  };

  const alArret = () => {
    recentrer();
    lecteur = poserLecteur(colonne, lecteur);
  };

  const auDefilement = () => {
    window.clearTimeout(minuterie);
    minuterie = window.setTimeout(alArret, ATTENTE_ARRET);
    if (enAttente) return;
    enAttente = true;
    window.requestAnimationFrame(() => {
      enAttente = false;
      const { cycle } = geometrie;
      const max = colonne.scrollHeight - colonne.clientHeight;
      if (colonne.scrollTop < cycle || colonne.scrollTop > max - cycle) recentrer();
    });
  };

  /* La largeur change : on redessine en gardant la même affiche en vue. */
  const observateur = new ResizeObserver(() => {
    if (Math.abs(colonne.clientWidth - geometrie.largeur) < 1) return;
    const fraction = geometrie.cycle ? (colonne.scrollTop % geometrie.cycle) / geometrie.cycle : 0;
    geometrie = construire(colonne, options);
    colonne.scrollTop = (CENTRE + fraction) * geometrie.cycle;
    lecteur = poserLecteur(colonne, null);
  });

  colonne.addEventListener("scroll", auDefilement, { passive: true });
  observateur.observe(colonne);

  return () => {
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
  /** @type {Record<FormatCase, number>} */
  const hauteurs = { carre: 0, "45": 0, "34": 0, "23": 0 };
  for (const format of /** @type {FormatCase[]} */ (Object.keys(PROPORTIONS))) {
    hauteurs[format] = Math.round(largeur * PROPORTIONS[format]);
    colonne.style.setProperty(`--hauteur-${format}`, `${hauteurs[format]}px`);
  }
  const serie = options.cartes.reduce((somme, carte) => somme + hauteurs[carte.format] + joint, 0);

  /* Assez de tours par cycle pour qu’un cycle dépasse l’écran. Quand les
     cadres alternent, un nombre pair de flyers par cycle : chaque cadre
     garde sa couleur d’un cycle à l’autre (le saut ne se voit pas), et deux
     flyers qui se suivent n’ont jamais la même. */
  const ecran = colonne.clientHeight || window.innerHeight;
  let tours = Math.max(1, Math.ceil((ecran * 1.5) / serie));
  const flyers = options.cartes.filter(estUnFlyer).length;
  if (options.cadre === "alterne" && flyers % 2 === 1 && tours % 2 === 1) tours += 1;

  const cycle = serie * tours;
  const debut = Math.round(options.depart * largeur);
  colonne.innerHTML = casesHTML(options, { tours, hauteurs, joint, cycle, ecran, debut });
  return { cycle, largeur };
}

/**
 * @typedef {Object} Mesures
 * @property {number} tours     Combien de fois la liste des cases dans un cycle.
 * @property {Record<FormatCase, number>} hauteurs  En pixels.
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
function casesHTML({ cartes, racine, accessible, cadre }, { tours, hauteurs, joint, cycle, ecran, debut }) {
  const parCycle = cartes.length * tours;
  let html = "";
  for (let copie = 0; copie < COPIES; copie++) {
    let y = 0;
    let flyer = 0;
    for (let place = 0; place < parCycle; place++) {
      const carte = cartes[place % cartes.length];
      if (!carte) continue;
      const hauteur = hauteurs[carte.format];
      /* Une seule fois chaque affiche pour les lecteurs d’écran et le clavier :
         la première série de la copie du milieu, dans la colonne accessible.
         La case d’une rubrique, elle, est lue dans chaque colonne. */
      const lisible = copie === CENTRE && place < cartes.length && (accessible || carte.genre === "rubrique");
      /* À l’arrivée, on voit le haut de la copie du milieu, et parfois le bas
         de celle d’avant. */
      const prioritaire =
        (copie === CENTRE && y < ecran + debut) || (copie === CENTRE - 1 && y + hauteur > cycle + debut);
      /** @type {"gauche" | "droite"} */
      let cote = cadre === "droite" ? "droite" : "gauche";
      if (estUnFlyer(carte)) {
        if (cadre === "alterne" && flyer % 2 === 1) cote = "droite";
        flyer += 1;
      }
      html += carteHTML(carte, racine, lisible, prioritaire, cote);
      y += hauteur + joint;
    }
  }
  return html;
}

/**
 * Pose le lecteur du live sur la fenêtre YouTube la plus proche du milieu
 * de l’écran, s’il n’est pas déjà sur une fenêtre en vue. Il est créé la
 * première fois, puis seulement déplacé. Pas de fenêtre (pas de live en
 * cours, ou ni chaîne ni vidéo) : pas de lecteur.
 * @param {HTMLElement} colonne
 * @param {HTMLIFrameElement | null} lecteur
 * @returns {HTMLIFrameElement | null}
 */
function poserLecteur(colonne, lecteur) {
  const fenetres = [...colonne.querySelectorAll("[data-lecteur]")].filter((el) => el instanceof HTMLElement);
  if (fenetres.length === 0) {
    lecteur?.remove();
    return null;
  }
  const haut = colonne.scrollTop;
  const bas = haut + colonne.clientHeight;
  if (lecteur?.isConnected) {
    const y = parseFloat(lecteur.style.top) || 0;
    const h = parseFloat(lecteur.style.height) || 0;
    if (y + h > haut && y < bas) return lecteur;
  }

  const boite = colonne.getBoundingClientRect();
  /** @param {HTMLElement} el */
  const place = (el) => {
    const r = el.getBoundingClientRect();
    return {
      y: r.top - boite.top - colonne.clientTop + colonne.scrollTop,
      x: r.left - boite.left - colonne.clientLeft,
      largeur: r.width,
      hauteur: r.height,
    };
  };
  const milieu = (haut + bas) / 2;
  const [fenetre] = fenetres
    .map((el) => ({ el, ...place(/** @type {HTMLElement} */ (el)) }))
    .sort((a, b) => Math.abs(a.y + a.hauteur / 2 - milieu) - Math.abs(b.y + b.hauteur / 2 - milieu));
  if (!fenetre) return lecteur;

  let iframe = lecteur;
  if (!iframe?.isConnected) {
    iframe = document.createElement("iframe");
    iframe.className = "mur__lecteur";
    iframe.src = /** @type {HTMLElement} */ (fenetre.el).dataset.lecteur ?? "";
    iframe.title = "Le live en cours, sur YouTube";
    iframe.allow = "fullscreen; picture-in-picture; encrypted-media";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    colonne.append(iframe);
  }
  iframe.style.top = `${fenetre.y}px`;
  iframe.style.left = `${fenetre.x}px`;
  iframe.style.width = `${fenetre.largeur}px`;
  iframe.style.height = `${fenetre.hauteur}px`;
  return iframe;
}
