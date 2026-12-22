// @ts-check
/* Minimum : la forme d’un flyer (js/flyer.js), et sa place dans le mur.

   Revu le 13.12.2026 avec le client (Laurent, par message) :
   - « il ne faut pas croper les photos : […] merci de remettre le format
     d’origine et de faire en sorte que le flyer soit complété par la bande
     de couleur pour obtenir le même format qu’en affiche de cinéma » ;
   - « en résumé les flyers des soirées peuvent être carrés ou
     rectangulaires (portrait) : c’est les photos que les djays nous
     envoient qui déterminent la forme du flyer » ;
   - « c’est important que le texte morde un peu sur l’image […] pour que
     ça soit un tout : pas juste deux bandes » (comme les titres du Temps).

   Le 14.12.2026 à midi, le client : « j'aimerais faire encore un essai
   avec le flyer avec le haut du texte collé à la limite de l'image comme
   l'exemple du Temps et les caractères un peu plus petits que ça respire
   mieux : au final avec un pied de page un peu plus grand ». Le haut des
   capitales touche donc le bas de la photo, sans mordre dessus, et le
   texte fait 83 % de la taille où le nom irait de bout en bout : le vert
   qui reste, en bas, grandit d'autant. Avant (le 14.12.2026, quelques
   heures), le bord de la photo coupait le quart du haut des capitales,
   et le nom allait de bout en bout.

   Le soir du 13.12.2026, le client veut « que les flyers aient la même
   taille que les images de cinéma » : plus de flyer carré, tous en 2:3.

   Revu le 14.12.2026 (le client, sur le flyer de South Garden : « il faut
   que tu fasses les caractères plus grands : SOUTH GARDEN doit prendre
   toute la largeur : la première ligne en blanc mord toujours dans
   l’image du haut (entièrement ou à moitié : à voir ce qui graphiquement
   est plus agréable à l’œil) » ; « l’idée est d’éviter ce grand espace
   vert entre l’écriture du haut et celle du bas »).

   Le soir du 15.12.2026, après trois essais sur des photos de Borat (une
   carrée, deux en hauteur, le texte écrit dessus : « ça redonne des
   stickers »),
   le client : « je pense que le plus simple est de juste garder
   strictement le layout du flyer de South Garden pour tous les flyers
   suivants : en changeant juste de manière aléatoire à chaque flyer le
   bandeau de couleur (avec toujours le texte en noir) » ; et « c'est
   important que je puisse croper l'image manuellement au cas où la
   machine à flyer sort automatiquement un truc mal foutu ».

   La machine fait donc, pour toutes les photos, le flyer de South Garden :
     la photo en haut, de toute la largeur, recadrée à la forme de celle de
     South Garden (4:3, PHOTO) : d'après le recadrage et le point
     d'intérêt choisis dans Sanity (cadreDeLaPhoto), sinon en gardant le
     haut, au milieu ;
     dessous, la bande de couleur, avec tout le texte ; le nom en premier,
     en noir comme le reste, presque de bout en bout (83 %) : le haut de
     ses capitales touche le bord de la photo, comme le titre du Temps que
     le client a donné en modèle (avant midi le 14.12.2026, le bord coupait
     le haut des lettres ; Eliott, 14.12.2026 : « le titre des flyers doit couper
     l’image comme sur cet exemple, pas directement sur l’image », puis
     « mets south garden encore plus gros et en noir, faut qu’il
     remplisse de bout en bout ») ; le reste collé dessous, à la même
     taille (le client, le soir du 14.12.2026 : « merci de coller le texte
     (pas d’espace entre @minimum et vendredi) et tous les caractères de
     la même taille merci ») : le vert qui reste est en bas, le pied,
     toujours de la même hauteur, celle de South Garden (le client,
     15.12.2026 : « quelle que soit l’image merci de faire en sorte que le
     pied de page soit bloqué à 25mm ») : avec plus de lignes, le texte
     rapetisse ; avec moins, il grandit, le nom jusqu’à aller de bout en
     bout au plus ;
     le flyer est toujours en 2:3, la forme d’une affiche de film, comme
     les affiches des films à côté de lui.
   Jamais de texte écrit sur la photo, jamais de bord de couleur à côté
   d’elle (Eliott, 15.12.2026 : « l’image ne doit pas avoir de bord
   chelou »).
   Sans photo, la bande fait tout le flyer, le nom en noir en haut.

   Du 13 au 14.12.2026, tout le texte était en noir, à 7 % de la largeur au
   plus ; sa première ligne était à cheval sur le bas de la photo, à
   mi-hauteur. Le 14.12.2026, quelques heures, le nom était en blanc,
   d’abord entièrement sur la photo, puis coupé par son bord, à la taille
   du reste du texte (le client, 12.12.2026 : « les caractères tous de la
   même taille ») : il ne remplissait pas la largeur. Puis, jusqu’au soir,
   en noir de bout en bout, plus grand que le reste (85 % du nom au plus),
   avec un écart entre le haut (le nom, qui, @MINIMUM) et le bas (le jour,
   les heures, le prix).

   Du 09 au 13.12.2026, une photo bien plus large que haute faisait un
   flyer carré (le client, 09.12.2026 : « si l’image est en paysage, […]
   un carré en rajoutant une bande en bas de l’image avec le texte ») :
   sur le mur et la page Musique, il était plus petit que les affiches.

   Avant (du 09 au 13.12.2026), une photo en hauteur remplissait le flyer,
   le texte écrit dessus, et la bande d’un flyer carré passait sur le bas
   d’une photo carrée ou en 4:3 : la photo de South Garden en perdait le
   bas (« on dirait qu’ils présentent des cartons à chaussures »).

   Du 13 au 15.12.2026, une photo trop haute pour laisser sa place au texte
   rapetissait, calée en haut à gauche, la couleur l’entourant à droite et
   dessous. Le 15.12.2026, jusqu’au soir, la photo gardait sa forme (le
   client, à midi : « j'aime l'idée que ça soit la taille de l'image qui
   détermine le flyer ») : carrée ou en largeur, entière, le texte dessous,
   plus petit sous une photo carrée ; en hauteur, elle remplissait le
   flyer et le texte s’écrivait dessus, chaque ligne sur sa bande de
   couleur (flyer--dessus).

   Ici, on calcule le cadre de la photo, les lignes du nom et la taille du
   texte ; js/flyer.js les écrit sur le flyer (l’adresse de la photo,
   data-taille-*) et css/flyer.css fait la mise en page avec les mêmes
   mesures. Si la prévision se trompe un peu, c’est la photo qui perd un
   peu de hauteur, jamais le texte qui est coupé. */

