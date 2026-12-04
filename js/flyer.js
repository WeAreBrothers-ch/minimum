// @ts-check
/* Minimum : la machine à flyers (croquis du client, 26.11.2026 ; texte du
   flyer revu le 04.12.2026 avec celui de South Garden).

   Chaque live de la radio a son flyer, composé par le site à partir de
   l’image de l’artiste : l’image en plein, puis, en bas sur une bande
   noire, le texte dans l’ordre du client :

     #SOUTHGARDENLOVESYOU        le nom (ou l’accroche), en grand
     DJ COLLECTIVE               qui c’est, d’où
     NEUCHÂTEL
     @MINIMUM                    où
     VENDREDI 18 DÉCEMBRE 2026   quand, et quoi (en rose)
     SET+STREAM
     18H00–21H00
     ENTRÉE LIBRE                le prix

   Il suffit de saisir ces lignes, le jour, les heures et l’image : rien à
   dessiner à la main. Le nom prend toute la largeur qu’il peut, jusqu’à
   une taille maximale, sans se couper au milieu d’un mot (taillePourLeNom). En haut,
   « LIVE YOUTUBE » pour un live sans formule, « EN DIRECT » pendant le
   live. Le portrait d’un live est en noir et blanc ; une image de
   l’artiste garde ses couleurs. Sans image, le flyer est typographique,
   sur le rose de la musique.

   Les soirées du club ont le même format : leur affiche en couleur, sans
   étiquette. Toute la musique se lit d’un coup d’œil, soirées et lives
   ensemble. Le même flyer sert sur le mur de l’accueil et sur la page
   Musique. */

import { echapper, jourLong } from "./format.js";
import { sourcesImage } from "./images.js";

/** @typedef {import("./types.js").Emission} Emission */
/** @typedef {import("./types.js").Image} Image */

/** Où tout se passe : la ligne « @MINIMUM » de chaque flyer. */
const LIEU = "@Minimum";

/**
 * « 2026-12-24 » → « 24.12.26 ».
 * @param {string} iso
 * @returns {string}
 */
export function dateFlyer(iso) {
  const [annee = "", mois = "", jour = ""] = iso.split("-");
  return `${jour}.${mois}.${annee.slice(2)}`;
}

/**
 * « 2026-12-18 » → « vendredi 18 décembre 2026 » (en capitales sur le flyer).
 * @param {string} iso
 * @returns {string}
 */
export function dateLongueFlyer(iso) {
  return `${jourLong(iso)} ${iso.slice(0, 4)}`;
}

/**
 * « 19:00 » → « 19H00 ».
 * @param {string} heure
 * @returns {string}
 */
export function heureFlyer(heure) {
  return heure.replace(":", "H");
}

/**
 * « 18H00–21H00 », ou « 18H00 » sans heure de fin.
 * @param {string} heure
 * @param {string | null} fin
 * @returns {string}
 */
export function heuresFlyer(heure, fin) {
  return fin ? `${heureFlyer(heure)}–${heureFlyer(fin)}` : heureFlyer(heure);
}

/* La chasse des capitales d’Archivo (graisse 900, interlettrage compris),
   en cadratins, mesurée dans le navigateur le 04.12.2026. Une lettre
   absente de la liste compte pour 0,8. */
/** @type {Array<[number, string]>} */
const CHASSES = [
  [0.4, "IÎÏ-.,:;!/()’'|"],
  [0.69, "0123456789#+FJL"],
  [0.74, "EÉÈÊËPSTZ"],
  [0.85, "GHKNOQUÔÖÙÛÜ&"],
  [1.03, "MW@"],
];
const CHASSE_ORDINAIRE = 0.8;

/**
 * La largeur d’un mot en capitales, en cadratins.
 * @param {string} mot
 * @returns {number}
 */
function largeurDuMot(mot) {
  let largeur = 0;
  for (const lettre of mot.toLocaleUpperCase("fr")) {
    largeur += CHASSES.find(([, lettres]) => lettres.includes(lettre))?.[0] ?? CHASSE_ORDINAIRE;
  }
  return largeur;
}

/**
 * La largeur du plus long mot du nom, en cadratins entiers (arrondie au-dessus) :
 * le nom prend toute la largeur du flyer sans couper ce mot (css/flyer.css,
 * data-em). Un attribut et non un style : la politique de sécurité du site
 * (.htaccess) refuse les attributs style.
 * @param {string} nom
 * @returns {number}
 */
