// @ts-check
/* Minimum : ce qui monte sur chaque mur, et le dessin d’une case.

   - Un film : son affiche, telle quelle.
   - Un live, une soirée, une pub permanente : un flyer, dans son cadre de
     couleur (flyer.js, demandes du client du 09.12.2026).
   - Une rubrique : un carré de sa couleur, rien dessus.
   - Un réseau : un carré à sa couleur, son nom en grand. YouTube en rouge,
     avec la fenêtre du live ; Instagram en orange et Facebook en bleu, de
     simples liens vers les comptes de Minimum (config.js, RESEAUX).

   Chaque case dit sa forme (data-format) : la colonne du mur lui donne une
   hauteur entière en pixels (colonne.js). */

import { RESEAUX } from "./config.js";
import { filmsALAffiche, filmsAnnonces } from "./donnees.js";
import { echapper, heureCourte, jourLong, jourLongMajuscule } from "./format.js";
import { flyerHTML, flyerPubHTML, flyerSoireeHTML, formatDuFlyer, heureFlyer, taillePourLeNom } from "./flyer.js";
import { sourcesImage } from "./images.js";
import { lecteurDuDirect, lienChaine } from "./youtube.js";

/** @typedef {import("./types.js").Programme} Programme */
/** @typedef {import("./types.js").Carte} Carte */
/** @typedef {import("./types.js").Emission} Emission */
/** @typedef {import("./types.js").Pub} Pub */

/**
 * Les pubs permanentes d’un mur, en cases (demande du client, 09.12.2026) :
 * sans date, elles restent tant qu’on ne les retire pas.
 * @param {Programme} programme
 * @param {Pub["mur"]} mur
 * @returns {Carte[]}
 */
function cartesPubs(programme, mur) {
  return programme.pubs
    .filter((p) => p.mur === mur)
    .map((p) => ({
      genre: "pub",
      id: p.id,
      titre: p.titre,
      /* Sans adresse, la pub mène à la page de son mur. */
      lien: p.lien ?? (mur === "cinema" ? "cinema/" : "musique/"),
      image: p.image,
      ligne: p.lignes.join(", "),
      etat: "",
      format: formatDuFlyer(p.image),
      pub: p,
    }));
}

/**
 * Le mur Cinéma : les films à l’affiche, du plus proche au plus lointain,
 * puis les films annoncés par date de sortie, et les pubs du cinéma.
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
      ((a.seance?.date ?? "") + (a.seance?.heure ?? "")).localeCompare(
        (b.seance?.date ?? "") + (b.seance?.heure ?? "")
      )
    )
    .map(({ film, seance }) => ({
      genre: "film",
      id: film.id,
      titre: film.titre,
      lien: `film/?id=${encodeURIComponent(film.id)}`,
      image: film.affiche,
      ligne: seance ? `${jourLongMajuscule(seance.date)}, ${heureCourte(seance.heure)}` : film.realisation,
      etat: "À l’affiche",
      format: "23",
    }));

  /** @type {Carte[]} */
  const annonces = filmsAnnonces(programme).map((film) => ({
    genre: "film",
    id: film.id,
    titre: film.titre,
    lien: `film/?id=${encodeURIComponent(film.id)}`,
    image: film.affiche,
    ligne: film.sortie ? `Sortie le ${jourLong(film.sortie)}` : film.realisation,
    etat: "Prochainement",
    format: "23",
  }));

  return [...aLAffiche, ...annonces, ...cartesPubs(programme, "cinema")];
}

/**
 * Le mur Musique : les soirées à venir et les flyers des lives (celui en
 * cours, puis ceux à venir), mêlés un à un pour que la radio ne disparaisse
 * pas sous les affiches, et les pubs de la musique.
 * @param {Programme} programme
 * @returns {Carte[]}
 */
