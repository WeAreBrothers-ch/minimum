// @ts-check
/* Minimum : la machine à flyers (croquis du client, 26.11.2026 ; texte
   revu le 04.12.2026 avec celui de South Garden ; mise en page revue le
   13.12.2026). Le site compose le flyer tout seul.

   - La photo, entière, à sa forme, en haut : jamais rognée (le client,
     13.12.2026 : « il ne faut pas croper les photos »). Dessous, la bande
     de couleur, avec tout le texte en noir : le nom en haut, le jour, les
     heures et le prix en bas. La première ligne mord sur le bas de la
     photo (« c’est important que le texte morde un peu sur l’image […]
     pour que ça soit un tout : pas juste deux bandes », cf. les titres du
     Temps). Le flyer est carré ou en 2:3 comme une affiche de cinéma,
     selon la photo et son texte (flyer-forme.js) : la bande complète le
     format. Sans photo, la bande fait tout le flyer.
   - Deux couleurs, à tour de rôle dans l’ordre des dates : un vert acide
     et un rose fluo (le client, 13.12.2026 : « un vert plus acide, moins
     garden center, et une couleur de réserve (rose fluo) : pour pas que
     les flyers soient tous de la même couleur » ; la pochette de Songs
     About Fucking de Big Black en modèle). couleursDesFlyers.
   - Tout le texte est à la même taille, en capitales (le client,
     12.12.2026 : « il faut que les caractères soient tous de la même
     taille sur les flyers et tous en majuscules »).

     #SOUTHGARDENLOVESYOU        le nom (ou l’accroche)
     DJ COLLECTIVE / NEUCHÂTEL   qui c’est, d’où
     @MINIMUM                    où
     VENDREDI                    quand, et quoi
     18 DÉCEMBRE 2026
     SET+STREAM / 18H00–21H00
     ENTRÉE LIBRE                le prix

   Ni « LIVE YOUTUBE » ni « EN DIRECT » (10.12.2026). Un portrait passe en
   noir et blanc ; l’affiche d’une soirée garde ses couleurs. */

import { echapper } from "./format.js";
import { ceQueFaitLaMachine } from "./flyer-forme.js";
import { dateLongueFlyer, heuresFlyer, heuresLues, jourEtDateFlyer } from "./flyer-heures.js";
import { sourcesImage } from "./images.js";

/** @typedef {import("./types.js").Emission} Emission */
/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").Soiree} Soiree */
/** @typedef {import("./types.js").FormatCase} FormatCase */
/** La couleur de la bande : le vert acide, ou le rose fluo de réserve. @typedef {"vert" | "rose"} CouleurFlyer */

/** Où tout se passe : la ligne « @MINIMUM » de chaque flyer. */
const LIEU = "@Minimum";

/**
 * @typedef {Object} ReglagesFlyer
 * @property {string} lien        Adresse du flyer, déjà relative à la page.
 * @property {string} [attributs] Attributs en plus (aria-hidden pour les copies du mur).
 * @property {boolean} [prioritaire]  Image à charger en priorité.
 * @property {string} [tailles]   Attribut sizes de l’image.
 * @property {CouleurFlyer} [couleur]  La couleur de la bande (vert par défaut).
 */

/**
 * Ce qu’un flyer montre.
 * @typedef {Object} Contenu
 * @property {Image | null} image
 * @property {boolean} noirEtBlanc   Le portrait d’un live : en noir et blanc.
 * @property {string} nom            En grand.
 * @property {string[]} presentation Sous le nom : qui, d’où.
 * @property {string} date           AAAA-MM-JJ
 * @property {string | null} formule
 * @property {string} heure          HH:MM
 * @property {string | null} fin     HH:MM
 * @property {string | null} entree
 * @property {string} description    Pour les lecteurs d’écran.
 */

/**
 * Un bloc de lignes, chacune dans son span ; les lignes vides sautent.
 * @param {Array<string | null>} lignes
 * @returns {string}
 */
