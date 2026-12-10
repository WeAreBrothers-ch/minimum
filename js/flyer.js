// @ts-check
/* Minimum : la machine à flyers (croquis du client, 26.11.2026 ; texte du
   flyer revu le 04.12.2026 avec celui de South Garden ; cadres et format
   de l’image revus le 09.12.2026, d’après le « modèle analogique » du
   client : un flyer collé sur l’écran, et un trait de feutre tracé à la
   main tout autour).

   On entre dans Sanity une image et le texte : le site compose le flyer.

   - Le cadre. Chaque flyer est entouré d’un trait de couleur : quand on
     fait défiler le mur, on voit au premier coup d’œil que l’image et le
     texte vont ensemble. Ce trait est celui que le client a dessiné, tel
     quel (DESSIN, traitHTML) : il ondule, ses coins s’arrondissent, il se
     croise en haut à gauche, là où il commence. Une couleur à
     gauche (le rose), une autre à droite (le jaune) ; le texte du flyer
     est de la couleur de son cadre.
   - Le format de l’image décide de la mise en page :
       portrait  le texte s’écrit sur l’image, chaque ligne sur un ruban noir ;
       carrée    l’image, puis une bande noire avec le texte dessous ;
       paysage   l’image en entier, et une bande en bas qui en fait un carré.
     Sans image, le flyer n’est que du texte, sur le noir.

   Le texte, dans l’ordre du client (South Garden, 04.12.2026) :

     #SOUTHGARDENLOVESYOU        le nom (ou l’accroche), en grand
     DJ COLLECTIVE               qui c’est, d’où
     NEUCHÂTEL
     @MINIMUM                    où
     VENDREDI 18 DÉCEMBRE 2026   quand, et quoi
     SET+STREAM
     18H00–21H00
     ENTRÉE LIBRE                le prix

   Le nom prend toute la largeur qu’il peut, jusqu’à une taille maximale,
   sans se couper au milieu d’un mot (taillePourLeNom). En haut, « LIVE
   YOUTUBE » pour un live sans formule, « EN DIRECT » pendant le live. Le
   portrait d’un live est en noir et blanc ; une image de l’artiste garde
   ses couleurs.

   Les soirées du club ont le même flyer, leur affiche en couleur, sans
   étiquette. Le même flyer sert sur le mur de l’accueil et sur la page
   Musique. */

import { echapper, jourLong } from "./format.js";
import { sourcesImage } from "./images.js";

/** @typedef {import("./types.js").Emission} Emission */
/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").Soiree} Soiree */
/** @typedef {import("./types.js").FormatCase} FormatCase */

/** Où tout se passe : la ligne « @MINIMUM » de chaque flyer. */
const LIEU = "@Minimum";

/** La hauteur d’un flyer (et d’une case du mur), en largeurs, selon sa forme.
    @type {Readonly<Record<FormatCase, number>>} */
export const PROPORTIONS = Object.freeze({ carre: 1, "45": 1.25, "34": 4 / 3, "23": 1.5 });

/* Le cadre de chaque flyer : le trait de feutre que le client a dessiné
   autour du flyer de South Garden, sur un calque posé sur l’écran (photo
   du 09.12.2026 ; « reproduis vraiment le dessin qu’il a fait », 10.12.2026).
   Décalqué sur la photo, redressé (elle était prise de biais), puis lissé
   juste assez pour effacer le grain de l’image. Il part à gauche du coin en
   haut à gauche, file vers la droite en ondulant, descend le côté droit,
   qui rentre un peu en bas, revient par le bas en vagues et remonte à
   gauche, au-delà de son départ : il se croise dans ce coin.
   Les points, (x, y) l’un après l’autre, sont en millièmes de la largeur du
   flyer de la photo : son contenu (l’image et la bande) va de 0 à 1000 en
   largeur, de 0 à 1605 en hauteur ; le trait passe autour, dans
   la marge, et en déborde (nombres négatifs, ou plus grands). */