/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").Cadre} Cadre */
/** @typedef {import("./types.js").FormatCase} FormatCase */

/** La hauteur d’une case du mur, en largeurs, selon sa forme. Un carré,
    c’est un onglet ou un réseau, un carré uni de sa couleur (le client,
    12.12.2026 : « entrecoupé de carrés unis »), toute la largeur de la
    colonne comme les autres cases ; 2:3, une affiche de film, ou un flyer ;
    la bande, le logo Budgette tel quel, sans le blanc qui le complétait
    en carré (le client, 14.12.2026 : « Budgette, va falloir l’ajuster à
    l’image »).
    @type {Readonly<Record<FormatCase, number>>} */
export const PROPORTIONS = Object.freeze({ carre: 1, "23": 1.5, "34": 4 / 3, bande: 0.55 });

/* Les mesures du texte, en pour cent de la largeur du flyer (cqi dans
   css/flyer.css) ; elles doivent rester les mêmes des deux côtés. */
/** La marge autour du texte (--air). */
const AIR = 4;
/** La taille du texte, au plus : un nom de quatre lettres (« WAVY ») va
    encore de bout en bout ; plus court, il ne devient pas plus géant. */
const TAILLE_MAX = 30;
/** En dessous de cette taille, le nom ne tient plus sur une ligne : il
    passe sur deux lignes (trois au plus), chacune aussi large que possible. */