function bloc(lignes) {
  const pleines = lignes.filter((l) => l !== null && l !== "");
  if (pleines.length === 0) return "";
  return `<span class="flyer__lignes">${pleines.map((l) => `<span>${echapper(String(l))}</span>`).join("")}</span>`;
}

/**
 * La photo du flyer, entière. Ses mesures (width, height) donnent sa forme
 * avant qu’elle n’arrive : la mise en page ne saute pas.
 * @param {Image} photo
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
function photoHTML(photo, racine, reglages) {
  const { src, srcset, sizes } = sourcesImage(photo, racine, [320, 480, 720, 1080], reglages.tailles ?? "(min-width: 56rem) 25vw, 50vw");
  const variantes = srcset ? ` srcset="${echapper(srcset)}" sizes="${echapper(sizes)}"` : "";
  return (
    `<span class="flyer__photo">` +
    `<img class="flyer__image" src="${echapper(src)}"${variantes} width="${photo.largeur ?? 480}" height="${photo.hauteur ?? 720}"` +
    ` alt="" decoding="async"` +
    `${reglages.prioritaire ? ' fetchpriority="high"' : ""}>` +
    `</span>`
  );
}

/**
 * Toutes les lignes du flyer, dans l’ordre : le nom, qui et d’où,
 * « @Minimum », le jour et la date, la formule, les heures, le prix.
 * @param {Contenu} contenu
 * @returns {{ haut: Array<string | null>, quand: Array<string | null>, toutes: string[] }}
 */
function lignesDu(contenu) {
  const haut = [...contenu.presentation, LIEU];
  const quand = [...jourEtDateFlyer(contenu.date), contenu.formule, heuresFlyer(contenu.heure, contenu.fin)];
  const toutes = [contenu.nom, ...haut, ...quand, contenu.entree].filter((l) => l !== null && l !== "").map(String);
  return { haut, quand, toutes };
}

/**
 * Un flyer, en lien : la photo entière en haut, la bande de couleur dessous
 * avec tout le texte, sa première ligne à cheval sur le bas de la photo ;
 * carré ou en 2:3 selon la photo et le texte (flyer-forme.js).
 * @param {Contenu} contenu
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
function composer(contenu, racine, reglages) {
  const { image } = contenu;
  const { haut, quand, toutes } = lignesDu(contenu);
  const { format, em } = ceQueFaitLaMachine(image, toutes);
  const classes = ["flyer"];
  if (!image) classes.push("flyer--sans-image");
  if (format === "carre") classes.push("flyer--carre");
  if (reglages.couleur === "rose") classes.push("flyer--rose");
  if (image && contenu.noirEtBlanc) classes.push("flyer--noir-et-blanc");
  const nom = `<span class="flyer__nom"><span>${echapper(contenu.nom)}</span></span>` + bloc(haut);
  const infos = bloc(quand) + bloc([contenu.entree]);
  /* Sur la bande, le nom en haut, le jour, les heures et le prix en bas. */
  const bande = `<span class="flyer__bande" aria-hidden="true"><span class="flyer__groupe">${nom}</span><span class="flyer__groupe">${infos}</span></span>`;
  /* Une seule taille pour tout le texte du flyer (le client, 12.12.2026 :
     « il faut que les caractères soient tous de la même taille sur les
     flyers et tous en majuscules ») : celle où le plus long mot, du nom
     comme des autres lignes, tient dans la largeur, et où, dans un flyer
     carré, tout le texte tient sous la photo (flyer-forme.js). */
  return (
    `<a class="${classes.join(" ")}" href="${echapper(reglages.lien)}" data-format="${format}"` +
    ` data-em="${em}"` +
    ` aria-label="${echapper(contenu.description)}"${reglages.attributs ?? ""}>` +
    (image ? photoHTML(image, racine, reglages) : "") +
    bande +
    `</a>`
  );
}