export function taillePourLeNom(nom) {
  return Math.ceil(Math.max(...nom.split(/\s+/).map(largeurDuMot), 1));
}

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
 * @property {string} etiquette      En haut : « Live YouTube », « En direct », ou rien.
 * @property {boolean} direct        L’étiquette clignote (le point du direct).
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
 * Des lignes, chacune dans son span.
 * @param {string} classe
 * @param {Array<string | null>} lignes
 * @returns {string}
 */
function bloc(classe, lignes) {
  const pleines = lignes.filter((l) => l !== null && l !== "");
  if (pleines.length === 0) return "";
  return `<span class="${classe}">${pleines.map((l) => `<span>${echapper(String(l))}</span>`).join("")}</span>`;
}

/**
 * Un flyer, en lien.
 * @param {Contenu} contenu
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
function composer(contenu, racine, reglages) {
  let image = "";
  if (contenu.image) {
    const { src, srcset, sizes } = sourcesImage(
      contenu.image,
      racine,
      [320, 480, 720],
      reglages.tailles ?? "(min-width: 56rem) 25vw, 50vw"
    );
    const variantes = srcset ? ` srcset="${echapper(srcset)}" sizes="${echapper(sizes)}"` : "";
    image =
      `<img class="flyer__portrait" src="${echapper(src)}"${variantes} width="480" height="720" alt="" decoding="async"` +
      `${reglages.prioritaire ? ' fetchpriority="high"' : ""}>`;
  }
  const classes = ["flyer"];
  if (!contenu.image) classes.push("flyer--typo");
  if (contenu.image && !contenu.noirEtBlanc) classes.push("flyer--couleur");
  const etiquette = contenu.etiquette
    ? `<span class="flyer__haut" aria-hidden="true"><span class="flyer__live${contenu.direct ? " en-direct" : ""}">` +
      `${echapper(contenu.etiquette)}</span></span>`
    : "";
  return (
    `<a class="${classes.join(" ")}" href="${echapper(reglages.lien)}"` +
    ` aria-label="${echapper(contenu.description)}"${reglages.attributs ?? ""}>` +
    image +
    etiquette +
    `<span class="flyer__bas" aria-hidden="true">` +
    `<span class="flyer__nom" data-em="${taillePourLeNom(contenu.nom)}">${echapper(contenu.nom)}</span>` +
    bloc("flyer__qui", [...contenu.presentation, LIEU]) +
    bloc("flyer__quand", [dateLongueFlyer(contenu.date), contenu.formule, heuresFlyer(contenu.heure, contenu.fin)]) +
    bloc("flyer__entree", [contenu.entree]) +
    `</span></a>`
  );
}

/**
 * « 18 h – 21 h », pour les lecteurs d’écran.
 * @param {string} heure
 * @param {string | null} fin
 * @returns {string}
 */
function heuresLues(heure, fin) {
  const lire = (/** @type {string} */ h) => {
    const [heures = "", minutes = ""] = h.split(":");
    return minutes === "00" ? `${Number(heures)} h` : `${Number(heures)} h ${minutes}`;
  };
  return fin ? `${lire(heure)} – ${lire(fin)}` : lire(heure);
}

/**
 * Le flyer d’un live, en lien.
 * @param {Emission} live
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
export function flyerHTML(live, racine, reglages) {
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
    live.enDirect ? "en direct" : null,
  ]
    .filter(Boolean)
    .join(", ");
  return composer(
    {
      image: live.visuel,
      noirEtBlanc: !live.couleur,
      etiquette: live.enDirect ? "En direct" : formule ? "" : "Live YouTube",
      direct: live.enDirect,
      nom: live.accroche ?? live.titre,
      presentation,
      date: live.date,
      formule,
      heure: live.heure,
      fin,
      entree,
      description,
    },
    racine,
    reglages
  );
}

/**
 * Le flyer d’une soirée du club : son affiche en couleur, sans étiquette.
 * @param {import("./types.js").Soiree} soiree
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
export function flyerSoireeHTML(soiree, racine, reglages) {
  return composer(
    {
      image: soiree.affiche,
      noirEtBlanc: false,
      etiquette: "",
      direct: false,
      nom: soiree.titre,
      presentation: [],
      date: soiree.date,
      formule: null,
      heure: soiree.heure,
      fin: soiree.fin,
      entree: null,
      description: `${soiree.titre}, ${dateLongueFlyer(soiree.date)}, ${heuresLues(soiree.heure, soiree.fin)}`,
    },
    racine,
    reglages
  );
}
