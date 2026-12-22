// @ts-check
/* Minimum : ce qui monte sur chaque mur, et le dessin d’une case.

   - Un film : son affiche, telle quelle.
   - Un live, une soirée : un flyer, sans cadre (flyer.js, demandes du
     client des 09 et 11.12.2026), en 2:3 comme les affiches des films
     (flyer-forme.js), vert acide.
   - Une rubrique, un réseau : un carré uni de sa couleur, son nom écrit
     dessus (carte-boutons.js). Instagram et Facebook mènent aux comptes
     de Minimum, YouTube à la chaîne @MinimumNeuch (le client, 13.12.2026 :
     « un carré rouge youtube à gauche qui pointe sur la chaîne youtube du
     minimum directement »).
   - Budgette : la location de la salle, le logo du client en bande,
     sans blanc autour (carte-boutons.js, 13 puis 14.12.2026).

   Chaque case dit sa forme (data-format) : la colonne du mur lui donne une
   hauteur entière en pixels (colonne.js). */

import { filmsALAffiche, filmsAnnonces } from "./donnees.js";
import { evenementsVisibles, heuresDeLEvenement, joursDeLEvenement } from "./evenements.js";
import { echapper, heureCourte, jourLong, jourLongMajuscule } from "./format.js";
import { locationHTML, promoHTML, reseauHTML, rubriqueHTML } from "./carte-boutons.js";
import { flyerHTML, flyerSoireeHTML, formeDuFlyerLive, formeDuFlyerSoiree } from "./flyer.js";
import { sourcesImage } from "./images.js";

/** @typedef {import("./types.js").Programme} Programme */
/** @typedef {import("./types.js").Carte} Carte */
/** @typedef {import("./types.js").Emission} Emission */
/**
 * Le mur Cinéma : les films à l’affiche, du plus proche au plus lointain
 * (ceux sans séance prévue après les autres), puis les films annoncés
 * (« Prochainement »), avec ou sans séance, par date de sortie. Un film sans
 * séance, ni annoncé ni à l’affiche, n’y est pas (js/donnees.js).
 * @param {Programme} programme
 * @returns {Carte[]}
 */
export function cartesCinema(programme) {
  const prochaine = (/** @type {string} */ id) =>
    programme.seances
      .filter((s) => s.filmId === id && s.date >= programme.aujourdhui)
      .sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure))[0];

  /** @type {Carte[]} */
  const aLAffiche = filmsALAffiche(programme)
    .map((film) => ({ film, seance: prochaine(film.id) }))
    .sort((a, b) =>
      (a.seance ? a.seance.date + a.seance.heure : "9999").localeCompare(
        b.seance ? b.seance.date + b.seance.heure : "9999"
      )
    )
    .map(({ film, seance }) => ({
      genre: "film",
      id: film.id,
      titre: film.titre,
      lien: `film/?id=${encodeURIComponent(film.id)}`,
      image: film.affiche,
      ligne: seance ? `${jourLongMajuscule(seance.date)}, ${heureCourte(seance.heure)}` : "Pas de séance prévue",
      /* Une première à venir se dit « Première », pas « À l’affiche » (le cinéma, 21.12.2026). */
      etat:
        film.projection && (!film.projection.date || film.projection.date >= programme.aujourdhui)
          ? film.projection.nom
          : "À l’affiche",
      format: "23",
    }));

  /** @type {Carte[]} */
  const annonces = filmsAnnonces(programme).map((film) => ({
    genre: "film",
    id: film.id,
    titre: film.titre,
    lien: `film/?id=${encodeURIComponent(film.id)}`,
    image: film.affiche,
    ligne: film.sortie ? `Sortie le ${jourLong(film.sortie)}` : "Date à venir",
    etat: "Prochainement",
    format: "23",
  }));

  return [...cartesEvenements(programme, true), ...aLAffiche, ...annonces];
}

/**
 * Les événements du lieu, leur affiche telle quelle (le cinéma, 22.12.2026 :
 * HOLD UP « n’apparaît pas sur la page d’accueil »). Dans le mur Cinéma s’il
 * est relié à des films, sinon dans le mur Musique.
 * @param {Programme} programme
 * @param {boolean} avecFilms
 * @returns {Carte[]}
 */
function cartesEvenements(programme, avecFilms) {
  return evenementsVisibles(programme)
    .filter((e) => e.films.length > 0 === avecFilms)
    .map((e) => {
      const { largeur = 2, hauteur = 3 } = e.affiche ?? {};
      return {
        genre: "evenement",
        id: e.id,
        titre: e.titre,
        lien: `evenement/?id=${encodeURIComponent(e.id)}`,
        image: e.affiche,
        ligne: [joursDeLEvenement(e), heuresDeLEvenement(e)].filter(Boolean).join(", "),
        etat: "Événement",
        /* La forme la plus proche de l’affiche, pour la rogner le moins possible. */
        format: largeur / hauteur > 0.7 ? "34" : "23",
      };
    });
}

