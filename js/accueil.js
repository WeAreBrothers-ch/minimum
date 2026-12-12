// @ts-check
/* Minimum : l’accueil, deux murs (Musique et Cinéma) dont chaque colonne défile seule. */

import { cartesReseaux } from "./carte-boutons.js";
import { cartesCinema, cartesMusique } from "./carte.js";
import { PROPORTIONS } from "./flyer-forme.js";
import { ecouterLesPhotos } from "./flyer-ton.js";
import { FLYER_DE_L_ACCUEIL } from "./config.js";
import { chargerProgramme } from "./donnees.js";
import { decaler, monterMur } from "./mur.js";

/** @typedef {import("./types.js").Carte} Carte */
/** @typedef {import("./mur.js").Colonne} Colonne */

/**
 * Remplit une moitié et renvoie de quoi la démonter.
 * @param {HTMLElement | null} moitie
 * @param {(ordinateur: boolean) => import("./mur.js").Colonne[]} colonnesDe
 * @param {string} racine
 * @returns {() => void}
 */
function remplir(moitie, colonnesDe, racine) {
  const colonnes = moitie?.querySelector(".moitie__colonnes");
  if (!(colonnes instanceof HTMLElement)) return () => {};
  return monterMur(colonnes, colonnesDe, racine);
}

/**
 * Une rubrique du site, comme case du mur.
 * @param {string} cle  Son nom court, pour son identifiant.
 * @param {string} titre
 * @param {string} lien
 * @returns {Carte}
 */
function rubrique(cle, titre, lien) {
  return { genre: "rubrique", id: `rubrique-${cle}`, titre, lien, image: null, ligne: "", etat: "", format: "carre" };
}

/**
 * Les quatre onglets de l’accueil (croquis du client, 26.11.2026), de gauche
 * à droite : Agenda, Musique, Cinéma, Infos.
 * Sur ordinateur, chacun en tête de sa colonne ; sur téléphone, Agenda puis
 * Musique dans le mur gauche, Cinéma puis Infos dans le droit, une affiche
 * entre les deux. Leur place est tirée au sort à chaque arrivée
 * (tirerOrdinateur, tirerTelephone) ; elle reste la même à chaque tour de
 * la colonne. Des bandes, toute la largeur de la colonne et trois fois
 * moins hautes, sans flèche (carrés le 04.12.2026, bandes depuis le
 * 11.12.2026 : « il faut que les boutons soient plus petits »), en noir et
 * blanc, leur nom écrit dessus (Eliott, 11.12.2026).
 */
function onglets() {
  return {
    agenda: rubrique("agenda", "Agenda", "agenda/"),
    musique: rubrique("musique", "Musique", "musique/"),
    cinema: rubrique("cinema", "Cinéma", "cinema/"),
    infos: rubrique("infos", "Infos", "infos/"),
  };
}

/* ---------- Le hasard du mur (revu le 26.11.2026 : « tout le temps aléatoire ») ----------
   À chaque arrivée sur l’accueil, les onglets changent de place, et les
   affiches d’ordre. Le hasard a des règles :
   - chaque onglet entre en entier dans l’écran à l’arrivée ;
   - deux onglets voisins ne commencent pas à la même hauteur : jamais de
     rangée, jamais de symétrie.
   Les mesures sont en largeurs de colonne ; une affiche de film fait 1,5,
   un onglet 1 : un carré (12.12.2026) ; un flyer, selon son image
   (flyer.js, PROPORTIONS). */

/** La hauteur d’un onglet : un carré, aussi haut que la colonne est large (12.12.2026). */
const ONGLET = PROPORTIONS.carre;
/** Sur téléphone, ce qu’on voit au moins du second onglet d’une colonne. */
const ENTAME = 0.3;
/** Écart minimal entre les hauts de deux onglets voisins. */
const ECART_HAUT = 0.45;
const ESSAIS = 400;

/**
 * Un nombre au hasard entre deux bornes.
 * @param {number} min
 * @param {number} max
 */
function entre(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Les mêmes éléments, dans un ordre tiré au sort (Fisher-Yates).
 * @template T
 * @param {T[]} liste
 * @returns {T[]}
 */
function melanger(liste) {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copie[i];
    const b = copie[j];
    if (a === undefined || b === undefined) continue;
    copie[i] = b;
    copie[j] = a;
  }
  return copie;
}

/**
 * Un onglet tiré : où il arrive (haut, en largeurs de colonne sous le
 * haut de l’écran).
 * @typedef {{ haut: number }} Tirage
 */

