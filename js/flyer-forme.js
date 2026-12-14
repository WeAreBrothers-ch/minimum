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

   Le soir du 13.12.2026, le client veut « que les flyers aient la même
   taille que les images de cinéma » : plus de flyer carré, tous en 2:3.

   Revu le 14.12.2026 (le client, sur le flyer de South Garden : « il faut
   que tu fasses les caractères plus grands : SOUTH GARDEN doit prendre
   toute la largeur : la première ligne en blanc mord toujours dans
   l’image du haut (entièrement ou à moitié : à voir ce qui graphiquement
   est plus agréable à l’œil) » ; « l’idée est d’éviter ce grand espace
   vert entre l’écriture du haut et celle du bas »).

   La machine fait donc, pour toutes les photos :
     la photo entière, à sa forme, en haut, jamais rognée ;
     dessous, la bande de couleur, avec tout le texte ; le nom en premier,
     en blanc, de toute la largeur : le bord de la photo coupe le haut de
     ses lettres, comme le titre du Temps que le client a donné en modèle
     (Eliott, 14.12.2026 : « le titre des flyers doit couper l’image comme
     sur cet exemple, pas directement sur l’image ») ; le reste en noir ;
     tout le texte à une seule taille, la plus grande où le nom tient sur
     une ligne (un nom trop long passe à la ligne) : la bande se remplit,
     sans grand vide entre le haut et le bas ;
     le flyer est toujours en 2:3, la forme d’une affiche de film, comme
     les affiches des films à côté de lui : la bande complète le format.
     Une photo trop haute pour laisser sa place au texte (une photo en
     hauteur) rapetisse, sans être rognée : elle reste calée en haut à
     gauche, la bande l’entoure à droite et dessous.
   Sans photo, la bande fait tout le flyer, le nom en noir en haut.

   Du 13 au 14.12.2026, tout le texte était en noir, à 7 % de la largeur au
   plus ; sa première ligne était à cheval sur le bas de la photo, à
   mi-hauteur. Le matin du 14.12.2026, quelques heures, le nom était en
   blanc entièrement sur la photo.

   Du 09 au 13.12.2026, une photo bien plus large que haute faisait un
   flyer carré (le client, 09.12.2026 : « si l’image est en paysage, […]
   un carré en rajoutant une bande en bas de l’image avec le texte ») :
   sur le mur et la page Musique, il était plus petit que les affiches.

   Avant (du 09 au 13.12.2026), une photo en hauteur remplissait le flyer,
   le texte écrit dessus, et la bande d’un flyer carré passait sur le bas
   d’une photo carrée ou en 4:3 : la photo de South Garden en perdait le
   bas (« on dirait qu’ils présentent des cartons à chaussures »).

   Ici, on calcule la taille du texte et la part de la largeur que garde la
   photo ; js/flyer.js les écrit sur le flyer (data-taille-*, data-photo-*)
   et css/flyer.css fait la mise en page avec les mêmes mesures. Si la
   prévision se trompe un peu, c’est la photo qui rapetisse, jamais le
   texte qui est coupé. */

/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").FormatCase} FormatCase */

/** La hauteur d’une case du mur, en largeurs, selon sa forme. Un carré,
    c’est un onglet ou un réseau, un carré uni de sa couleur (le client,
    12.12.2026 : « entrecoupé de carrés unis »), toute la largeur de la
    colonne comme les autres cases ; 2:3, une affiche de film, ou un flyer.
    @type {Readonly<Record<FormatCase, number>>} */
export const PROPORTIONS = Object.freeze({ carre: 1, "23": 1.5 });

/* Les mesures du texte, en pour cent de la largeur du flyer (cqi dans
   css/flyer.css) ; elles doivent rester les mêmes des deux côtés. */
/** La marge autour du texte (--air). */
const AIR = 4;
/** La taille du texte, au plus. */
const TAILLE_MAX = 11;
/** En dessous de cette taille, le nom ne tient plus sur une ligne : il
    passe à la ligne, à la taille de son plus long mot. */
const TAILLE_UNE_LIGNE = 7;
/** Au moins (0,5625 rem dans css/flyer.css, sur une colonne de 9 rem). */
const TAILLE_MIN = 4;
/** L’interligne (line-height du texte). */
const INTERLIGNE = 1.05;
/** L’écart le plus petit entre le haut et le bas de la bande, en tailles de texte (gap). */
const ECART = 0.6;
/** Où le bord de la photo coupe la première ligne, depuis le haut de la
    ligne, en tailles de texte (--morsure) : au quart du haut des
    capitales (elles vont de 0,16 à 0,86 dans une ligne de 1,05, mesuré le
    14.12.2026), comme le titre du Temps que le client a donné en modèle. */