const TAILLE_UNE_LIGNE = 7;
/** Le nom tient sur trois lignes au plus. */
const LIGNES_DU_NOM = 3;
/** Au moins (0,5625 rem dans css/flyer.css, sur une colonne de 9 rem). */
const TAILLE_MIN = 4;
/** L’interligne (line-height du texte). */
const INTERLIGNE = 1.05;
/** Où passe le bord de la photo dans la première ligne, depuis le haut de
    la ligne, en tailles du texte (--morsure) : au haut des capitales (elles
    vont de 0,16 à 0,86 dans une ligne de 1,05, mesuré le 14.12.2026), qui
    touchent ainsi la photo sans mordre dessus (le client, 14.12.2026 :
    « le haut du texte collé à la limite de l'image comme l'exemple du
    Temps ») ; avant, 0,34 : le bord coupait le quart du haut des lettres. */
const MORSURE = 0.16;
/** La part de la taille « de bout en bout » que prend le texte : un peu
    plus petit, « que ça respire mieux » (le client, 14.12.2026, midi :
    0,9), puis « encore un poil plus petit » (le client, 14.12.2026). */
const RESPIRATION = 0.83;
/** Une espace, en cadratins (mesurée le 14.12.2026). */
const ESPACE = 0.2;
/** Ce qu’on laisse en plus au bout d’une ligne qui doit tenir, en
    cadratins : la table ci-dessous est exacte, à l’approche de quelques
    paires près (« KOMPROMAT » est 2 % plus étroit que la somme de ses
    lettres) ; elle ne fait que rétrécir le mot, jamais l’élargir. */
const JEU = 0.05;
/** La hauteur du flyer, en largeurs (2:3). */
const HAUTEUR = 100 * PROPORTIONS["23"];
/** Le vert sous la dernière ligne du texte, en pour cent de la largeur :
    celui du flyer de South Garden (photo en 4:3, sept lignes), le dixième
    du bas du flyer. Le même sous tous les flyers (le client, 15.12.2026 : « quelle que soit l'image merci de faire en
    sorte que le pied de page soit bloqué à 25mm comme sur le flyer de
    South Garden (c'est plus beau) ») : le texte rapetisse, ou grandit,
    pour s’y arrêter. */
const PIED = 14.9;
/** La forme de la photo, sur tous les flyers : celle de South Garden,
    4:3 (1200 × 900), de toute la largeur (le client, 15.12.2026 : « garder
    strictement le layout du flyer de South Garden pour tous les flyers
    suivants »). Même mesure dans css/flyer.css (aspect-ratio). */
export const PHOTO = Object.freeze({ largeur: 4, hauteur: 3 });

/* La chasse des capitales d’Archivo (graisse 900, interlettrage de 0,02
   compris), en cadratins, mesurée lettre par lettre dans le navigateur le
   14.12.2026 : la somme des lettres de « SOUTH GARDEN » (9,085) est sa
   largeur au millième près. Une lettre absente de la liste compte pour 0,8. */
