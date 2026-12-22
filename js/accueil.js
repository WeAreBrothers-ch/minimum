// @ts-check
/* Minimum : l’accueil, deux murs (Musique et Cinéma) dont chaque colonne défile seule. */

import { carteLocation, carteNoel, cartesReseaux } from "./carte-boutons.js";
import { cartesCinema, cartesMusique } from "./carte.js";
import { PROPORTIONS } from "./flyer-forme.js";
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
   - deux onglets de colonnes voisines ne sont jamais alignés : leurs hauts
     sont toujours à au moins ECART_HAUT l’un de l’autre, jamais de rangée,
     jamais de symétrie (Eliott, 12.12.2026, sur son téléphone, les quatre
     carrés deux à deux à la même hauteur : « je veux pas que ce soit tout
     le temps aligné ») ;
   - chaque onglet entre en entier dans l’écran à l’arrivée ; sur
     téléphone, le second de chaque colonne y commence au moins. Sur un
     écran trop bas pour tout, c’est cette règle qui cède : un onglet peut
     dépasser en bas, jamais s’aligner sur son voisin.
   Les mesures sont en largeurs de colonne ; une affiche de film fait 1,5,
   un onglet 1 : un carré (12.12.2026), un flyer 1,5 comme une affiche
   (13.12.2026 ; PROPORTIONS, flyer-forme.js). */

/** La hauteur d’un onglet : un carré, aussi haut que la colonne est large (12.12.2026). */
const ONGLET = PROPORTIONS.carre;
/** Sur téléphone, ce qu’on voit au moins du second onglet d’une colonne. */
const ENTAME = 0.3;
/** Écart minimal entre les hauts de deux onglets voisins. */
const ECART_HAUT = 0.45;
/** Jamais collé au haut de l’écran : un liseré d’affiche au-dessus. */
const HAUT_MIN = 0.15;
/** La plus petite plage de hauts où un onglet trouve toujours une place
    loin de son voisin, où qu’il soit. */
const PLAGE_MIN = 2 * ECART_HAUT + 0.05;
const ESSAIS = 400;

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
 * Un haut au hasard, de HAUT_MIN à `plusBas`, à au moins ECART_HAUT de
 * chacun des hauts à éviter (ceux des onglets voisins). Aucune place : null.
 * N’importe où dans la plage (revu le 27.11.2026 : l’aléatoire ne se
 * voyait pas assez, les onglets restaient en haut).
 * @param {number} plusBas
 * @param {number[]} eviter
 * @returns {number | null}
 */
function tirerHaut(plusBas, eviter) {
  /** @type {Array<[number, number]>} */
  let libres = [[HAUT_MIN, Math.max(HAUT_MIN, plusBas)]];
  for (const v of eviter) {
    libres = libres.flatMap(([a, b]) => /** @type {Array<[number, number]>} */ ([
      [a, Math.min(b, v - ECART_HAUT)],
      [Math.max(a, v + ECART_HAUT), b],
    ])).filter(([a, b]) => b >= a);
  }
  const total = libres.reduce((somme, [a, b]) => somme + b - a, 0);
  let reste = Math.random() * total;
  for (const [a, b] of libres) {
    if (reste <= b - a) return a + reste;
    reste -= b - a;
  }
  return null;
}

/**
 * Ordinateur : un onglet en tête de chacune des quatre colonnes, chacun
 * entier dans l’écran, loin de celui de la colonne d’à côté.
 * @param {number} ecran  Hauteur de l’écran, en largeurs de colonne.
 * @returns {number[]}  Le haut de l’onglet de chaque colonne.
 */
function tirerOrdinateur(ecran) {
  const ideal = ecran - 0.05 - ONGLET;
  for (const plusBas of [ideal, Math.max(ideal, HAUT_MIN + PLAGE_MIN)]) {
    for (let essai = 0; essai < ESSAIS; essai++) {
      /** @type {number[]} */
      const hauts = [];
      for (let i = 0; i < 4; i++) {
        const avant = hauts[i - 1];
        const haut = tirerHaut(plusBas, avant === undefined ? [] : [avant]);
        if (haut === null) break;
        hauts.push(haut);
      }
      if (hauts.length === 4) return hauts;
    }
  }
  return [0, 1, 2, 3].map((i) => HAUT_MIN + (i % 2) * ECART_HAUT);
}

/**
 * Téléphone : deux onglets par colonne, une ou deux cases entre les
 * deux. Pour chaque colonne : le haut du premier onglet, l’ordre des deux
 * (inverse : le second de la paire passe en premier) et le nombre de
 * cases entre eux. Aucun des quatre onglets n’est aligné sur un onglet de
 * l’autre colonne. Le premier onglet est entier dans l’écran ; le second
 * y commence au moins (revu le 27.11.2026 : « plus aléatoire » sur
 * téléphone aussi), sauf sur un écran trop bas pour tout.
 * @param {number} ecran
 * @param {number[][]} entreDeux  Par colonne : la hauteur des cases qui
 *   peuvent passer entre ses deux onglets (le mur Musique : un flyer ;
 *   le mur Cinéma : une ou deux affiches).
 * @returns {Array<{ haut: number, inverse: boolean, entre: number }>}
 */