const DESSIN = Object.freeze([
  -144, -46, -82, -53, -44, -44, -12, -40, 20, -39, 48, -40, 173, -65, 258, -87,
  282, -90, 297, -89, 313, -85, 327, -79, 358, -61, 381, -55, 444, -61, 504, -60,
  687, -69, 787, -65, 819, -69, 888, -87, 939, -93, 958, -100, 1004, -124, 1027, -130,
  1046, -131, 1073, -126, 1087, -120, 1095, -113, 1100, -95, 1102, -23, 1100, 49, 1096, 116,
  1071, 283, 1045, 404, 1037, 455, 1040, 487, 1053, 545, 1056, 585, 1055, 621, 1039, 715,
  1030, 778, 994, 958, 988, 1005, 980, 1128, 968, 1271, 970, 1350, 969, 1414, 956, 1578,
  944, 1644, 936, 1662, 921, 1690, 942, 1667, 920, 1695, 902, 1709, 888, 1711, 783, 1690,
  742, 1676, 712, 1665, 691, 1654, 681, 1651, 666, 1653, 581, 1685, 561, 1689, 546, 1688,
  530, 1684, 516, 1677, 469, 1641, 458, 1637, 447, 1636, 432, 1637, 403, 1648, 357, 1659,
  333, 1662, 293, 1664, 206, 1661, 111, 1676, 35, 1680, 11, 1679, -23, 1668, -28, 1670,
  -39, 1662, -45, 1654, -47, 1647, -47, 1636, -37, 1578, -35, 1534, -48, 1371, -51, 1352,
  -64, 1324, -69, 1294, -85, 1241, -89, 1217, -90, 1189, -89, 1141, -83, 1086, -67, 1000,
  -67, 972, -70, 942, -63, 885, -62, 850, -38, 751, -34, 699, -37, 676, -55, 636,
  -61, 609, -72, 502, -79, 459, -85, 391, -99, 325, -106, 286, -105, 214, -92, 129,
  -89, 54, -84, 18, -75, -7, -73, -18, -75, -28, -84, -49, -87, -71,
]);

/* Le trait sur un flyer du site, en centièmes de la largeur de la case
   (l’unité de son SVG, comme cqi en CSS) : il remplit la case à la marge
   près, et l’épaisseur est celle du feutre de la photo. Les coins gardent
   la proportion du dessin, quel que soit le format ; seuls les côtés
   s’allongent ou se tassent (la zone de chaque coin : COIN, en millièmes).
   Le flyer lui-même tombe où il était sur la photo : --retrait-gauche,
   --retrait-droite, --retrait-haut et --retrait-bas dans flyer.css, tirés
   de ces mêmes nombres. */
const TRAIT = Object.freeze({ marge: 1, epaisseur: 1.1, coin: 300 });

/** Les bornes du dessin, en millièmes. */
const BORNES = (() => {
  const xs = DESSIN.filter((_, i) => i % 2 === 0);
  const ys = DESSIN.filter((_, i) => i % 2 === 1);
  return { gauche: Math.min(...xs), droite: Math.max(...xs), haut: Math.min(...ys), bas: Math.max(...ys) };
})();

/** Le SVG du trait, une fois par format.
    @type {Map<FormatCase, string>} */
const TRAITS = new Map();

/**
 * Le cadre d’un flyer : le trait dessiné par le client, posé sur la case.
 * En largeur, le dessin garde ses proportions. En hauteur aussi près des
 * coins ; entre les deux, le côté s’étire (flyer en hauteur) ou se tasse
 * (flyer carré). Le SVG s’étire sur la case : ses unités sont des
 * centièmes de la largeur, dans les deux sens (la case a la proportion du
 * format).
 * @param {FormatCase} format
 * @returns {string}
 */
export function traitHTML(format) {
  const deja = TRAITS.get(format);
  if (deja) return deja;
  const { marge, epaisseur, coin } = TRAIT;
  const hauteur = 100 * PROPORTIONS[format];
  const echelle = (100 - 2 * marge) / (BORNES.droite - BORNES.gauche);
  const x = (/** @type {number} */ u) => marge + (u - BORNES.gauche) * echelle;
  const enHaut = (/** @type {number} */ v) => marge + (v - BORNES.haut) * echelle;
  const enBas = (/** @type {number} */ v) => hauteur - marge - (BORNES.bas - v) * echelle;
  const finDuHaut = BORNES.haut + coin;
  const debutDuBas = BORNES.bas - coin;
  const y = (/** @type {number} */ v) => {
    if (v <= finDuHaut) return enHaut(v);
    if (v >= debutDuBas) return enBas(v);
    const t = (v - finDuHaut) / (debutDuBas - finDuHaut);
    return enHaut(finDuHaut) + t * (enBas(debutDuBas) - enHaut(finDuHaut));
  };
  const n = (/** @type {number} */ v) => Math.round(v * 10) / 10;
  let d = "";
  for (let i = 0; i + 1 < DESSIN.length; i += 2) {
    d += `${i === 0 ? "M" : "L"}${n(x(DESSIN[i] ?? 0))} ${n(y(DESSIN[i + 1] ?? 0))}`;
  }
  const svg =
    `<svg class="flyer__trait" viewBox="0 0 100 ${n(hauteur)}" preserveAspectRatio="none" aria-hidden="true" focusable="false">` +
    `<path d="${d}" stroke-width="${epaisseur}"/></svg>`;
  TRAITS.set(format, svg);
  return svg;
}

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

