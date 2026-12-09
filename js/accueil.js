// @ts-check
/* Minimum : l’accueil, deux murs (Musique et Cinéma) dont chaque colonne défile seule. */

import { cartesCinema, cartesMusique, cartesReseaux } from "./carte.js";
import { PROPORTIONS } from "./colonne.js";
import { chargerProgramme } from "./donnees.js";
import { isoLocal } from "./format.js";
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
 * @param {NonNullable<Carte["teinte"]>} teinte
 * @param {string} titre
 * @param {string} lien
 * @returns {Carte}
 */
function rubrique(teinte, titre, lien) {
  return { genre: "rubrique", id: `rubrique-${teinte}`, titre, lien, image: null, ligne: "", etat: "", format: "carre", teinte };
}

/**
 * Les quatre onglets de l’accueil (croquis du client, 26.11.2026), de gauche
 * à droite : Agenda (jaune), Musique (rose), Cinéma (rouge), Infos (grenat).
 * Sur ordinateur, chacun en tête de sa colonne ; sur téléphone, Agenda puis
 * Musique dans le mur gauche, Cinéma puis Infos dans le droit, une affiche
 * entre les deux. Leur place est tirée au sort à chaque arrivée
 * (tirerOrdinateur, tirerTelephone) ; elle reste la même à chaque tour de
 * la colonne. Des carrés de couleur, tout à fait carrés, sans rien dessus
 * ni flèche (revu le 04.12.2026) : leur nom n’est lu que par les lecteurs
 * d’écran.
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
   un onglet 1 : un carré (revu le 04.12.2026) ; un flyer, selon son image
   (colonne.js, PROPORTIONS). */

/** Un onglet est un carré : aussi haut que la colonne est large. */
const CARRE = PROPORTIONS.carre;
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
 * Deux onglets voisins assez décalés ? Tous deux carrés, ils ne finissent
 * pas non plus à la même hauteur. `souplesse` va de 1 (écart entier) à 0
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
  const plusBas = Math.max(0, place - CARRE);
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
      const nombre = Math.random() < 1 / 3 && ecran - 0.05 - (une + deux) - ENTAME - CARRE > 0.3 ? 2 : 1;
      /* Le second onglet doit commencer dans l’écran (entamé d’ENTAME) ;
         s’il n’y a qu’une affiche entre les deux, il y tient en entier. */
      const reste = nombre === 1 ? ecran - 0.05 - une - CARRE : ecran - 0.05 - (une + deux) - ENTAME;
      const { haut } = tirerOnglet(reste);
      return { haut, inverse: Math.random() < 0.5, entre: nombre, ecart: nombre === 1 ? une : une + deux };
    });
    /* Les quatre onglets, colonne par colonne. */
    const [gauche, droite] = tirage.map(({ haut, ecart }) => [{ haut }, { haut: haut + CARRE + ecart }]);
    if (!gauche || !droite) break;
    if (gauche.every((g, i) => differents(g, /** @type {Tirage} */ (droite[i]), souplesse))) return tirage;
  }
  return tirage;
}

/**
 * Glisse des cases (les réseaux) parmi les affiches, à peu près également
 * espacées, un peu au hasard ; jamais en tête ni en queue, où elles
 * toucheraient l’onglet qui ouvre chaque tour de la colonne.
 * @param {Carte[]} affiches
 * @param {Carte[]} cases
 * @returns {Carte[]}
 */
function glisser(affiches, cases) {
  if (affiches.length < 2) return [...affiches, ...cases];
  const pas = affiches.length / (cases.length + 1);
  /** @type {number[]} */
  const places = [];
  cases.forEach((_, i) => {
    const voulue = Math.round(pas * (i + 1) + entre(-pas, pas) / 3);
    const apres = (places[i - 1] ?? 0) + 1;
    places.push(Math.min(affiches.length - 1, Math.max(apres, voulue)));
  });
  /** @type {Carte[]} */
  const liste = [];
  affiches.forEach((affiche, i) => {
    cases.forEach((c, j) => {
      if (places[j] === i) liste.push(c);
    });
    liste.push(affiche);
  });
  return liste;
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
   * Les réseaux (demande du client, 09.12.2026) : YouTube et Instagram sur
   * le mur Musique, Facebook sur le mur Cinéma ; chacun dans une seule
   * colonne, il n’y a qu’une fenêtre YouTube.
   * Les cadres des flyers : rose dans la colonne de gauche d’un mur, jaune
   * dans celle de droite ; sur téléphone, l’un puis l’autre.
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
    const m = melanger(musique);
    const c = melanger(cinema);
    /** @type {Colonne[]} */
    let liste;
    if (ordinateur) {
      const tirage = tirerOrdinateur(ecran);
      const cases = [
        [o.agenda, ...glisser(m, [reseaux.youtube])],
        [o.musique, ...glisser(decaler(m), [reseaux.instagram])],
        [o.cinema, ...glisser(c, [reseaux.facebook])],
        [o.infos, ...decaler(c)],
      ];
      liste = cases.map((cartes, i) => ({
        cartes,
        depart: -(tirage[i]?.haut ?? 0),
        cadre: i % 2 === 0 ? "gauche" : "droite",
      }));
    } else {
      const gauche = glisser(m, [reseaux.youtube, reseaux.instagram]);
      const droite = glisser(c, [reseaux.facebook]);
      /** @param {Carte | undefined} carte */
      const hauteur = (carte) => (carte ? PROPORTIONS[carte.format] : 0);
      const tirage = tirerTelephone(ecran, [
        [hauteur(gauche[0]), hauteur(gauche[1])],
        [hauteur(droite[0]), hauteur(droite[1])],
      ]);
      const paires = [
        { premier: o.agenda, second: o.musique, affiches: gauche },
        { premier: o.cinema, second: o.infos, affiches: droite },
      ];
      liste = paires.map(({ premier, second, affiches }, i) => {
        const { haut = 0, inverse = false, entre: n = 1 } = tirage[i] ?? {};
        const [a, b] = inverse ? [second, premier] : [premier, second];
        return { cartes: deuxOnglets(a, b, affiches, n), depart: -haut, cadre: "alterne" };
      });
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
        monter(cartesMusique(programme), cartesCinema(programme), cartesReseaux(programme.emissions, programme.aujourdhui));
      }
    })
    .catch((/** @type {unknown} */ erreur) => {
      /* Sans programme, les onglets et les réseaux restent : on peut
         toujours aller ailleurs. */
      console.warn("Minimum : programme indisponible.", erreur);
      if (actif) monter([], [], cartesReseaux([], isoLocal()));
    });

  return () => {
    actif = false;
    for (const demonter of demontages) demonter();
  };
}