/**
 * Deux onglets voisins assez décalés ? Tous deux de la même hauteur, ils
 * ne finissent pas non plus à la même hauteur. `souplesse` va de 1 (écart entier) à 0
 * (aucun) : si l’écran est trop bas pour tout respecter, on relâche
 * l’écart, jamais la règle « tout dans l’écran ».
 * @param {Tirage} a
 * @param {Tirage} b
 * @param {number} souplesse
 */
function differents(a, b, souplesse) {
  return Math.abs(a.haut - b.haut) >= ECART_HAUT * souplesse;
}

/**
 * La souplesse de l’essai n : entière pendant la première moitié des
 * essais, puis de moins en moins.
 * @param {number} essai
 */
function souplesseDe(essai) {
  return essai < ESSAIS / 2 ? 1 : 1 - (essai - ESSAIS / 2) / (ESSAIS / 2);
}

/**
 * Un haut qui laisse l’onglet dans l’écran (`place` : ce qui reste sous le
 * haut de l’écran pour lui et ce qui le suit).
 * @param {number} place
 * @returns {Tirage}
 */
function tirerOnglet(place) {
  /* N’importe où dans l’écran, du haut jusqu’en bas (revu le 27.11.2026 :
     l’aléatoire ne se voyait pas assez, les onglets restaient en haut) ;
     jamais collé au haut : un liseré d’affiche au-dessus ferait défaut. */
  const plusBas = Math.max(0, place - ONGLET);
  return { haut: entre(Math.min(0.15, plusBas), plusBas) };
}

/**
 * Ordinateur : un onglet en tête de chacune des quatre colonnes.
 * @param {number} ecran  Hauteur de l’écran, en largeurs de colonne.
 * @returns {Tirage[]}
 */
function tirerOrdinateur(ecran) {
  /** @type {Tirage[]} */
  let tirage = [];
  for (let essai = 0; essai < ESSAIS; essai++) {
    const souplesse = souplesseDe(essai);
    tirage = [0, 1, 2, 3].map(() => tirerOnglet(ecran - 0.05));
    const ok = tirage.every((t, i) => i === 0 || differents(t, /** @type {Tirage} */ (tirage[i - 1]), souplesse));
    if (ok) return tirage;
  }
  return tirage;
}

/**
 * Téléphone : deux onglets par colonne, une ou deux affiches entre les
 * deux. Pour chaque colonne : le haut du premier onglet, l’ordre des deux
 * (inverse : le second de la paire passe en premier) et le nombre
 * d’affiches entre eux. Le premier onglet est toujours entier dans
 * l’écran ; le second commence au moins dans l’écran (revu le 27.11.2026 :
 * « plus aléatoire » sur téléphone aussi).
 * @param {number} ecran
 * @param {Array<[number, number]>} premieres  Par colonne : la hauteur des deux
 *   premières affiches, celles qui peuvent passer entre les onglets.
 * @returns {Array<{ haut: number, inverse: boolean, entre: number }>}
 */
function tirerTelephone(ecran, premieres) {
  /** @type {Array<{ haut: number, inverse: boolean, entre: number, ecart: number }>} */
  let tirage = [];
  for (let essai = 0; essai < ESSAIS; essai++) {
    const souplesse = souplesseDe(essai);
    tirage = premieres.map(([une, deux]) => {
      /* Deux affiches entre les onglets une fois sur trois, si l’écran le permet. */
      const nombre = Math.random() < 1 / 3 && ecran - 0.05 - (une + deux) - ENTAME - ONGLET > 0.3 ? 2 : 1;
      /* Le second onglet doit commencer dans l’écran (entamé d’ENTAME) ;
         s’il n’y a qu’une affiche entre les deux, il y tient en entier. */
      const reste = nombre === 1 ? ecran - 0.05 - une - ONGLET : ecran - 0.05 - (une + deux) - ENTAME;
      const { haut } = tirerOnglet(reste);
      return { haut, inverse: Math.random() < 0.5, entre: nombre, ecart: nombre === 1 ? une : une + deux };
    });
    /* Les quatre onglets, colonne par colonne. */
    const [gauche, droite] = tirage.map(({ haut, ecart }) => [{ haut }, { haut: haut + ONGLET + ecart }]);
    if (!gauche || !droite) break;
    if (gauche.every((g, i) => differents(g, /** @type {Tirage} */ (droite[i]), souplesse))) return tirage;
  }
  return tirage;
}