/* ---------- Le format de l’image (demande du client, 09.12.2026) ---------- */

/** Au-delà, une image est en hauteur ; en deçà de l’inverse, en largeur. */
const SEUIL_PORTRAIT = 1.15;
const SEUIL_PAYSAGE = 0.87;

/**
 * Comment le flyer se compose, selon l’image : texte sur l’image (portrait),
 * bande sous l’image (carrée), bande qui fait un carré (paysage), ou texte
 * seul (pas d’image). Une image dont on ne connaît pas les mesures reçoit la
 * bande : le texte n’y cache jamais rien.
 * @param {Image | null} image
 * @returns {"portrait" | "carre" | "paysage" | "texte"}
 */
export function formatImage(image) {
  if (!image) return "texte";
  const { largeur, hauteur } = image;
  if (!largeur || !hauteur) return "carre";
  const rapport = hauteur / largeur;
  if (rapport >= SEUIL_PORTRAIT) return "portrait";
  if (rapport <= SEUIL_PAYSAGE) return "paysage";
  return "carre";
}

/**
 * La place du flyer dans une colonne du mur : un carré pour une image en
 * largeur (la bande en bas fait le carré), la proportion de l’image pour un
 * portrait (4:5, 3:4 ou 2:3, la plus proche), le format d’une affiche (2:3)
 * pour une image carrée et sa bande, ou pour un flyer sans image.
 * @param {Image | null} image
 * @returns {FormatCase}
 */
export function formatDuFlyer(image) {
  const format = formatImage(image);
  if (format === "paysage") return "carre";
  if (format !== "portrait" || !image?.largeur || !image.hauteur) return "23";
  const rapport = image.hauteur / image.largeur;
  if (rapport < 1.29) return "45";
  if (rapport < 1.42) return "34";
  return "23";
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
 * (.htaccess) refuse les attributs style. Sert aussi au nom d’un réseau,
 * sur sa case du mur (carte.js).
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
 * @property {"gauche" | "droite"} [cote]  Où le flyer est accroché : il en prend la couleur de cadre.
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
  const format = formatImage(contenu.image);
  let image = "";
  if (contenu.image) {
    const { src, srcset, sizes } = sourcesImage(
      contenu.image,
      racine,
      [320, 480, 720],
      reglages.tailles ?? "(min-width: 56rem) 25vw, 50vw"
    );
    const variantes = srcset ? ` srcset="${echapper(srcset)}" sizes="${echapper(sizes)}"` : "";
    const largeur = contenu.image.largeur ?? 480;
    const hauteur = contenu.image.hauteur ?? 720;
    image =
      `<img class="flyer__image" src="${echapper(src)}"${variantes} width="${largeur}" height="${hauteur}" alt="" decoding="async"` +
      `${reglages.prioritaire ? ' fetchpriority="high"' : ""}>`;
  }
  const classes = ["flyer", `flyer--${format}`];
  if (reglages.cote === "droite") classes.push("flyer--droite");
  if (contenu.image && contenu.noirEtBlanc) classes.push("flyer--noir-et-blanc");
  const etiquette = contenu.etiquette
    ? `<span class="flyer__haut" aria-hidden="true"><span class="flyer__live${contenu.direct ? " en-direct" : ""}">` +
      `${echapper(contenu.etiquette)}</span></span>`
    : "";
  const quand = [dateLongueFlyer(contenu.date), contenu.formule, heuresFlyer(contenu.heure, contenu.fin)];
  const forme = formatDuFlyer(contenu.image);
  return (
    `<a class="${classes.join(" ")}" href="${echapper(reglages.lien)}" data-format="${forme}"` +
    ` aria-label="${echapper(contenu.description)}"${reglages.attributs ?? ""}>` +
    `<span class="flyer__cadre">` +
    image +
    etiquette +
    `<span class="flyer__texte" aria-hidden="true">` +
    `<span class="flyer__nom" data-em="${taillePourLeNom(contenu.nom)}"><span>${echapper(contenu.nom)}</span></span>` +
    bloc("flyer__lignes", [...contenu.presentation, LIEU]) +
    bloc("flyer__lignes", quand) +
    bloc("flyer__lignes", [contenu.entree]) +
    `</span></span>` +
    traitHTML(forme) +
    `</a>`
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
 * @param {Soiree} soiree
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
