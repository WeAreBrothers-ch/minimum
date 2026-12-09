// @ts-check
/* Minimum : la machine à flyers (croquis du client, 26.11.2026 ; texte du
   flyer revu le 04.12.2026 avec celui de South Garden ; cadres et format
   de l’image revus le 09.12.2026, d’après le « modèle analogique » du
   client : un flyer collé sur l’écran, et un trait de feutre tracé à la
   main tout autour).

   On entre dans Sanity une image et le texte : le site compose le flyer.

   - Le cadre. Chaque flyer est entouré d’un trait de couleur : quand on
     fait défiler le mur, on voit au premier coup d’œil que l’image et le
     texte vont ensemble. Un trait tracé à la main, pas droit (exemple du
     client : il ondule, ses coins s’arrondissent, il se croise là où il
     commence), et jamais deux fois le même (traitHTML). Une couleur à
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
   étiquette ; une pub permanente aussi, sans date ni heure (elle reste
   affichée tant qu’on ne la retire pas). Le même flyer sert sur le mur de
   l’accueil et sur la page Musique. */

import { echapper, jourLong } from "./format.js";
import { sourcesImage } from "./images.js";

/** @typedef {import("./types.js").Emission} Emission */
/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").Pub} Pub */
/** @typedef {import("./types.js").Soiree} Soiree */
/** @typedef {import("./types.js").FormatCase} FormatCase */

/** Où tout se passe : la ligne « @MINIMUM » de chaque flyer. */
const LIEU = "@Minimum";

/** La hauteur d’un flyer (et d’une case du mur), en largeurs, selon sa forme.
    @type {Readonly<Record<FormatCase, number>>} */
export const PROPORTIONS = Object.freeze({ carre: 1, "45": 1.25, "34": 4 / 3, "23": 1.5 });

/* Le trait du cadre, en centièmes de la largeur du flyer (l’unité de son
   dessin, comme cqi en CSS) : il passe dans la marge noire autour du
   flyer (--retrait, 7 dans flyer.css), sans toucher le bord de la case
   ni l’image. */
const TRAIT = Object.freeze({
  /* Du bord de la case au milieu du trait. */
  ecart: 3.4,
  /* De combien il s’écarte de la ligne droite, de part et d’autre. */
  ondulation: 1.25,
  /* Son épaisseur, celle d’un feutre : elle varie un peu d’un flyer à l’autre. */
  epaisseur: [1.15, 1.45],
});

/**
 * Un nombre tiré d’un texte (FNV-1a) : le même flyer garde le même trait
 * d’une visite à l’autre, deux flyers n’ont pas le même.
 * @param {string} texte
 * @returns {number}
 */