/**
 * Le mur Musique : les événements, puis les soirées à venir et les flyers des lives (celui en
 * cours, puis ceux à venir), mêlés un à un pour que la radio ne disparaisse
 * pas sous les affiches.
 * @param {Programme} programme
 * @returns {Carte[]}
 */
export function cartesMusique(programme) {
  const aVenir = programme.soirees.filter((s) => s.date >= programme.aujourdhui);
  const livesAVenir = programme.emissions.filter((e) => e.enDirect || e.date >= programme.aujourdhui);

  /** @type {Carte[]} */
  const soirees = aVenir
    .sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure))
    .map((s) => ({
      genre: "soiree",
      id: s.id,
      titre: s.titre,
      lien: `soiree/?id=${encodeURIComponent(s.id)}`,
      image: s.affiche,
      ligne: `${jourLongMajuscule(s.date)}, ${heureCourte(s.heure)}`,
      etat: "Soirée",
      format: formeDuFlyerSoiree(s).format,
      soiree: s,
    }));

  /** @type {Carte[]} */
  const lives = livesAVenir
    .sort((a, b) => Number(b.enDirect) - Number(a.enDirect) || (a.date + a.heure).localeCompare(b.date + b.heure))
    .map((e) => ({
      genre: "emission",
      id: e.id,
      titre: e.titre,
      lien: `musique/#${e.id}`,
      image: e.visuel,
      ligne: `${jourLongMajuscule(e.date)}, ${heureCourte(e.heure)}`,
      etat: e.enDirect ? "En direct" : "Live à venir",
      format: formeDuFlyerLive(e).format,
      live: e,
    }));

  /** @type {Carte[]} */
  const melange = cartesEvenements(programme, false);
  for (let i = 0; i < Math.max(soirees.length, lives.length); i++) {
    const soiree = soirees[i];
    const live = lives[i];
    if (soiree) melange.push(soiree);
    if (live) melange.push(live);
  }
  return melange;
}

/**
 * L’adresse d’une case, depuis la page : une adresse complète (un réseau)
 * reste telle quelle.
 * @param {string} lien
 * @param {string} racine
 * @returns {string}
 */
function adresse(lien, racine) {
  return /^https?:\/\//.test(lien) ? lien : racine + lien;
}

/**
 * Le dessin d’une case.
 * @param {Carte} carte
 * @param {string} racine      Chemin relatif vers la racine du site.
 * @param {boolean} accessible Faux pour les copies du mur, cachées aux lecteurs d’écran.
 * @param {boolean} prioritaire Vrai pour les cases visibles à l’arrivée.
 * @returns {string}
 */
export function carteHTML(carte, racine, accessible, prioritaire) {
  const cache = accessible ? "" : ' aria-hidden="true" tabindex="-1"';
  const lien = adresse(carte.lien, racine);
  if (carte.genre === "rubrique") return rubriqueHTML(carte, lien, cache);
  if (carte.genre === "reseau") return reseauHTML(carte, lien, cache);
  if (carte.genre === "location") return locationHTML(carte, lien, cache, racine);
  if (carte.genre === "promo") return promoHTML(carte, lien, cache, racine);
  const reglages = { lien, attributs: cache, prioritaire };
  if (carte.live) return flyerHTML(carte.live, racine, reglages);
  if (carte.soiree) return flyerSoireeHTML(carte.soiree, racine, reglages);

  const typo = carte.image === null;
  const contenu = typo ? contenuTypographique(carte) : imageHTML(carte, racine, prioritaire);
  return `<a class="carte${typo ? " carte--typo" : ""}" href="${echapper(lien)}" data-format="${carte.format}"${cache}>${contenu}</a>`;
}

/**
 * @param {Carte} carte
 * @returns {string}
 */
function contenuTypographique(carte) {
  return (
    `<span class="carte__haut"><span class="carte__titre">${echapper(carte.titre)}</span>` +
    `<span class="carte__etat pastille pastille--etat">${echapper(carte.etat)}</span></span>` +
    `<span class="carte__bas"><span class="carte__tirets tirets" aria-hidden="true"></span>` +
    `<span class="carte__ligne">${echapper(carte.ligne)}</span></span>`
  );
}

/**
 * @param {Carte} carte
 * @param {string} racine
 * @param {boolean} prioritaire
 * @returns {string}
 */
function imageHTML(carte, racine, prioritaire) {
  if (!carte.image) return "";
  const { src, srcset, sizes } = sourcesImage(carte.image, racine, [320, 480, 720, 960], "(min-width: 56rem) 25vw, 50vw");
  /* Pas de chargement différé : le mur répète les mêmes affiches de copie en
     copie, et une affiche qui n'arrive qu'au moment de passer à l'écran
     laisserait une case vide (noire côté Musique) quand on défile vite. Le
     navigateur ne télécharge chaque image qu'une fois. */
  const chargement = prioritaire ? ' fetchpriority="high"' : "";
  const variantes = srcset ? ` srcset="${echapper(srcset)}" sizes="${echapper(sizes)}"` : "";
  return (
    `<img class="carte__image" src="${echapper(src)}"${variantes} width="480" height="720" ` +
    `alt="${echapper(carte.image.alt)}" decoding="async"${chargement}>`
  );
}