const MORSURE = 0.34;
/** Une espace, en cadratins. */
const ESPACE = 0.25;
/** Ce qu’on laisse en plus au bout d’une ligne qui doit tenir, en
    cadratins : la table ci-dessous est juste à 1 % près (mesurée de
    nouveau le 14.12.2026 : « SOUTH GARDEN » fait 9,09 cadratins, la table
    en compte 9,12). */
const JEU = 0.1;
/** La hauteur du flyer, en largeurs (2:3). */
const HAUTEUR = 100 * PROPORTIONS["23"];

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
 * La place que la bande demande sous la photo (texte et marges, moins ce
 * qui mord sur la photo), en pour cent de la largeur du flyer. La bande a
 * toute la largeur du flyer.
 * @param {string[]} lignes  Toutes les lignes du flyer, du nom au prix.
 * @param {number} taille
 * @returns {number}
 */
function placeDeLaBande(lignes, taille) {
  const nombre = lignes.reduce((somme, l) => somme + lignesRepliees(l, taille, 100 - 2 * AIR), 0);
  return 2 * AIR + nombre * INTERLIGNE * taille + ECART * taille - (AIR + MORSURE * taille);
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
 * Arrondi au dixième, vers le bas.
 * @param {number} n
 * @returns {number}
 */
function auDixieme(n) {
  return Math.floor(n * 10 + 1e-9) / 10;
}

/**
 * Ce que la machine fait d’un flyer :
 * - sa forme : toujours 2:3, comme une affiche de film ;
 * - la taille de tout son texte, en pour cent de sa largeur (taille) : au
 *   plus celle où le nom, sur une ligne, prend toute la largeur (le
 *   client, 14.12.2026 : « SOUTH GARDEN doit prendre toute la largeur »),
 *   et où chaque mot tient dans la largeur, tant que la photo n’y perd
 *   rien (voir plus bas) ; un nom trop long pour une ligne passe à la
 *   ligne (nomSurUneLigne : false), à 7 % au plus ;
 * - la part de la largeur que garde la photo (largeur ; 1 : toute ; moins :
 *   elle a rapetissé pour laisser sa place à la bande).
 * @param {Image | null} image
 * @param {string} nom             La première ligne, à cheval sur le bas de la photo.
 * @param {string[]} lignesBande   Les autres lignes, dessous.
 * @returns {{ format: FormatCase, taille: number, largeur: number, nomSurUneLigne: boolean }}
 */
export function ceQueFaitLaMachine(image, nom, lignesBande) {
  const place = 100 - 2 * AIR;
  const toutes = [nom, ...lignesBande];
  const auPlus = Math.min(TAILLE_MAX, place / (plusLongMot(toutes) + JEU));
  const enLigne = place / (largeurDeLaLigne(nom) + JEU);
  const nomSurUneLigne = enLigne >= TAILLE_UNE_LIGNE;
  let taille = Math.max(TAILLE_MIN, auDixieme(Math.min(auPlus, nomSurUneLigne ? enLigne : TAILLE_UNE_LIGNE)));
  if (!image) return { format: "23", taille, largeur: 1, nomSurUneLigne };

  const photo = rapportDe(image) * 100;
  /** La part de la largeur que garde la photo, avec ce texte. */
  const partDeLaPhoto = (/** @type {number} */ t) => Math.min(1, (HAUTEUR - placeDeLaBande(toutes, t)) / photo);
  /* Le texte ne grandit que dans le vert qui resterait vide : la photo
     garde au moins la place qu’elle avait avec le texte à 7 % (le flyer du
     13.12.2026). Une photo en 4:3 ou plus large garde toute la largeur ;
     sans ça, avec quelques lignes de plus (« DJ collective »,
     « Neuchâtel »), elle fondait à la moitié de la largeur. */
  const plancher = Math.min(taille, TAILLE_UNE_LIGNE);
  const cible = partDeLaPhoto(plancher) - 1e-9;
  while (taille > plancher && partDeLaPhoto(taille) < cible) taille = auDixieme(taille - 0.1);
  return { format: "23", taille, largeur: Math.max(0.2, partDeLaPhoto(taille)), nomSurUneLigne };
}