/**
 * Ce que montre le flyer d’un live.
 * @param {Emission} live
 * @returns {Contenu}
 */
function contenuLive(live) {
  const formule = live.formule ?? null;
  const fin = live.fin ?? null;
  const entree = live.entree ?? null;
  const presentation = live.presentation ?? [];
  const description = [
    `${formule ?? "Live YouTube"} : ${live.titre}`,
    ...presentation,
    dateLongueFlyer(live.date),
    heuresLues(live.heure, fin),
    entree,
  ]
    .filter(Boolean)
    .join(", ");
  return {
    image: live.visuel,
    noirEtBlanc: !live.couleur,
    nom: live.accroche ?? live.titre,
    presentation,
    date: live.date,
    formule,
    heure: live.heure,
    fin,
    entree,
    description,
  };
}

/**
 * Ce que montre le flyer d’une soirée du club : son affiche en couleur, et
 * le même texte qu’un live (l’accroche à la place du nom, qui et d’où, le
 * prix), quand la fiche le donne.
 * @param {Soiree} soiree
 * @returns {Contenu}
 */
function contenuSoiree(soiree) {
  const presentation = soiree.presentation ?? [];
  const entree = soiree.entree ?? null;
  const description = [soiree.titre, ...presentation, dateLongueFlyer(soiree.date), heuresLues(soiree.heure, soiree.fin), entree]
    .filter(Boolean)
    .join(", ");
  return {
    image: soiree.affiche,
    noirEtBlanc: false,
    nom: soiree.accroche ?? soiree.titre,
    presentation,
    date: soiree.date,
    formule: null,
    heure: soiree.heure,
    fin: soiree.fin,
    entree,
    description,
  };
}

/**
 * Le flyer d’un live, en lien.
 * @param {Emission} live
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
export function flyerHTML(live, racine, reglages) {
  return composer(contenuLive(live), racine, reglages);
}

/**
 * Le flyer d’une soirée du club (South Garden, au club le 18.12.2026).
 * @param {Soiree} soiree
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
export function flyerSoireeHTML(soiree, racine, reglages) {
  return composer(contenuSoiree(soiree), racine, reglages);
}

/**
 * La forme d’un flyer : carré ou 2:3, et la part de la largeur que garde
 * sa photo (1 : toute ; moins : elle a rapetissé pour laisser sa place au
 * texte).
 * @typedef {{ format: FormatCase, largeur: number }} Forme
 */

/**
 * @param {Contenu} contenu
 * @returns {Forme}
 */
function formeDu(contenu) {
  return ceQueFaitLaMachine(contenu.image, lignesDu(contenu).toutes);
}

/**
 * La forme du flyer d’un live : sa case dans le mur (format), et ce que la
 * page de la machine en dit.
 * @param {Emission} live
 * @returns {Forme}
 */
export function formeDuFlyerLive(live) {
  return formeDu(contenuLive(live));
}

/**
 * La forme du flyer d’une soirée.
 * @param {Soiree} soiree
 * @returns {Forme}
 */
export function formeDuFlyerSoiree(soiree) {
  return formeDu(contenuSoiree(soiree));
}

/**
 * La couleur de chaque flyer à venir : vert, rose, vert… dans l’ordre des
 * dates, soirées et lives mêlés (le client, 13.12.2026 : « pour pas que
 * les flyers soient tous de la même couleur »). Le même flyer a la même
 * couleur sur l’accueil et sur la page Musique.
 * @param {Array<{ id: string, date: string, heure: string }>} rendezVous  Les soirées et les lives à venir.
 * @returns {Map<string, CouleurFlyer>}
 */
export function couleursDesFlyers(rendezVous) {
  const tries = [...rendezVous].sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure) || a.id.localeCompare(b.id));
  return new Map(tries.map((r, i) => [r.id, i % 2 === 0 ? "vert" : "rose"]));
}