function tirerTelephone(ecran, entreDeux) {
  for (const souple of [false, true]) {
    for (let essai = 0; essai < ESSAIS; essai++) {
      /** @type {Array<{ haut: number, inverse: boolean, entre: number }>} */
      const tirage = [];
      /** Les hauts des onglets déjà posés. @type {number[]} */
      const poses = [];
      for (const hauteurs of entreDeux) {
        const [une = 0, deux] = hauteurs;
        /* Deux affiches entre les onglets une fois sur trois, si l’écran le permet. */
        const nombre =
          deux !== undefined && Math.random() < 1 / 3 && ecran - 0.05 - (une + deux) - ENTAME - ONGLET > 0.3 ? 2 : 1;
        const ecart = nombre === 1 ? une : une + (deux ?? 0);
        const ideal = Math.min(ecran - 0.05 - ONGLET, ecran - ENTAME - ONGLET - ecart);
        const plusBas = souple ? Math.max(ideal, HAUT_MIN + PLAGE_MIN) : ideal;
        /* Ni le premier ni le second onglet de la colonne à la hauteur
           d’un onglet déjà posé. */
        const eviter = poses.flatMap((p) => [p, p - ONGLET - ecart]);
        const haut = tirerHaut(plusBas, eviter);
        if (haut === null) break;
        poses.push(haut, haut + ONGLET + ecart);
        tirage.push({ haut, inverse: Math.random() < 0.5, entre: nombre });
      }
      if (tirage.length === entreDeux.length) return tirage;
    }
  }
  return entreDeux.map((_, i) => ({ haut: HAUT_MIN + i * ECART_HAUT, inverse: false, entre: 1 }));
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
  const soirees = musique.filter((c) => c.genre === "soiree" || c.genre === "evenement");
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

  /** @type {Array<() => void>} */
  const demontages = [];
  let actif = true;

  /** Le tirage de l’arrivée, un par format (ordinateur, téléphone) :
      les deux murs le partagent. */
  /** @type {Map<boolean, Colonne[]>} */
  const tirages = new Map();

  /**
   * Les quatre (ou deux) colonnes de l’accueil, tirées au sort une fois.
   * Le mur Musique (le client et Eliott, 12.12.2026) : le flyer du 18,
   * puis les autres flyers à venir, à tour de rôle entre les carrés de
   * couleur (les quatre rubriques, Instagram, YouTube et Facebook ; sur
   * ordinateur, pas Facebook dans la deuxième colonne, Eliott, 13.12.2026 :
   * il est déjà dans la troisième ; YouTube dans la première, le client,
   * 13.12.2026 : « un carré rouge youtube à gauche »). Le mur Cinéma :
   * les films, Cinéma et Infos en tête de colonne, Facebook parmi eux.
   * La case Budgette, la location de la salle, dans les deux murs (le
   * client, 13.12.2026 : « une case Budgette à gauche et à droite ») :
   * sur ordinateur, dans la deuxième et la quatrième colonne, qui avaient
   * le moins de carrés. L’affiche de Noël pour les étudiant·e·s (le
   * client, 14.12.2026) : la première affiche du mur Cinéma, juste sous
   * l’onglet Cinéma (sur téléphone, sous le premier onglet de la colonne).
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
    /* Le mur Musique : le flyer du 18, puis les autres, entre les carrés
       de couleur (12.12.2026). Le mur Cinéma ne change pas. */
    const flyers = flyersDeLAccueil(musique);
    const c = melanger(cinema);
    const budgette = carteLocation();
    const noel = carteNoel();
    /** @type {Colonne[]} */
    let liste;
    if (ordinateur) {
      const tirage = tirerOrdinateur(ecran);
      const cases = [
        /* YouTube à gauche, dans le mur Musique (le client, 13.12.2026). */
        entrecouper([o.agenda, o.cinema, reseaux.instagram, reseaux.youtube], flyers),
        /* Pas de Facebook ici (Eliott, 13.12.2026) : la colonne voisine,
           la première du mur Cinéma, a déjà le sien. */
        entrecouper([o.musique, o.infos, budgette], flyers, 3),
        poserEntreAffiches([o.cinema, noel, ...c], reseaux.facebook, 2),
        poserEntreAffiches([o.infos, ...decaler(c)], budgette),
      ];
      liste = cases.map((cartes, i) => ({
        cartes,
        depart: -(tirage[i] ?? 0),
      }));
    } else {
      /** @param {Carte | undefined} carte */
      const hauteur = (carte) => (carte ? PROPORTIONS[carte.format] : 0);
      /* Entre les deux onglets : un flyer dans le mur Musique, une ou
         deux affiches dans le mur Cinéma. */
      const affiches = [noel, ...c];
      const tirage = tirerTelephone(ecran, [[hauteur(flyers[0])], [hauteur(affiches[0]), hauteur(affiches[1])]]);
      const { haut: hautGauche = 0, inverse: inverseGauche = false } = tirage[0] ?? {};
      const [a, b] = inverseGauche ? [o.musique, o.agenda] : [o.agenda, o.musique];
      const gauche = entrecouper([a, b, o.cinema, o.infos, reseaux.instagram, budgette, reseaux.youtube, reseaux.facebook], flyers);
      const { haut = 0, inverse = false, entre: n = 1 } = tirage[1] ?? {};
      const [premier, second] = inverse ? [o.infos, o.cinema] : [o.cinema, o.infos];
      /* Facebook après le second onglet, entre deux affiches : la tête de
         la colonne reste celle que le tirage a placée dans l’écran. */
      const droite = poserEntreAffiches(
        poserEntreAffiches(deuxOnglets(premier, second, affiches, n), reseaux.facebook, n + 3),
        budgette,
        n + 3
      );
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