export function cartesMusique(programme) {
  /** @type {Carte[]} */
  const soirees = programme.soirees
    .filter((s) => s.date >= programme.aujourdhui)
    .sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure))
    .map((s) => ({
      genre: "soiree",
      id: s.id,
      titre: s.titre,
      lien: `soiree/?id=${encodeURIComponent(s.id)}`,
      image: s.affiche,
      ligne: `${jourLongMajuscule(s.date)}, ${heureCourte(s.heure)}`,
      etat: "Soirée",
      format: formatDuFlyer(s.affiche),
      soiree: s,
    }));

  /** @type {Carte[]} */
  const lives = programme.emissions
    .filter((e) => e.enDirect || e.date >= programme.aujourdhui)
    .sort((a, b) => Number(b.enDirect) - Number(a.enDirect) || (a.date + a.heure).localeCompare(b.date + b.heure))
    .map((e) => ({
      genre: "emission",
      id: e.id,
      titre: e.titre,
      lien: `musique/#${e.id}`,
      image: e.visuel,
      ligne: `${jourLongMajuscule(e.date)}, ${heureCourte(e.heure)}`,
      etat: e.enDirect ? "En direct" : "Live à venir",
      format: formatDuFlyer(e.visuel),
      live: e,
    }));

  /** @type {Carte[]} */
  const melange = [];
  for (let i = 0; i < Math.max(soirees.length, lives.length); i++) {
    const soiree = soirees[i];
    const live = lives[i];
    if (soiree) melange.push(soiree);
    if (live) melange.push(live);
  }
  return [...melange, ...cartesPubs(programme, "musique")];
}

/**
 * Les trois réseaux, en cases permanentes (demande du client, 09.12.2026).
 * YouTube : la fenêtre du live en cours (le lecteur, dès qu’on a la chaîne
 * ou la vidéo du live), sinon le prochain live annoncé. Instagram et
 * Facebook : leur nom, le compte, un lien ; pas de lien tant que le client
 * n’a pas donné l’adresse (config.js).
 * @param {Emission[]} emissions   Les lives (aucun si le programme manque).
 * @param {string} aujourdhui      AAAA-MM-JJ
 * @returns {{ youtube: Carte, instagram: Carte, facebook: Carte }}
 */
export function cartesReseaux(emissions, aujourdhui) {
  const enCours = emissions.find((e) => e.enDirect) ?? null;
  const prochain =
    emissions
      .filter((e) => !e.enDirect && e.date >= aujourdhui)
      .sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure))[0] ?? null;
  const live = enCours ?? prochain;

  /** @type {Carte} */
  const youtube = {
    genre: "reseau",
    reseau: "youtube",
    id: "reseau-youtube",
    titre: "YouTube",
    /* En direct : la page Musique, le lecteur en grand ; sinon la chaîne. */
    lien: enCours ? "musique/#direct" : lienChaine() ?? "musique/",
    image: live?.visuel ?? null,
    ligne: live ? `${jourLongMajuscule(live.date)}, ${heureFlyer(live.heure)}` : "",
    etat: enCours ? "En direct" : prochain ? "Prochain live" : "Live YouTube",
    format: "carre",
    lecteur: enCours ? lecteurDuDirect(enCours) : null,
  };
  if (live) youtube.live = live;

  /**
   * @param {"instagram" | "facebook"} reseau
   * @param {string} titre
   * @returns {Carte}
   */
  const lienVers = (reseau, titre) => ({
    genre: "reseau",
    reseau,
    id: `reseau-${reseau}`,
    titre,
    lien: RESEAUX[reseau].adresse ?? "",
    image: null,
    ligne: RESEAUX[reseau].compte ?? "",
    etat: "",
    format: "carre",
  });

  return { youtube, instagram: lienVers("instagram", "Instagram"), facebook: lienVers("facebook", "Facebook") };
}

/**
 * L’adresse d’une case, depuis la page : une adresse complète (un réseau,
 * une pub qui mène ailleurs) reste telle quelle.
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
 * @param {"gauche" | "droite"} [cote]  Un flyer : le côté du mur, qui donne la couleur de son cadre.
 * @returns {string}
 */
export function carteHTML(carte, racine, accessible, prioritaire, cote = "gauche") {
  const cache = accessible ? "" : ' aria-hidden="true" tabindex="-1"';
  const lien = adresse(carte.lien, racine);
  if (carte.genre === "rubrique") return rubriqueHTML(carte, lien, cache);
  if (carte.genre === "reseau") {
    return carte.reseau === "youtube" ? youtubeHTML(carte, lien, cache, racine, prioritaire) : reseauHTML(carte, lien, cache);
  }
  const reglages = { lien, attributs: cache, prioritaire, cote };
  if (carte.live) return flyerHTML(carte.live, racine, reglages);
  if (carte.soiree) return flyerSoireeHTML(carte.soiree, racine, reglages);
  if (carte.pub) return flyerPubHTML(carte.pub, racine, reglages);

  const typo = carte.image === null;
  const contenu = typo ? contenuTypographique(carte) : imageHTML(carte, racine, prioritaire);
  return `<a class="carte${typo ? " carte--typo" : ""}" href="${echapper(lien)}" data-format="${carte.format}"${cache}>${contenu}</a>`;
}