function graineDe(texte) {
  let h = 0x811c9dc5;
  for (let i = 0; i < texte.length; i += 1) {
    h ^= texte.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Un hasard qu’on peut rejouer (mulberry32) : des nombres entre 0 et 1.
 * @param {number} graine
 * @returns {() => number}
 */
function hasardDe(graine) {
  let a = graine;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Le cadre d’un flyer : un trait de feutre tracé à la main autour du flyer
 * (exemple du client, 09.12.2026). Il part du coin en haut à gauche, fait
 * le tour en ondulant, les coins arrondis, et finit en remontant un peu
 * au-delà de son départ : il se croise dans le coin. Le dessin passe par
 * des points posés au hasard le long des côtés, reliés en courbes douces
 * (Catmull-Rom). Le SVG s’étire sur la case : ses unités sont des
 * centièmes de la largeur, dans les deux sens (la case a la proportion du
 * format).
 * @param {string} graine   Le même texte donne le même trait.
 * @param {FormatCase} format
 * @returns {string}
 */
export function traitHTML(graine, format) {
  const hasard = hasardDe(graineDe(graine));
  const entre = (/** @type {number} */ a, /** @type {number} */ b) => a + (b - a) * hasard();
  const largeur = 100;
  const hauteur = 100 * PROPORTIONS[format];
  const { ecart, ondulation } = TRAIT;
  const bouge = () => entre(-ondulation, ondulation);
  /** @typedef {{ x: number, y: number }} Point */

  /** @type {Point} */
  const depart = { x: ecart + bouge(), y: ecart + bouge() };
  /* Les quatre coins, dans l’ordre du tracé ; le dernier revient près du
     premier, sans tomber dessus. */
  /** @type {Point[]} */
  const coins = [
    depart,
    { x: largeur - ecart + bouge(), y: ecart + bouge() },
    { x: largeur - ecart + bouge(), y: hauteur - ecart + bouge() },
    { x: ecart + bouge(), y: hauteur - ecart + bouge() },
    { x: depart.x + bouge() * 0.6, y: depart.y + bouge() * 0.6 },
  ];

  /* Le feutre se pose un peu avant le coin, et part vers la droite : le
     trait du haut dépasse à gauche, comme sur l’exemple du client. */
  /** @type {Point} */
  const pose = { x: Math.max(1.3, depart.x - entre(0.8, 1.8)), y: depart.y + entre(-0.3, 0.3) };
  /** @type {Point[]} */
  const points = [pose];
  coins.slice(1).forEach((fin, i) => {
    const debut = coins[i] ?? depart;
    const dx = fin.x - debut.x;
    const dy = fin.y - debut.y;
    const longueur = Math.hypot(dx, dy);
    /* La normale du côté : l’ondulation se fait de part et d’autre. */
    const nx = -dy / longueur;
    const ny = dx / longueur;
    /* Près des coins, un point de chaque côté : le coin s’arrondit sans
       devenir une courbe molle. Entre les deux, l’ondulation. */
    const pres = 5.5 / longueur;
    const milieux = longueur > 110 ? 3 : 2;
    const positions = [pres];
    for (let k = 1; k <= milieux; k += 1) positions.push(k / (milieux + 1) + entre(-0.07, 0.07));
    positions.push(1 - pres);
    positions.forEach((t, j) => {
      const decale = j === 0 || j === positions.length - 1 ? bouge() * 0.35 : bouge();
      points.push({ x: debut.x + dx * t + nx * decale, y: debut.y + dy * t + ny * decale });
    });
    points.push(fin);
  });
  /* La fin remonte au-delà du départ : le trait se croise dans le coin. */
  const retour = coins[4] ?? depart;
  points.push({ x: retour.x + entre(-0.6, 0.6), y: Math.max(1.2, retour.y - entre(1.6, 2.4)) });

  const n = (/** @type {number} */ v) => Math.round(v * 10) / 10;
  let d = `M${n(pose.x)} ${n(pose.y)}`;
  points.forEach((p2, i) => {
    if (i === 0) return;
    const p1 = points[i - 1] ?? p2;
    const p0 = points[i - 2] ?? p1;
    const p3 = points[i + 1] ?? p2;
    d +=
      `C${n(p1.x + (p2.x - p0.x) / 6)} ${n(p1.y + (p2.y - p0.y) / 6)} ` +
      `${n(p2.x - (p3.x - p1.x) / 6)} ${n(p2.y - (p3.y - p1.y) / 6)} ${n(p2.x)} ${n(p2.y)}`;
  });
  const epaisseur = Math.round(entre(TRAIT.epaisseur[0] ?? 1.3, TRAIT.epaisseur[1] ?? 1.3) * 100) / 100;
  return (
    `<svg class="flyer__trait" viewBox="0 0 ${largeur} ${n(hauteur)}" preserveAspectRatio="none" aria-hidden="true" focusable="false">` +
    `<path d="${d}" stroke-width="${epaisseur}"/></svg>`
  );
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
 * @property {string | null} date    AAAA-MM-JJ ; null pour une pub, qui n’a pas de date.
 * @property {string | null} formule
 * @property {string | null} heure   HH:MM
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
  const quand = contenu.date
    ? [dateLongueFlyer(contenu.date), contenu.formule, contenu.heure ? heuresFlyer(contenu.heure, contenu.fin) : null]
    : [contenu.formule];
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
    traitHTML(`${contenu.description}|${reglages.cote ?? "gauche"}`, forme) +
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

/**
 * Le flyer d’une pub permanente (demande du client, 09.12.2026) : son
 * image en couleur, le nom et ses lignes, sans date ni heure. Une pub
 * passée par les événements gardait le jour de sa publication.
 * @param {Pub} pub
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
export function flyerPubHTML(pub, racine, reglages) {
  return composer(
    {
      image: pub.image,
      noirEtBlanc: false,
      etiquette: "",
      direct: false,
      nom: pub.titre,
      presentation: pub.lignes,
      date: null,
      formule: null,
      heure: null,
      fin: null,
      entree: null,
      description: [pub.titre, ...pub.lignes].join(", "),
    },
    racine,
    reglages
  );
}
