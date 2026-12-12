// @ts-check
/* Minimum : la forme d’un flyer (js/flyer.js), et sa place dans le mur.

   - La machine suit la forme de la photo (« modèle analogique » du
     client, 09.12.2026, renvoyé par Eliott le 12.12.2026 : « si l’image
     est en portrait, on écrit dessus ; si l’image est carrée, on met une
     bande de couleur avec le texte dessus ») :
       en hauteur (plus haute que 6:7)  pas d’aplat : tout le texte sur la
                                       photo, qui garde sa forme de
                                       portrait, entière jusqu’au 2:3 ;
       carrée (de 0,87 à 6:7)          tout le texte sur l’aplat vert, en
                                       haut ; la photo dessous, sans rien ;
       en largeur (sous 0,87)          l’aplat vert en haut avec le nom, le
                                       reste sur la photo, comme avant.
     (Eliott, le 12.12.2026 au soir : « pour portrait fais comme il a
     demandé, pour paysage tu laisses comme c’est, et pour carré tu fais
     comme il a demandé ».)
     L’aplat vert (le client, 12.12.2026 : « pas le rose, essaie avec le
     vert et des grands aplats ») est juste haut comme son texte (Eliott,
     le même jour : « trop épaisse, trop d’espace inutile »). La photo est
     entière : « il ne faut pas la croper davantage » (le client). Seule
     une photo plus large que 16:9 perd un peu de ses côtés, et une photo
     plus haute que 2:3 un peu de son haut et de son bas : le flyer ne
     dépasse pas le format d’une affiche. css/flyer.css fait la mise en
     page ; dans le mur, colonne.js mesure chaque flyer.
   - Tout le texte du flyer est à une seule taille (le client, 12.12.2026),
     sans couper un mot : on mesure le plus long mot de tout le texte
     (taillePourLeNom), css/flyer.css en tire la taille. */

/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").FormatCase} FormatCase */
/** Ce que le flyer fait de la photo : entière, ou un peu rognée sur les côtés, ou en haut et en bas. @typedef {"entiere" | "cotes" | "hauteur"} Cadrage */
/** La forme de la photo, qui décide de la mise en page : en hauteur, tout le texte dessus ; carrée, tout le texte sur l’aplat ; en largeur, l’aplat avec le nom et le reste dessus. @typedef {"hauteur" | "carree" | "largeur"} FormePhoto */

/** La hauteur d’une case du mur, en largeurs, selon sa forme. Un carré,
    c’est un onglet ou un réseau, un carré uni de sa couleur (le client,
    12.12.2026 : « entrecoupé de carrés unis »), toute la largeur de la
    colonne comme les autres cases (Eliott, le même jour : « il faut que
    ça ait la même taille que les autres cases, mais juste en carré ») ;
    2:3, une
    affiche de film ou un flyer sans photo. Un flyer avec photo a la hauteur
    de son texte et de sa photo : le mur la mesure (colonne.js) ; 1,25 n’est
    qu’une estimation, pour tirer au sort la place des onglets (accueil.js).
    @type {Readonly<Record<FormatCase, number>>} */
export const PROPORTIONS = Object.freeze({ carre: 1, "23": 1.5, flyer: 1.25 });

/** Les formes de photo (hauteur pour une largeur). Sous l’aplat, une
    photo reste entière de 16:9 à 6:7 ; plus haute que 6:7, c’est une
    photo en hauteur, et elle reste entière jusqu’au 2:3 d’une affiche. Entre 0,87 et 6:7, on la dit carrée (le
    texte de la page machine), sous 0,87 en largeur. Les mêmes que
    .flyer__image, dans css/flyer.css. */
const PHOTO_LARGE = 9 / 16;
const PHOTO_HAUTE = 7 / 6;
const PORTRAIT_MAX = 3 / 2;
const CARREE_MIN = 0.87;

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
 * La forme de la photo. Sans ses mesures, on ne sait pas : l’aplat, où le
 * texte ne cache rien de la photo.
 * @param {Image} image
 * @returns {FormePhoto}
 */
export function formeDeLaPhoto(image) {
  if (!image.largeur || !image.hauteur) return "carree";
  const rapport = image.hauteur / image.largeur;
  if (rapport > PHOTO_HAUTE) return "hauteur";
  return rapport < CARREE_MIN ? "largeur" : "carree";
}

/**
 * Ce que le flyer fait de cette photo. Sans ses mesures, la page la montre
 * comme une photo en 2:3 (flyer.js), sous l’aplat.
 * @param {Image} image
 * @returns {Cadrage}
 */
export function cadrageDe(image) {
  const rapport = (image.hauteur ?? 720) / (image.largeur ?? 480);
  if (rapport < PHOTO_LARGE) return "cotes";
  const max = formeDeLaPhoto(image) === "hauteur" ? PORTRAIT_MAX : PHOTO_HAUTE;
  return rapport > max ? "hauteur" : "entiere";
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