/**
 * Pose un carré (Facebook) dans une colonne, entre deux affiches, au
 * hasard : jamais collé à un autre carré, ni dans la colonne ni au raccord
 * du tour (la colonne défile sans fin : sa dernière case touche la
 * première). Eliott, 12.12.2026, sur son téléphone : « je veux pas que
 * cinéma et facebook ce soit collé ». `depuis` : la première place
 * permise, pour laisser en tête les cases que le tirage a déjà placées
 * dans l’écran. Trop peu d’affiches pour une place libre : on les reprend
 * une fois de plus dans le tour.
 * @param {Carte[]} colonne
 * @param {Carte} carre
 * @param {number} [depuis]
 * @returns {Carte[]}
 */
function poserEntreAffiches(colonne, carre, depuis = 1) {
  const estCarre = (/** @type {Carte | undefined} */ c) => !c || c.format === "carre";
  const affiches = colonne.filter((c) => !estCarre(c));
  if (affiches.length === 0) return [...colonne, carre];
  let liste = colonne;
  for (let tour = 0; tour < 3; tour++) {
    /** @type {number[]} */
    const places = [];
    for (let i = Math.max(1, depuis); i <= liste.length; i++) {
      if (!estCarre(liste[i - 1]) && !estCarre(liste[i % liste.length])) places.push(i);
    }
    const i = places[Math.floor(Math.random() * places.length)];
    if (i !== undefined) return [...liste.slice(0, i), carre, ...liste.slice(i)];
    liste = [...liste, ...affiches];
  }
  return [...liste, carre];
}

/**
 * Les flyers du mur Musique : d’abord celui du 18 (le client, 12.12.2026 :
 * « mets uniquement à gauche le flyer du 18 ») : la soirée du jour choisi
 * (config.js), sinon la prochaine soirée, sinon le prochain live. Puis les
 * autres soirées et lives à venir, dans l’ordre des dates, mêlés entre les
 * carrés (Eliott, le même jour : « un de chaque type, mêle-les dans la
 * hero »). Aucun : rien.
 * @param {Carte[]} musique  Les cases du mur Musique, dans l’ordre des dates.
 * @returns {Carte[]}
 */
function flyersDeLAccueil(musique) {
  const soirees = musique.filter((c) => c.genre === "soiree");
  const premier =
    (FLYER_DE_L_ACCUEIL ? soirees.find((c) => c.soiree?.date === FLYER_DE_L_ACCUEIL) : undefined) ??
    soirees[0] ??
    musique[0];
  return premier ? [premier, ...musique.filter((c) => c !== premier)] : [];
}

/**
 * Les carrés de couleur, chacun suivi d’un flyer, à tour de rôle (« entrecoupé
 * de carrés unis », le client, 12.12.2026). `depart` : le rang du premier
 * flyer, pour que la seconde colonne continue la première. Sans flyer, les
 * carrés seuls.
 * @param {Carte[]} carres
 * @param {Carte[]} flyers
 * @param {number} [depart]
 * @returns {Carte[]}
 */
function entrecouper(carres, flyers, depart = 0) {
  return carres.flatMap((carre, i) => {
    const flyer = flyers[(depart + i) % Math.max(1, flyers.length)];
    return flyer ? [carre, flyer] : [carre];
  });
}

/**
 * Un onglet, une ou deux affiches, puis l’autre onglet et le reste des affiches.
 * @param {Carte} premier
 * @param {Carte} second
 * @param {Carte[]} affiches
 * @param {number} [nombre]  Combien d’affiches entre les deux onglets.
 * @returns {Carte[]}
 */
function deuxOnglets(premier, second, affiches, nombre = 1) {
  return [premier, ...affiches.slice(0, nombre), second, ...affiches.slice(nombre)];
}

/**
 * Lance l’accueil. Renvoie de quoi le démonter avant de changer de page.
 * @returns {() => void}
 */
