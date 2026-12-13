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

   La machine fait donc, pour toutes les photos :
     la photo entière, à sa forme, en haut, jamais rognée ;
     dessous, la bande de couleur, avec tout le texte ; sa première ligne
     est à cheval sur le bas de la photo (la morsure) ;
     le flyer est carré si la photo et le texte y tiennent : une photo bien
     plus large que haute (le client, 09.12.2026 : « si l’image est en
     paysage, […] un carré en rajoutant une bande en bas de l’image avec le
     texte »), le texte rapetissant un peu au besoin, jamais sous 4,5 % de
     la largeur ; sinon en 2:3, la forme d’une affiche de film : la bande
     complète alors le format. Une photo trop haute pour laisser
     sa place au texte, même en 2:3 (une photo en hauteur), rapetisse, sans
     être rognée : elle reste calée en haut à gauche, la bande l’entoure à
     droite et dessous.
   Sans photo, la bande fait tout le flyer, en 2:3.

   Avant (du 09 au 13.12.2026), une photo en hauteur remplissait le flyer,
   le texte écrit dessus, et la bande d’un flyer carré passait sur le bas
   d’une photo carrée ou en 4:3 : la photo de South Garden en perdait le
   bas (« on dirait qu’ils présentent des cartons à chaussures »).

   Ici, on prévoit la hauteur du texte pour choisir la forme : le mur de
   l’accueil doit connaître la hauteur de chaque case (data-format).
   css/flyer.css fait la mise en page avec les mêmes mesures ; si la
   prévision se trompe un peu, c’est la photo qui rapetisse, jamais le
   texte qui est coupé. Tout le texte du flyer est à une seule taille (le
   client, 12.12.2026), sans couper un mot : on mesure le plus long mot de
   tout le texte (taillePourLeNom) ; data-em le dit à css/flyer.css, qui en
   tire la taille. Un flyer carré peut demander plus petit : data-em monte
   alors d’autant. */

/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").FormatCase} FormatCase */

/** La hauteur d’une case du mur, en largeurs, selon sa forme. Un carré,
    c’est un onglet ou un réseau, un carré uni de sa couleur (le client,
    12.12.2026 : « entrecoupé de carrés unis »), toute la largeur de la
    colonne comme les autres cases, ou un flyer carré ; 2:3, une affiche de
    film, ou un flyer en 2:3.
    @type {Readonly<Record<FormatCase, number>>} */
export const PROPORTIONS = Object.freeze({ carre: 1, "23": 1.5 });

/* Les mesures du texte, en pour cent de la largeur du flyer (cqi dans
   css/flyer.css) ; elles doivent rester les mêmes des deux côtés. */
/** La marge autour du texte (--air). */
const AIR = 4;
/** La taille du texte, au plus (7cqi). */
const TAILLE_MAX = 7;
/** L’interligne (line-height du texte). */
const INTERLIGNE = 1.05;
/** L’écart le plus petit entre le haut et le bas de la bande, en tailles de texte (gap). */
const ECART = 0.6;
/** De combien le haut du texte monte sur la photo, en tailles de texte, en plus de la marge (--morsure). */
const MORSURE = 0.5;
/** Une espace, en cadratins. */
const ESPACE = 0.25;
/** Le data-em le plus grand d’un flyer carré, quand son texte rapetisse pour
    y tenir : un texte à 4,5 % de la largeur du flyer. Plus petit, le
    flyer passe en 2:3. */
const EM_CARRE_MAX = 20;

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
 * La largeur du plus long mot du texte, en cadratins entiers (arrondie
 * au-dessus) : tout le texte prend la plus grande taille où ce mot tient
 * dans la largeur (css/flyer.css, data-em). Un attribut et non un style :
 * la politique de sécurité du site (.htaccess) refuse les attributs style.
 * @param {string} texte
 * @returns {number}
 */
export function taillePourLeNom(texte) {
  return Math.ceil(Math.max(...texte.split(/\s+/).map(largeurDuMot), 1));
}

/**
 * La taille du texte, en pour cent de la largeur du flyer, pour un data-em :
 * celle de css/flyer.css (--taille-texte).
 * @param {number} em
 * @returns {number}
 */
function tailleDuTexte(em) {
  return Math.min(TAILLE_MAX, (100 - 2 * AIR) / (em + 0.25));
}

/**
 * Combien de lignes fait une ligne du flyer à cette taille, une fois
 * repliée dans la largeur (un mot n’est jamais coupé).
 * @param {string} ligne
 * @param {number} taille
 * @returns {number}
 */
function lignesRepliees(ligne, taille) {
  const largeur = (100 - 2 * AIR) / taille;
  let nombre = 1;
  let courante = 0;
  for (const mot of ligne.split(/\s+/).filter(Boolean)) {
    const l = largeurDuMot(mot);
    if (courante > 0 && courante + ESPACE + l > largeur) {
      nombre += 1;
      courante = l;
    } else {
      courante += (courante > 0 ? ESPACE : 0) + l;
    }
  }
  return nombre;
}

/**
 * La place que la bande demande sous la photo (texte et marges, moins ce
 * qui mord sur la photo), en pour cent de la largeur du flyer.
 * @param {string[]} lignes  Toutes les lignes du flyer, du nom au prix.
 * @param {number} em        Le data-em du flyer.
 * @returns {number}
 */
function placeDeLaBande(lignes, em) {
  const taille = tailleDuTexte(em);
  const nombre = lignes.reduce((somme, l) => somme + lignesRepliees(l, taille), 0);
  const texte = 2 * AIR + nombre * INTERLIGNE * taille + ECART * taille;
  return texte - (AIR + MORSURE * taille);
}

/**
 * La hauteur de la photo pour une largeur, ou 1 si on ne la connaît pas.
 * @param {Image} image
 * @returns {number}
 */
function rapportDe(image) {
  return image.largeur && image.hauteur ? image.hauteur / image.largeur : 1;
}

/**
 * Ce que la machine fait d’un flyer : sa forme (carré si la photo, entière
 * et de toute la largeur, et le texte y tiennent ; sinon 2:3, comme une
 * affiche de film ; sans photo, 2:3), la taille de son texte (data-em), et
 * la part de la largeur que garde la photo (1 : toute la largeur ; moins :
 * elle a rapetissé pour laisser sa place au texte).
 * @param {Image | null} image
 * @param {string[]} lignes  Toutes les lignes du flyer, du nom au prix.
 * @returns {{ format: FormatCase, em: number, largeur: number }}
 */
export function ceQueFaitLaMachine(image, lignes) {
  const em = taillePourLeNom(lignes.join(" "));
  if (!image) return { format: "23", em, largeur: 1 };
  const photo = rapportDe(image) * 100;
  /* Carré, si le texte y tient, à sa taille ou un peu plus petit. */
  for (let plus = em; plus <= Math.max(em, EM_CARRE_MAX); plus++) {
    if (photo + placeDeLaBande(lignes, plus) <= 100 * PROPORTIONS.carre) return { format: "carre", em: plus, largeur: 1 };
  }
  const hauteurPossible = 100 * PROPORTIONS["23"] - placeDeLaBande(lignes, em);
  return { format: "23", em, largeur: Math.min(1, hauteurPossible / photo) };
}

/**
 * La forme du flyer : la colonne du mur lui donne sa hauteur (data-format).
 * @param {Image | null} image
 * @param {string[]} lignes  Toutes les lignes du flyer, du nom au prix.
 * @returns {FormatCase}
 */
export function formatDuFlyer(image, lignes) {
  return ceQueFaitLaMachine(image, lignes).format;
}