/** @type {Array<[number, string]>} */
const CHASSES = [
  [0.3, "’'|"],
  [0.33, "/"],
  [0.353, "-.,:;!"],
  [0.389, "IÎÏ"],
  [0.41, "()"],
  [0.43, "*"],
  [0.52, "–"],
  [0.576, "_"],
  [0.631, "?"],
  [0.687, "0123456789#+FJLŸ"],
  [0.742, "EÉÈÊËPSTZ"],
  [0.798, "ABCDRVXYÀÂÄÇ"],
  [0.853, "GHKNOQUÔÖÙÛÜ"],
  [0.909, "&"],
  [0.992, "M"],
  [1.03, "W@"],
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
 * Les mots d’une ligne.
 * @param {string} ligne
 * @returns {string[]}
 */
function motsDe(ligne) {
  return ligne.split(/\s+/).filter(Boolean);
}

/**
 * La largeur d’une ligne entière, sur une seule ligne, en cadratins.
 * @param {string} ligne
 * @returns {number}
 */
function largeurDeLaLigne(ligne) {
  const mots = motsDe(ligne);
  return mots.reduce((somme, mot) => somme + largeurDuMot(mot), 0) + ESPACE * Math.max(0, mots.length - 1);
}

/**
 * La largeur du plus long mot de ces lignes, en cadratins.
 * @param {string[]} lignes
 * @returns {number}
 */
function plusLongMot(lignes) {
  return Math.max(1, ...lignes.flatMap(motsDe).map(largeurDuMot));
}

/**
 * Combien de lignes fait une ligne du flyer à cette taille, une fois
 * repliée dans cette largeur (un mot n’est jamais coupé).
 * @param {string} ligne
 * @param {number} taille   En pour cent de la largeur du flyer.
 * @param {number} largeur  La place, en pour cent de la largeur du flyer.
 * @returns {number}
 */
function lignesRepliees(ligne, taille, largeur) {
  const place = largeur / taille;
  let nombre = 1;
  let courante = 0;
  for (const mot of motsDe(ligne)) {
    const l = largeurDuMot(mot);
    if (courante > 0 && courante + ESPACE + l > place) {
      nombre += 1;
      courante = l;
    } else {
      courante += (courante > 0 ? ESPACE : 0) + l;
    }
  }
  return nombre;
}

/**
 * Ces mots en lignes, au plus tant, de façon que la plus large soit la
 * moins large possible (à largeur égale, le moins de lignes).
 * @param {string[]} mots
 * @param {number} nombre
 * @returns {string[]}
 */
function enLignes(mots, nombre) {
  const surUneLigne = mots.join(" ");
  let meilleures = [surUneLigne];
  if (nombre <= 1 || mots.length <= 1) return meilleures;
  let laPlusLarge = largeurDeLaLigne(surUneLigne);
  for (let i = 1; i < mots.length; i++) {
    const lignes = [mots.slice(0, i).join(" "), ...enLignes(mots.slice(i), nombre - 1)];
    const large = Math.max(...lignes.map(largeurDeLaLigne));
    if (large < laPlusLarge - 1e-9) {
      meilleures = lignes;
      laPlusLarge = large;
    }
  }
  return meilleures;
}

/**
 * Le nom, de bout en bout (Eliott, 14.12.2026 : « mets south garden encore
 * plus gros et en noir, faut qu’il remplisse de bout en bout ») : sur une
 * ligne, à la taille où il prend toute la largeur ; trop long pour y tenir
 * à 7 %, sur deux lignes (trois au plus), la plus large prenant toute la
 * largeur.
 * @param {string} nom
 * @returns {{ lignes: string[], taille: number }}
 */
function leNom(nom) {
  const place = 100 - 2 * AIR;
  const mots = motsDe(nom);
  /** @type {{ lignes: string[], taille: number } | null} */
  let choix = null;
  for (let nombre = 1; nombre <= LIGNES_DU_NOM; nombre++) {
    const lignes = enLignes(mots, nombre);
    const taille = Math.min(TAILLE_MAX, place / (Math.max(...lignes.map(largeurDeLaLigne)) + JEU));
    if (!choix || taille > choix.taille + 1e-9) choix = { lignes, taille };
    if (choix.taille >= TAILLE_UNE_LIGNE) break;
  }
  const { lignes, taille } = choix ?? { lignes: [nom], taille: TAILLE_UNE_LIGNE };
  return { lignes, taille: Math.max(TAILLE_MIN, auCentieme(taille)) };
}

/**
 * La hauteur du texte et de ses marges, en pour cent de la largeur du
 * flyer : le nom, puis les autres lignes, collées (le client, 14.12.2026 :
 * « merci de coller le texte (pas d’espace entre @minimum et vendredi) »),
 * toutes à la même taille. La bande a toute la largeur du flyer.
 * @param {number} lignesDuNom  Le nombre de lignes du nom.
 * @param {string[]} lignes     Les lignes sous le nom.
 * @param {number} taille
 * @returns {number}
 */
function hauteurDuTexte(lignesDuNom, lignes, taille) {
  const nombre = lignes.reduce((somme, l) => somme + lignesRepliees(l, taille, 100 - 2 * AIR), 0);
  return 2 * AIR + (lignesDuNom + nombre) * INTERLIGNE * taille;
}

/**
 * La place que la bande demande sous la photo : le texte et ses marges,
 * moins ce qui mord sur la photo.
 * @param {number} lignesDuNom
 * @param {string[]} lignes
 * @param {number} taille
 * @returns {number}
 */
function placeDeLaBande(lignesDuNom, lignes, taille) {
  return hauteurDuTexte(lignesDuNom, lignes, taille) - (AIR + MORSURE * taille);
}

/**
 * Le cadre de la photo sur le flyer, en pixels de l’image d’origine : la
 * forme de celle de South Garden (PHOTO, 4:3), la plus grande possible
 * dans le recadrage choisi dans Sanity (toute l’image sans recadrage),
 * centrée sur le point d’intérêt choisi dans Sanity ; sans point, le haut
 * de l’image (un visage y est plus souvent qu’en bas), au milieu (le
 * client, 15.12.2026 : « c'est important que je puisse croper l'image
 * manuellement au cas où la machine à flyer sort automatiquement un truc
 * mal foutu »). Null si on ne connaît pas les mesures de l’image.
 * @param {Image} image
 * @returns {Cadre | null}
 */
export function cadreDeLaPhoto(image) {
  const zone = image.cadre ?? (image.largeur && image.hauteur ? { x: 0, y: 0, largeur: image.largeur, hauteur: image.hauteur } : null);
  if (!zone || zone.largeur <= 0 || zone.hauteur <= 0) return null;
  const rapport = PHOTO.hauteur / PHOTO.largeur;
  const borne = (/** @type {number} */ v, /** @type {number} */ min, /** @type {number} */ max) => Math.min(Math.max(v, min), max);
  if (zone.hauteur / zone.largeur > rapport) {
    /* Plus haute : toute la largeur, le haut ou autour du point. */
    const hauteur = Math.min(zone.hauteur, Math.round(zone.largeur * rapport));
    const y = image.point ? borne(Math.round(image.point.y - hauteur / 2), zone.y, zone.y + zone.hauteur - hauteur) : zone.y;
    return { x: zone.x, y, largeur: zone.largeur, hauteur };
  }
  /* Plus large : toute la hauteur, le milieu ou autour du point. */
  const largeur = Math.min(zone.largeur, Math.round(zone.hauteur / rapport));
  const centre = image.point ? image.point.x : zone.x + zone.largeur / 2;
  const x = borne(Math.round(centre - largeur / 2), zone.x, zone.x + zone.largeur - largeur);
  return { x, y: zone.y, largeur, hauteur: zone.hauteur };
}

/**
 * Le dixième juste en dessous (10,07 donne 10 ; 10 donne 9,9).
 * @param {number} n
 * @returns {number}
 */
function dixiemeEnDessous(n) {
  return Math.ceil(n * 10 - 1 - 1e-6) / 10;
}

/**
 * Arrondi au centième, vers le bas.
 * @param {number} n
 * @returns {number}
 */
function auCentieme(n) {
  return Math.floor(n * 100 + 1e-9) / 100;
}

/**
 * Ce que la machine fait d’un flyer :
 * - sa forme : toujours 2:3, comme une affiche de film, la photo en haut
 *   en 4:3 (PHOTO, voir cadreDeLaPhoto), comme celle de South Garden ;
 * - les lignes du nom (lignesDuNom) : une s’il tient de bout en bout à 7 %
 *   au moins, sinon deux ou trois (voir leNom) ;
 * - la taille de tout le texte, le nom compris (taille, en pour cent de la
 *   largeur) : celle où le texte s’arrête au-dessus du pied (PIED), sous
 *   la photo ; 83 % de celle où le nom va de bout en bout pour le texte de
 *   South Garden ; jamais plus que de bout en bout, chaque mot tenant
 *   dans la largeur.
 * @param {Image | null} image
 * @param {string} nom             La première ligne, collée au bord de la photo.
 * @param {string[]} lignesBande   Les autres lignes, dessous.
 * @returns {{ format: FormatCase, lignesDuNom: string[], taille: number }}
 */
export function ceQueFaitLaMachine(image, nom, lignesBande) {
  const place = 100 - 2 * AIR;
  const { lignes: lignesDuNom, taille: deBoutEnBout } = leNom(nom);
  const n = lignesDuNom.length;
  let taille = Math.max(
    TAILLE_MIN,
    auCentieme(Math.min(deBoutEnBout * RESPIRATION, place / (plusLongMot(lignesBande) + JEU)))
  );
  const forme = (/** @type {number} */ t) => ({
    format: /** @type {FormatCase} */ ("23"),
    lignesDuNom,
    taille: t,
  });
  if (!image) {
    /* Sans photo, le texte remplit le flyer ; il ne doit pas en sortir. */
    while (taille > TAILLE_MIN && hauteurDuTexte(n, lignesBande, taille) > HAUTEUR) taille = dixiemeEnDessous(taille);
    return forme(taille);
  }

  /* Le vert sous la photo, en 4:3 de toute la largeur : 75 % de la largeur. */
  const sousLaPhoto = HAUTEUR - (100 * PHOTO.hauteur) / PHOTO.largeur;
  /** Le texte, à cette taille, tient-il entre la photo et le pied ? */
  const tient = (/** @type {number} */ t) => placeDeLaBande(n, lignesBande, t) - AIR + PIED <= sousLaPhoto + 1e-9;
  /* Avec beaucoup de lignes, le texte rapetisse pour tenir au-dessus du
     pied (South Garden : 8,35 %, le nom à 83 % de la largeur). Même au
     plus petit (4 %), s’il n’y tient pas, le pied rétrécit. */
  while (taille > TAILLE_MIN && !tient(taille)) taille = Math.max(TAILLE_MIN, dixiemeEnDessous(taille));
  if (!tient(taille)) return forme(TAILLE_MIN);
  /* Le pied bloqué : avec peu de lignes, le texte grandit jusqu’à s’y
     arrêter, le nom jusqu’à aller de bout en bout au plus, chaque mot
     tenant dans la largeur. */
  const plafond = Math.min(deBoutEnBout, auCentieme(place / (plusLongMot(lignesBande) + JEU)));
  for (const pas of [1, 0.1, 0.01])
    while (taille + pas <= plafond + 1e-9 && tient(auCentieme(taille + pas + 1e-6))) taille = auCentieme(taille + pas + 1e-6);
  return forme(taille);
}

/* ---------- Le bord gauche ----------
   Le texte est collé au bord gauche du flyer, « à ras », comme le haut des
   capitales l’est au bord de la photo (le client, 14.12.2026 : « tu arrives
   à justifier le texte à gauche ? le long du bord : comme en haut, à ras
   la ligne »). Chaque lettre garde un peu de blanc à sa gauche (rien pour
   le A ou le V, presque un dixième de la taille pour le 1) : chaque ligne
   recule d’autant, selon sa première lettre (css/flyer.css,
   [data-approche]). En 64es de la taille du texte, mesurés le 14.12.2026
   sur Archivo en graisse 900, capitales. */
/** @type {Readonly<Record<string, number>>} */
const APPROCHE_GAUCHE = Object.freeze({
  A: 0, B: 4, C: 2, D: 4, E: 4, F: 4, G: 2, H: 4, I: 4, J: 1, K: 4, L: 4, M: 4,
  N: 4, O: 2, P: 4, Q: 2, R: 4, S: 2, T: 1, U: 4, V: 1, W: 0, X: 0, Y: 0, Z: 1,
  0: 2, 1: 6, 2: 3, 3: 2, 4: 1, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, "@": 2, "#": 1,
});

/**
 * Le blanc à gauche de la première lettre d’une ligne, en 64es de la
 * taille du texte (0 pour une lettre inconnue).
 * @param {string} ligne
 * @returns {number}
 */
export function approcheGauche(ligne) {
  const premiere = ligne.trimStart().normalize("NFD").charAt(0).toLocaleUpperCase("fr");
  return APPROCHE_GAUCHE[premiere] ?? 0;
}