export function initAccueil() {
  const racine = document.body.dataset.racine ?? "";
  const musique = document.querySelector('[data-monde="musique"]');
  const cinema = document.querySelector('[data-monde="cinema"]');
  const moitieMusique = musique instanceof HTMLElement ? musique : null;
  const moitieCinema = cinema instanceof HTMLElement ? cinema : null;

  /** Le texte sur la photo d’un flyer : noir ou blanc, selon la photo. @type {Array<() => void>} */
  const demontages = [ecouterLesPhotos()];
  let actif = true;

  /** Le tirage de l’arrivée, un par format (ordinateur, téléphone) :
      les deux murs le partagent. */
  /** @type {Map<boolean, Colonne[]>} */
  const tirages = new Map();

  /**
   * Les quatre (ou deux) colonnes de l’accueil, tirées au sort une fois.
   * Le mur Musique (le client et Eliott, 12.12.2026) : le flyer du 18,
   * puis les autres flyers à venir, à tour de rôle entre les six carrés de
   * couleur (les quatre rubriques, Instagram et Facebook). Le mur Cinéma :
   * les films, Cinéma et Infos en tête de colonne, Facebook parmi eux. Plus de case YouTube (11.12.2026).
   * @param {Carte[]} musique
   * @param {Carte[]} cinema
   * @param {ReturnType<typeof cartesReseaux>} reseaux
   * @param {boolean} ordinateur
   * @returns {Colonne[]}
   */
  const colonnes = (musique, cinema, reseaux, ordinateur) => {
    const deja = tirages.get(ordinateur);
    if (deja) return deja;
    const o = onglets();
    const largeurMur = moitieMusique?.clientWidth || window.innerWidth / 2;
    const largeur = ordinateur ? largeurMur / 2 : largeurMur;
    const ecran = (moitieMusique?.clientHeight || window.innerHeight) / Math.max(1, largeur);
    /* Le mur Musique : le flyer du 18, puis les autres, entre les six
       carrés de couleur (12.12.2026). Le mur Cinéma ne change pas. */
    const flyers = flyersDeLAccueil(musique);
    const c = melanger(cinema);
    /** @type {Colonne[]} */
    let liste;
    if (ordinateur) {
      const tirage = tirerOrdinateur(ecran);
      const cases = [
        entrecouper([o.agenda, o.cinema, reseaux.instagram], flyers),
        entrecouper([o.musique, o.infos, reseaux.facebook], flyers, 3),
        poserEntreAffiches([o.cinema, ...c], reseaux.facebook),
        [o.infos, ...decaler(c)],
      ];
      liste = cases.map((cartes, i) => ({
        cartes,
        depart: -(tirage[i]?.haut ?? 0),
      }));
    } else {
      /** @param {Carte | undefined} carte */
      const hauteur = (carte) => (carte ? PROPORTIONS[carte.format] : 0);
      const tirage = tirerTelephone(ecran, [
        [hauteur(flyers[0]), hauteur(flyers[1] ?? flyers[0])],
        [hauteur(c[0]), hauteur(c[1])],
      ]);
      const { haut: hautGauche = 0, inverse: inverseGauche = false } = tirage[0] ?? {};
      const [a, b] = inverseGauche ? [o.musique, o.agenda] : [o.agenda, o.musique];
      const gauche = entrecouper([a, b, o.cinema, o.infos, reseaux.instagram, reseaux.facebook], flyers);
      const { haut = 0, inverse = false, entre: n = 1 } = tirage[1] ?? {};
      const [premier, second] = inverse ? [o.infos, o.cinema] : [o.cinema, o.infos];
      /* Facebook après le second onglet, entre deux affiches : la tête de
         la colonne reste celle que le tirage a placée dans l’écran. */
      const droite = poserEntreAffiches(deuxOnglets(premier, second, c, n), reseaux.facebook, n + 3);
      liste = [
        { cartes: gauche, depart: -hautGauche },
        { cartes: droite, depart: -haut },
      ];
    }
    tirages.set(ordinateur, liste);
    return liste;
  };

  /**
   * @param {Carte[]} musique
   * @param {Carte[]} cinema
   * @param {ReturnType<typeof cartesReseaux>} reseaux
   */
  const monter = (musique, cinema, reseaux) => {
    demontages.push(
      remplir(moitieMusique, (ordinateur) => colonnes(musique, cinema, reseaux, ordinateur).slice(0, ordinateur ? 2 : 1), racine)
    );
    demontages.push(
      remplir(moitieCinema, (ordinateur) => colonnes(musique, cinema, reseaux, ordinateur).slice(ordinateur ? 2 : 1), racine)
    );
  };

  chargerProgramme()
    .then((programme) => {
      if (actif) {
        monter(cartesMusique(programme), cartesCinema(programme), cartesReseaux());
      }
    })
    .catch((/** @type {unknown} */ erreur) => {
      /* Sans programme, les onglets et les réseaux restent : on peut
         toujours aller ailleurs. */
      console.warn("Minimum : programme indisponible.", erreur);
      if (actif) monter([], [], cartesReseaux());
    });

  return () => {
    actif = false;
    for (const demonter of demontages) demonter();
  };
}
