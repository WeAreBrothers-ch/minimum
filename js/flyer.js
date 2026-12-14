// @ts-check
/* Minimum : la machine à flyers (croquis du client, 26.11.2026 ; texte
   revu le 04.12.2026 avec celui de South Garden ; mise en page revue les
   13 et 14.12.2026). Le site compose le flyer tout seul.

   - La photo, entière, à sa forme, en haut : jamais rognée (le client,
     13.12.2026 : « il ne faut pas croper les photos »). Le nom est écrit
     en blanc sur le bas de la photo, de toute sa largeur (le client,
     14.12.2026 : « SOUTH GARDEN doit prendre toute la largeur : la
     première ligne en blanc mord toujours dans l’image du haut »).
     Dessous, la bande de couleur, avec le reste du texte en noir : qui et
     d’où, « @MINIMUM » en haut ; le jour, les heures et le prix en bas.
     Le flyer est en 2:3 comme une affiche de cinéma, toujours (le client,
     13.12.2026 : « que les flyers aient la même taille que les images de
     cinéma ») : la bande complète le format. Sans photo, la bande fait
     tout le flyer, le nom en noir en haut.
   - Une seule couleur, le vert acide (le client, 13.12.2026 : « un vert
     plus acide, moins garden center »). Le rose fluo en alternance, ajouté
     le même jour, est retiré le soir même (Eliott : « pour l’instant laisse
     une couleur pour les flyers »).
   - Tout le texte est à la même taille, en capitales (le client,
     12.12.2026 : « il faut que les caractères soient tous de la même
     taille sur les flyers et tous en majuscules ») : la plus grande où le
     nom tient sur une ligne (14.12.2026 : « il faut que tu fasses les
     caractères plus grands » ; flyer-forme.js).

     SOUTH GARDEN                en blanc sur la photo : le nom (ou l’accroche)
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

/** Où tout se passe : la ligne « @MINIMUM » de chaque flyer. */
const LIEU = "@Minimum";

/**
 * @typedef {Object} ReglagesFlyer
 * @property {string} lien        Adresse du flyer, déjà relative à la page.
 * @property {string} [attributs] Attributs en plus (aria-hidden pour les copies du mur).
 * @property {boolean} [prioritaire]  Image à charger en priorité.
 * @property {string} [tailles]   Attribut sizes de l’image.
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
 * Le nom du flyer : une ligne si possible, la taille de tout le texte en
 * dépend (flyer-forme.js).
 * @param {string} nom
 * @param {string} [classe]
 * @returns {string}
 */
function nomHTML(nom, classe = "") {
  return `<span class="flyer__nom${classe}" aria-hidden="true"><span>${echapper(nom)}</span></span>`;
}

/**
 * La photo du flyer, entière, et le nom en blanc sur son bas. Ses mesures
 * (width, height) donnent sa forme avant qu’elle n’arrive : la mise en
 * page ne saute pas.
 * @param {Image} photo
 * @param {string} nom
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
function photoHTML(photo, nom, racine, reglages) {
  const { src, srcset, sizes } = sourcesImage(photo, racine, [320, 480, 720, 1080], reglages.tailles ?? "(min-width: 56rem) 25vw, 50vw");
  const variantes = srcset ? ` srcset="${echapper(srcset)}" sizes="${echapper(sizes)}"` : "";
  return (
    `<span class="flyer__photo">` +
    `<img class="flyer__image" src="${echapper(src)}"${variantes} width="${photo.largeur ?? 480}" height="${photo.hauteur ?? 720}"` +
    ` alt="" decoding="async"` +
    `${reglages.prioritaire ? ' fetchpriority="high"' : ""}>` +
    nomHTML(nom, " flyer__nom--photo") +
    `</span>`
  );
}

/**
 * Les lignes du flyer, dans l’ordre : le nom ; puis, sur la bande, qui et
 * d’où, « @Minimum » (haut), le jour et la date, la formule, les heures,
 * le prix (quand).
 * @param {Contenu} contenu
 * @returns {{ haut: Array<string | null>, quand: Array<string | null>, bande: string[] }}
 */
function lignesDu(contenu) {
  const haut = [...contenu.presentation, LIEU];
  const quand = [...jourEtDateFlyer(contenu.date), contenu.formule, heuresFlyer(contenu.heure, contenu.fin), contenu.entree];
  const bande = [...haut, ...quand].filter((l) => l !== null && l !== "").map(String);
  return { haut, quand, bande };
}

/**
 * Les attributs qui disent à css/flyer.css la taille du texte (en pour
 * cent de la largeur du flyer, un chiffre par attribut : 9,8 → « 9 » et
 * « 8 ») et la part de la largeur que garde la photo (en pour cent, quand
 * elle a rapetissé). Des attributs et non un style : la politique de
 * sécurité du site (.htaccess) refuse les attributs style.
 * @param {{ taille: number, largeur: number }} forme
 * @returns {string}
 */
function mesuresHTML(forme) {
  const dixiemes = Math.round(forme.taille * 10);
  let attributs = ` data-taille-u="${Math.floor(dixiemes / 10)}" data-taille-d="${dixiemes % 10}"`;
  if (forme.largeur < 1) {
    const pourCent = Math.max(20, Math.floor(forme.largeur * 100));
    attributs += ` data-photo-d="${Math.floor(pourCent / 10)}" data-photo-u="${pourCent % 10}"`;
  }
  return attributs;
}

/**
 * Un flyer, en lien : la photo entière en haut, le nom en blanc sur son
 * bas, la bande de couleur dessous avec le reste du texte ; en 2:3, comme
 * une affiche de film (flyer-forme.js).
 * @param {Contenu} contenu
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
function composer(contenu, racine, reglages) {
  const { image } = contenu;
  const { haut, quand, bande } = lignesDu(contenu);
  const forme = ceQueFaitLaMachine(image, contenu.nom, bande);
  const classes = ["flyer"];
  if (!image) classes.push("flyer--sans-image");
  if (image && contenu.noirEtBlanc) classes.push("flyer--noir-et-blanc");
  /* Sur la bande, qui et où en haut (et le nom, sans photo), le jour, les
     heures et le prix en bas. */
  const dessus = (image ? "" : nomHTML(contenu.nom)) + bloc(haut);
  const texte = `<span class="flyer__bande" aria-hidden="true"><span class="flyer__groupe">${dessus}</span><span class="flyer__groupe">${bloc(quand)}</span></span>`;
  return (
    `<a class="${classes.join(" ")}" href="${echapper(reglages.lien)}" data-format="${forme.format}"${mesuresHTML(forme)}` +
    ` aria-label="${echapper(contenu.description)}"${reglages.attributs ?? ""}>` +
    (image ? photoHTML(image, contenu.nom, racine, reglages) : "") +
    texte +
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
 * La forme d’un flyer : 2:3, la taille de son texte (en pour cent de sa
 * largeur), et la part de la largeur que garde sa photo (1 : toute ;
 * moins : elle a rapetissé pour laisser sa place au texte).
 * @typedef {{ format: FormatCase, taille: number, largeur: number, nomSurUneLigne: boolean }} Forme
 */

/**
 * @param {Contenu} contenu
 * @returns {Forme}
 */
function formeDu(contenu) {
  return ceQueFaitLaMachine(contenu.image, contenu.nom, lignesDu(contenu).bande);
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

