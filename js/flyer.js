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
       carrée    l’image, puis une bande de la couleur du cadre, le texte
                 en noir dessus ;
       paysage   l’image en entier, et la même bande en bas, qui en fait un carré.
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
   YOUTUBE » pour un live sans formule ; le direct, lui, n’est dit que par
   la case YouTube (revu le 10.12.2026). Le portrait d’un live est en noir
   et blanc ; une image de l’artiste garde ses couleurs.

   Les soirées du club ont le même flyer, leur affiche en couleur, sans
   étiquette. Le même flyer sert sur le mur de l’accueil et sur la page
   Musique ; là, il n’a pas de cadre (revu le 10.12.2026) : le cadre lie
   l’affiche à son texte quand on fait défiler le mur, la page Musique n’en
   a pas besoin. */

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
   pour que la main reste et que le tremblé parte (« un tout petit peu plus
   joli », 10.12.2026), et tracé en courbes (traitHTML). Il part à gauche du
   coin en haut à gauche, file vers la droite en ondulant, descend le côté
   droit (écarté un peu en bas : sur la photo, il y mordait sur le flyer),
   revient par le bas en vagues et remonte à gauche, au-delà de son départ :
   il se croise dans ce coin.
   Les points, (x, y) l’un après l’autre, sont en millièmes de la largeur du
   flyer de la photo : son contenu (l’image et la bande) va de 0 à 1000 en
   largeur, de 0 à 1605 en hauteur ; le trait passe autour, dans
   la marge, et en déborde (nombres négatifs, ou plus grands). */
const DESSIN = Object.freeze([
  -133, -47, -89, -49, 0, -41, 47, -42, 114, -53, 239, -81, 273, -84, 304, -82,
  367, -64, 405, -59, 787, -68, 830, -74, 915, -91, 1005, -120, 1034, -124, 1052, -123,
  1068, -118, 1078, -111, 1088, -99, 1096, -80, 1100, -55, 1100, 37, 1091, 160, 1056, 431,
  1059, 479, 1076, 573, 1079, 624, 1066, 782, 1042, 1001, 1038, 1243, 1042, 1390, 1039, 1490,
  1028, 1593, 1004, 1679, 990, 1690, 970, 1699, 934, 1703, 883, 1699, 820, 1688, 727, 1664,
  696, 1660, 657, 1663, 582, 1680, 551, 1681, 522, 1674, 467, 1649, 439, 1644, 325, 1661,
  202, 1664, 63, 1678, 25, 1677, -4, 1673, -23, 1666, -34, 1655, -41, 1625, -37, 1522,
  -47, 1399, -54, 1353, -82, 1244, -89, 1185, -87, 1125, -70, 1003, -62, 873, -41, 754,
  -38, 715, -41, 681, -63, 585, -84, 411, -104, 278, -103, 211, -81, -6, -85, -61,
]);

/* Le trait sur un flyer du site, en centièmes de la largeur de la case
   (l’unité de son SVG, comme cqi en CSS) : il remplit la case à la marge
   près, et l’épaisseur est celle du feutre de la photo. Les coins gardent
   la proportion du dessin, quel que soit le format ; seuls les côtés
   s’allongent ou se tassent (la zone de chaque coin : COIN, en millièmes).
   Le flyer lui-même tombe où il était sur la photo : --retrait-gauche,
   --retrait-droite, --retrait-haut et --retrait-bas dans flyer.css, tirés
   de ces mêmes nombres. */
const TRAIT = Object.freeze({ marge: 1, epaisseur: 1.15, coin: 220 });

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
  /** @typedef {{ x: number, y: number }} Point */
  /** @type {Point[]} */
  const points = [];
  for (let i = 0; i + 1 < DESSIN.length; i += 2) points.push({ x: x(DESSIN[i] ?? 0), y: y(DESSIN[i + 1] ?? 0) });
  /* D’un point à l’autre, une courbe douce (Catmull-Rom) : le trait coule
     comme un feutre, sans angles entre les points. */
  const n = (/** @type {number} */ v) => Math.round(v * 10) / 10;
  const premier = points[0] ?? { x: 0, y: 0 };
  let d = `M${n(premier.x)} ${n(premier.y)}`;
  for (let i = 1; i < points.length; i += 1) {
    const p1 = points[i - 1] ?? premier;
    const p2 = points[i] ?? p1;
    const p0 = points[i - 2] ?? p1;
    const p3 = points[i + 1] ?? p2;
    d +=
      `C${n(p1.x + (p2.x - p0.x) / 6)} ${n(p1.y + (p2.y - p0.y) / 6)} ` +
      `${n(p2.x - (p3.x - p1.x) / 6)} ${n(p2.y - (p3.y - p1.y) / 6)} ${n(p2.x)} ${n(p2.y)}`;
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
 * @property {boolean} [cadre]   Faux : le flyer seul, sans son trait (page Musique, revu le
 *                               10.12.2026) ; son texte reste de la couleur du côté.
 */

/**
 * Ce qu’un flyer montre.
 * @typedef {Object} Contenu
 * @property {Image | null} image
 * @property {boolean} noirEtBlanc   Le portrait d’un live : en noir et blanc.
 * @property {string} etiquette      En haut : « Live YouTube », ou rien.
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
  const avecCadre = reglages.cadre !== false;
  if (!avecCadre) classes.push("flyer--sans-cadre");
  if (contenu.image && contenu.noirEtBlanc) classes.push("flyer--noir-et-blanc");
  const etiquette = contenu.etiquette
    ? `<span class="flyer__haut" aria-hidden="true"><span class="flyer__live">` +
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
    (avecCadre ? traitHTML(forme) : "") +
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
  ]
    .filter(Boolean)
    .join(", ");
  return composer(
    {
      image: live.visuel,
      noirEtBlanc: !live.couleur,
      etiquette: formule ? "" : "Live YouTube",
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