/**
 * Une rubrique dans le mur : un carré de sa couleur, rien dessus, pas de
 * flèche (revu le 04.12.2026). Son nom n’est là que pour les lecteurs
 * d’écran.
 * @param {Carte} carte
 * @param {string} lien
 * @param {string} cache     Attributs en plus (copie cachée).
 * @returns {string}
 */
function rubriqueHTML(carte, lien, cache) {
  const classes = `carte carte--rubrique carte--${carte.teinte ?? "cinema"}`;
  return (
    `<a class="${classes}" href="${echapper(lien)}" data-format="carre"${cache}>` +
    `<span class="visuellement-cache">${echapper(carte.titre)}</span></a>`
  );
}

/**
 * Le nom d’un réseau, en grand : il prend toute la largeur de la case.
 * @param {string} nom
 * @returns {string}
 */
function nomDuReseau(nom) {
  return `<span class="reseau__nom" data-em="${taillePourLeNom(nom)}">${echapper(nom)}</span>`;
}

/**
 * Instagram ou Facebook : un carré à sa couleur, son nom, le compte, un
 * lien vers le réseau. Tant que l’adresse manque, la case est là, sans lien.
 * @param {Carte} carte
 * @param {string} lien
 * @param {string} cache
 * @returns {string}
 */
function reseauHTML(carte, lien, cache) {
  const classes = `carte reseau reseau--${carte.reseau ?? "instagram"}`;
  const contenu =
    nomDuReseau(carte.titre) + (carte.ligne ? `<span class="reseau__compte">${echapper(carte.ligne)}</span>` : "");
  if (!carte.lien) return `<div class="${classes}" data-format="carre"${cache}>${contenu}</div>`;
  return `<a class="${classes}" href="${echapper(lien)}" rel="noopener" data-format="carre"${cache}>${contenu}</a>`;
}

/**
 * YouTube : un carré rouge, et dedans la fenêtre du live. Le lecteur n’est
 * pas dans la case : le mur répète chaque case de copie en copie, et un
 * lecteur dans chacune chargerait autant de vidéos. La fenêtre porte son
 * adresse (data-lecteur) ; la colonne pose un seul lecteur sur la fenêtre
 * en vue (colonne.js). Sans lecteur, la fenêtre montre l’image du live.
 * @param {Carte} carte
 * @param {string} lien
 * @param {string} cache
 * @param {string} racine
 * @param {boolean} prioritaire
 * @returns {string}
 */
function youtubeHTML(carte, lien, cache, racine, prioritaire) {
  const live = carte.live;
  let image = "";
  if (carte.image) {
    const { src, srcset, sizes } = sourcesImage(carte.image, racine, [320, 480, 720], "(min-width: 56rem) 25vw, 50vw");
    const variantes = srcset ? ` srcset="${echapper(srcset)}" sizes="${echapper(sizes)}"` : "";
    const couleur = live?.couleur ? " reseau__image--couleur" : "";
    image =
      `<img class="reseau__image${couleur}" src="${echapper(src)}"${variantes} width="${carte.image.largeur ?? 640}" ` +
      `height="${carte.image.hauteur ?? 360}" alt="" decoding="async"${prioritaire ? ' fetchpriority="high"' : ""}>`;
  }
  const direct = carte.etat === "En direct";
  const fenetre =
    `<span class="reseau__fenetre"${carte.lecteur ? ` data-lecteur="${echapper(carte.lecteur)}"` : ""}>` +
    image +
    `<span class="reseau__etat${direct ? " en-direct" : ""}">${echapper(carte.etat)}</span></span>`;
  const titre = live ? live.accroche ?? live.titre : "Aucun live annoncé";
  return (
    `<a class="carte reseau reseau--youtube" href="${echapper(lien)}"${/^https?:/.test(lien) ? ' rel="noopener"' : ""} ` +
    `data-format="carre"${cache}>` +
    nomDuReseau(carte.titre) +
    fenetre +
    `<span class="reseau__live"><span class="reseau__titre" data-em="${taillePourLeNom(titre)}">${echapper(titre)}</span>` +
    (carte.ligne ? `<span class="reseau__quand">${echapper(carte.ligne)}</span>` : "") +
    `</span></a>`
  );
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

/**
 * Un flyer (live, soirée, pub) : il a un cadre, dont la couleur dépend du
 * côté où il est accroché.
 * @param {Carte | undefined} carte
 * @returns {boolean}
 */
export function estUnFlyer(carte) {
  return carte?.genre === "emission" || carte?.genre === "soiree" || carte?.genre === "pub";
}
