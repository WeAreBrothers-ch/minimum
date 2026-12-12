// @ts-check
/* Minimum : noir ou blanc, le texte qui mord sur la photo d’un flyer.

   Demande du client (11.12.2026) : le texte se pose sur la photo tel quel,
   sans étiquette (« ce que j’aime pas, c’est que le texte sur l’image a
   l’impression d’être collé sur une étiquette ») ; « si la photo est sombre,
   les caractères deviennent blancs dès qu’on passe du bandeau à l’image ».

   Le site regarde la photo là où le texte se pose (en haut à gauche, dans
   la partie que le flyer montre) et prend la couleur qui s’y lit le mieux :
   celle dont le contraste reste le plus fort sur les endroits les moins
   favorables (le dixième le moins lisible), pas en moyenne. Il regarde une
   petite copie de la photo, une seule fois par photo. Tant qu’il n’a pas
   regardé, ou s’il ne peut pas, le texte reste noir.

   flyer.js écrit l’adresse de la photo dans data-photo ; une photo déjà
   regardée reçoit sa couleur dès le dessin du flyer (photoSombre). */

import { imageALaLargeur } from "./sanity.js";

/** Photo déjà regardée → sombre (texte blanc) ou non. @type {Map<string, boolean>} */
const TONS = new Map();

/** Photos en train d’être regardées. @type {Set<string>} */
const EN_COURS = new Set();

/** La largeur de la petite copie regardée, en pixels. */
const COPIE = 64;

/** La part des points qu’on regarde comme les moins favorables. */
const PIRES = 0.1;

/**
 * Vrai si la photo a été regardée et qu’elle est sombre là où le texte se pose.
 * @param {string} cle  L’adresse de la photo, telle que flyer.js l’écrit dans data-photo.
 * @returns {boolean}
 */
export function photoSombre(cle) {
  return TONS.get(cle) === true;
}

/**
 * La luminance relative d’un point (WCAG 2).
 * @param {number} r
 * @param {number} v
 * @param {number} b
 * @returns {number}
 */
function luminance(r, v, b) {
  const lineaire = (/** @type {number} */ c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lineaire(r) + 0.7152 * lineaire(v) + 0.0722 * lineaire(b);
}

/**
 * Le contraste sur les endroits les moins favorables : celui du point qui
 * laisse derrière lui le dixième le moins lisible.
 * @param {number[]} contrastes
 * @returns {number}
 */
function contrasteDesPires(contrastes) {
  const tries = [...contrastes].sort((a, b) => a - b);
  return tries[Math.floor(tries.length * PIRES)] ?? 0;
}

/**
 * Sombre là où le texte se pose ? null si la photo ne se laisse pas lire.
 * @param {HTMLImageElement} copie  La petite copie, chargée.
 * @param {DOMRect} zone  Où se pose le texte, en parts de la photo (0 à 1).
 * @returns {boolean | null}
 */
function mesurer(copie, zone) {
  const largeur = copie.naturalWidth;
  const hauteur = copie.naturalHeight;
  if (!largeur || !hauteur) return null;
  const toile = document.createElement("canvas");
  const sx = zone.x * largeur;
  const sy = zone.y * hauteur;
  toile.width = Math.max(1, Math.round(zone.width * largeur));
  toile.height = Math.max(1, Math.round(zone.height * hauteur));
  const contexte = toile.getContext("2d", { willReadFrequently: true });
  if (!contexte) return null;
  contexte.drawImage(copie, sx, sy, toile.width, toile.height, 0, 0, toile.width, toile.height);
  let points;
  try {
    points = contexte.getImageData(0, 0, toile.width, toile.height).data;
  } catch {
    return null;
  }
  /** @type {number[]} */
  const surNoir = [];
  /** @type {number[]} */
  const surBlanc = [];
  for (let i = 0; i < points.length; i += 4) {
    const l = luminance(points[i] ?? 0, points[i + 1] ?? 0, points[i + 2] ?? 0);
    surNoir.push((l + 0.05) / 0.05);
    surBlanc.push(1.05 / (l + 0.05));
  }
  return contrasteDesPires(surBlanc) > contrasteDesPires(surNoir);
}

/**
 * Où se pose le texte, en parts de la photo entière : le bloc du jour et
 * des heures, rapporté à la partie de la photo que le flyer montre (elle est
 * recadrée au centre, object-fit: cover). Sans mesure possible : le haut à
 * gauche.
 * @param {HTMLImageElement} img
 * @returns {DOMRect}
 */
function zoneDuTexte(img) {
  const parDefaut = new DOMRect(0, 0, 0.8, 0.35);
  const infos = img.parentElement?.querySelector(".flyer__infos");
  const boite = img.getBoundingClientRect();
  const { naturalWidth: nl, naturalHeight: nh } = img;
  if (!infos || boite.width < 1 || boite.height < 1 || !nl || !nh) return parDefaut;
  const texte = infos.getBoundingClientRect();
  const echelle = Math.max(boite.width / nl, boite.height / nh);
  const montreeL = boite.width / echelle / nl;
  const montreeH = boite.height / echelle / nh;
  const x = (1 - montreeL) / 2 + ((texte.left - boite.left) / boite.width) * montreeL;
  const y = (1 - montreeH) / 2 + ((texte.top - boite.top) / boite.height) * montreeH;
  const l = (texte.width / boite.width) * montreeL;
  const h = (Math.min(texte.bottom, boite.bottom) - texte.top) / boite.height * montreeH;
  if (l <= 0 || h <= 0) return parDefaut;
  return new DOMRect(Math.max(0, x), Math.max(0, y), Math.min(1 - x, l), Math.min(1 - y, h));
}

/**
 * Donne sa couleur au texte de chaque flyer de cette photo.
 * @param {string} cle
 * @param {boolean} sombre
 */
function appliquer(cle, sombre) {
  for (const flyer of document.querySelectorAll(".flyer[data-photo]")) {
    if (flyer instanceof HTMLElement && flyer.dataset.photo === cle) flyer.classList.toggle("flyer--photo-sombre", sombre);
  }
}

/**
 * Regarde la photo d’un flyer qui vient de s’afficher, si ce n’est déjà fait.
 * @param {HTMLImageElement} img
 */
function regarder(img) {
  const cle = img.closest(".flyer")?.getAttribute("data-photo");
  if (!cle) return;
  const connu = TONS.get(cle);
  if (connu !== undefined) {
    appliquer(cle, connu);
    return;
  }
  if (EN_COURS.has(cle)) return;
  EN_COURS.add(cle);
  const zone = zoneDuTexte(img);
  const copie = new Image();
  copie.crossOrigin = "anonymous";
  copie.decoding = "async";
  const fin = () => EN_COURS.delete(cle);
  copie.addEventListener("error", fin, { once: true });
  copie.addEventListener(
    "load",
    () => {
      fin();
      const sombre = mesurer(copie, zone);
      if (sombre === null) return;
      TONS.set(cle, sombre);
      appliquer(cle, sombre);
    },
    { once: true }
  );
  copie.src = cle.startsWith("https://cdn.sanity.io/") ? imageALaLargeur(cle, COPIE) : img.currentSrc || img.src;
}

/**
 * Regarde chaque photo de flyer dès qu’elle s’affiche, sur toute la page.
 * @returns {() => void}  Pour arrêter.
 */
export function ecouterLesPhotos() {
  /** @param {Event} e */
  const charge = (e) => {
    if (e.target instanceof HTMLImageElement && e.target.classList.contains("flyer__image")) regarder(e.target);
  };
  document.addEventListener("load", charge, true);
  return () => document.removeEventListener("load", charge, true);
}
