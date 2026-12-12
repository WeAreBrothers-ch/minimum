// @ts-check
/* Minimum : la forme d’un flyer (js/flyer.js), et sa place dans le mur.

   - Le flyer a la forme d’une affiche de film, 2:3, partout (Eliott,
     12.12.2026 : « les cases musique doivent avoir la même taille que
     celles du cinéma, toutes »).
   - La machine suit la forme de la photo, comme le client l’a demandé
     (« modèle analogique », 09.12.2026 : « si l’image est en portrait, on
     écrit dessus ; si l’image est carrée, on met une bande de couleur avec
     le texte » ; le 11.12.2026 : « il ne faut pas le croper davantage :
     la machine complète le format original en ajoutant une bande ».
     Eliott, le 12.12.2026 au soir : « mets la barre de couleur en bas,
     fais tout comme il a demandé ») :
       en hauteur (plus haute que 6:7)  pas de bande : la photo remplit le
                                       flyer, tout le texte dessus, en bas ;
       carrée (de 0,87 à 6:7),         la photo entière en haut, la bande
       en largeur (sous 0,87)          verte en bas avec tout le texte, qui
                                       complète le 2:3.
     css/flyer.css fait la mise en page.
   - Tout le texte du flyer est à une seule taille (le client, 12.12.2026),
     sans couper un mot : on mesure le plus long mot de tout le texte
     (taillePourLeNom), css/flyer.css en tire la taille. */

/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").FormatCase} FormatCase */
/** Ce que le flyer fait de la photo : entière, ou un peu rognée sur les côtés, ou en haut et en bas. @typedef {"entiere" | "cotes" | "hauteur"} Cadrage */
/** La forme de la photo, qui décide de la mise en page : en hauteur, tout le texte dessus ; carrée ou en largeur, la photo entière et la bande en bas avec le texte. @typedef {"hauteur" | "carree" | "largeur"} FormePhoto */

/** La hauteur d’une case du mur, en largeurs, selon sa forme. Un carré,
    c’est un onglet ou un réseau, un carré uni de sa couleur (le client,
    12.12.2026 : « entrecoupé de carrés unis »), toute la largeur de la
    colonne comme les autres cases (Eliott, le même jour : « il faut que
    ça ait la même taille que les autres cases, mais juste en carré ») ;
    2:3, une affiche de film ou un flyer, avec ou sans photo : toutes les
    cases musique ont la taille de celles du cinéma (Eliott, 12.12.2026).
    @type {Readonly<Record<FormatCase, number>>} */
export const PROPORTIONS = Object.freeze({ carre: 1, "23": 1.5 });

/** Les formes de photo (hauteur pour une largeur). Plus haute que 6:7,
    c’est une photo en hauteur : elle remplit le flyer, entière si elle est
    juste en 2:3. Entre 0,87 et 6:7, on la dit carrée, sous 0,87 en
    largeur (le texte de la page machine) : toutes deux restent entières
    au-dessus de la bande. */
const PHOTO_HAUTE = 7 / 6;
const PORTRAIT = 3 / 2;
const CARREE_MIN = 0.87;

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
 * Ce que le flyer fait de cette photo. Carrée ou en largeur, elle reste
 * entière au-dessus de la bande (sauf un texte trop long pour la place qui
 * reste : css/flyer.css). En hauteur, elle remplit le flyer : moins haute
 * qu’une affiche, elle perd un peu de ses côtés ; plus haute, un peu en
 * haut et en bas. Sans ses mesures, on la compte en 2:3.
 * @param {Image} image
 * @returns {Cadrage}
 */
export function cadrageDe(image) {
  if (formeDeLaPhoto(image) !== "hauteur") return "entiere";
  const rapport = (image.hauteur ?? 720) / (image.largeur ?? 480);
  if (Math.abs(rapport - PORTRAIT) < 0.02) return "entiere";
  return rapport < PORTRAIT ? "cotes" : "hauteur";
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
