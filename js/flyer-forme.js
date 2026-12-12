// @ts-check
/* Minimum : la forme d’un flyer (js/flyer.js), et sa place dans le mur.

   - La forme suit la photo et le texte (demandes du client, 09 et
     11.12.2026). En haut, un grand aplat vert, au moins moitié moins haut
     que le flyer n’est large (le client, 12.12.2026 : « pas le rose,
     essaie avec le vert et des grands aplats ») ; il grandit si le texte
     est long. La photo est dessous, entière : « il ne faut pas la croper davantage,
     la machine complète le format original en ajoutant une bande » (le
     client). Seule une photo plus large que 16:9 perd un peu de ses
     côtés, et une photo plus haute que 6:7 un peu de son haut et de son
     bas : le flyer ne dépasse pas le 2:3 d’une affiche. css/flyer.css fait
     la mise en page ; dans le mur, colonne.js mesure chaque flyer.
   - Tout le texte du flyer est à une seule taille (le client, 12.12.2026),
     sans couper un mot : on mesure le plus long mot de tout le texte
     (taillePourLeNom), css/flyer.css en tire la taille. */

/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").FormatCase} FormatCase */
/** Ce que le flyer fait de la photo : entière, ou un peu rognée sur les côtés, ou en haut et en bas. @typedef {"entiere" | "cotes" | "hauteur"} Cadrage */

/** La hauteur d’une case du mur, en largeurs, selon sa forme. Un carré,
    c’est un onglet ou un réseau, un carré uni de sa couleur (le client,
    12.12.2026 : « entrecoupé de carrés unis ») ; 2:3, une
    affiche de film ou un flyer sans photo. Un flyer avec photo a la hauteur
    de son texte et de sa photo : le mur la mesure (colonne.js) ; 1,25 n’est
    qu’une estimation, pour tirer au sort la place des onglets (accueil.js).
    @type {Readonly<Record<FormatCase, number>>} */
export const PROPORTIONS = Object.freeze({ carre: 1, "23": 1.5, flyer: 1.25 });

/** La photo d’un flyer reste entière entre ces deux formes (hauteur pour
    une largeur) : de 16:9 à 6:7. Les mêmes que .flyer__image, dans
    css/flyer.css. */
const PHOTO_LARGE = 9 / 16;
const PHOTO_HAUTE = 7 / 6;

/**
 * La forme d’une case de flyer dans le mur : à mesurer s’il a une photo ;
 * sans photo, 2:3, le format d’une affiche.
 * @param {Image | null} image
 * @returns {FormatCase}
 */
export function formatDuFlyer(image) {
  return image ? "flyer" : "23";
}

/**
 * Ce que le flyer fait de cette photo. Sans ses mesures, la page la montre
 * comme une photo en 2:3 (flyer.js).
 * @param {Image} image
 * @returns {Cadrage}
 */
export function cadrageDe(image) {
  const rapport = (image.hauteur ?? 720) / (image.largeur ?? 480);
  if (rapport < PHOTO_LARGE) return "cotes";
  return rapport > PHOTO_HAUTE ? "hauteur" : "entiere";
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
