// @ts-check
/* Minimum : les boutons du mur de l’accueil, les quatre rubriques et les
   trois réseaux (Instagram, Facebook, YouTube). Des carrés unis, chacun de
   sa couleur (le client, 12.12.2026 : « des carrés unis : jaune, rose,
   rouge et grenat, bleu pour FB et orange/violet pour Insta » ; le
   13.12.2026 : « un carré rouge youtube à gauche qui pointe sur la chaîne
   youtube du minimum directement » ; css/carte.css). Sans rien d’écrit
   dessus depuis le 14.12.2026 (le client : « j’aimerais que les gens
   découvrent par eux-mêmes la fonction cachée de ces carrés, idem pour
   FB, insta, youtube ») : leur nom n’est plus lu qu’aux lecteurs d’écran.
   Et la case Budgette, pour la location de la salle (le client,
   13.12.2026 : « pour la promo des locations tu peux faire une case
   Budgette à gauche et à droite ça nous aidera »). Et l’affiche de Noël
   pour les étudiant·e·s, dans le mur Cinéma (le client, 14.12.2026 : « tu
   peux choisir la couleur de ce flyer de Noël ou mettre les trois comme tu
   veux dans une case sur le site » ; Eliott : « choisis-en un seul »).
   carte.js les dessine, accueil.js les place dans le mur. */

import { RESEAUX } from "./config.js";
import { echapper } from "./format.js";
import { lienChaine } from "./youtube.js";

/** @typedef {import("./types.js").Carte} Carte */

/**
 * Les réseaux, en cases permanentes (demande du client, 09.12.2026) :
 * Instagram et Facebook, un lien vers le compte ; pas de lien tant que le
 * client n’a pas donné l’adresse (config.js). Le titre s’écrit sur la
 * case ; la ligne (le nom du compte) n’est lue qu’aux lecteurs d’écran.
 * YouTube (13.12.2026) : un carré rouge, un simple lien vers la chaîne
 * de Minimum, MinimumNeuch (14.12.2026). L’ancienne case YouTube, avec la fenêtre du live, avait été
 * retirée le 11.12.2026 (Eliott : « enlève ça, ça rime à rien »).
 * @returns {{ instagram: Carte, facebook: Carte, youtube: Carte }}
 */
export function cartesReseaux() {
  /**
   * @param {"instagram" | "facebook"} reseau
   * @param {string} titre
   * @returns {Carte}
   */
  const lienVers = (reseau, titre) => ({
    genre: "reseau",
    id: `reseau-${reseau}`,
    titre,
    lien: RESEAUX[reseau].adresse ?? "",
    image: null,
    ligne: RESEAUX[reseau].compte ?? "",
    etat: "",
    format: "carre",
  });

  /** @type {Carte} */
  const youtube = {
    genre: "reseau",
    id: "reseau-youtube",
    titre: "YouTube",
    lien: lienChaine() ?? "",
    image: null,
    ligne: "la chaîne MinimumNeuch",
    etat: "",
    format: "carre",
  };

  return { instagram: lienVers("instagram", "Instagram"), facebook: lienVers("facebook", "Facebook"), youtube };
}

/**
 * La case Budgette : la location de la salle. Le haut de l’annonce du
 * client (le nom, la bande orange, « Rent your own Private Cinema »), en
 * bande, juste le logo et une marge égale tout autour (le client,
 * 14.12.2026 : « va falloir l’ajuster à l’image, c’est moche comme ça » ;
 * avant, elle était complétée en blanc jusqu’au carré).
 * Elle mène à « Location de la salle », sur la page Infos.
 * @returns {Carte}
 */
export function carteLocation() {
  return {
    genre: "location",
    id: "location-budgette",
    titre: "Budgette",
    lien: "infos/#b-location",
    image: { url: "assets/img/location/budgette-bande-720.webp", alt: "Budgette, Rent your own Private Cinema : louer la salle du Minimum" },
    ligne: "",
    etat: "",
    format: "bande",
  };
}

/** Les images de l’affiche de Noël : la jaune, des trois couleurs que le
    client a envoyées (jaune, rose, vert), la seule qui ne soit pas déjà
    celle d’autre chose sur l’accueil (le rose est celui de la Musique, le
    vert celui des flyers du club). Le blanc autour est rogné, puis
    complété également jusqu’au 2:3 d’une affiche de film. */
const NOEL = "assets/img/promo/noel-etudiants";

/**
 * L’affiche de Noël : « C’est Noël tous les jours au cinéma Minimum
 * Neuchâtel : à tous·tes les étudiant·e·s 10.– la place sur présentation
 * de leur carte » (le client, 14.12.2026). En 2:3, comme une affiche de
 * film, dans le mur Cinéma ; elle mène à la page Cinéma.
 * @returns {Carte}
 */
export function carteNoel() {
  return {
    genre: "promo",
    id: "promo-noel",
    titre: "C’est Noël tous les jours",
    lien: "cinema/",
    image: {
      url: `${NOEL}-720.webp`,
      alt: "C’est Noël tous les jours au cinéma Minimum Neuchâtel : à tous·tes les étudiant·e·s, 10 francs la place sur présentation de leur carte",
    },
    ligne: "",
    etat: "",
    format: "23",
  };
}

/**
 * L’affiche de Noël dans le mur : l’image, en lien.
 * @param {Carte} carte
 * @param {string} lien
 * @param {string} cache    Attributs en plus (copie cachée).
 * @param {string} racine
 * @returns {string}
 */
export function promoHTML(carte, lien, cache, racine) {
  const alt = carte.image?.alt ?? carte.titre;
  return (
    `<a class="carte carte--promo" href="${echapper(lien)}" data-format="${carte.format}"${cache}>` +
    `<img class="carte__image" src="${racine}${NOEL}-720.webp" ` +
    `srcset="${racine}${NOEL}-360.webp 360w, ${racine}${NOEL}-720.webp 720w" ` +
    `sizes="(min-width: 56rem) 25vw, 50vw" width="720" height="1080" alt="${echapper(alt)}" decoding="async"></a>`
  );
}

/**
 * La case Budgette dans le mur : le logo, en bande, en lien.
 * @param {Carte} carte
 * @param {string} lien
 * @param {string} cache    Attributs en plus (copie cachée).
 * @param {string} racine
 * @returns {string}
 */
export function locationHTML(carte, lien, cache, racine) {
  const alt = carte.image?.alt ?? carte.titre;
  return (
    `<a class="carte carte--location" href="${echapper(lien)}" data-format="${carte.format}"${cache}>` +
    `<img class="carte__image" src="${racine}assets/img/location/budgette-bande-720.webp" ` +
    `srcset="${racine}assets/img/location/budgette-bande-360.webp 360w, ${racine}assets/img/location/budgette-bande-720.webp 720w" ` +
    `sizes="(min-width: 56rem) 25vw, 50vw" width="720" height="396" alt="${echapper(alt)}" decoding="async"></a>`
  );
}

/**
 * Le nom d’un bouton du mur, pour les lecteurs d’écran seulement : le
 * carré n’a rien d’écrit dessus (le client, 14.12.2026). Du 11 au
 * 14.12.2026, le nom était écrit en haut du carré (Eliott, 11.12.2026 :
 * « écris le nom du bouton »).
 * @param {string} nom
 * @param {string} [precision]
 * @returns {string}
 */
function nomDuBouton(nom, precision) {
  return `<span class="visuellement-cache">${echapper(nom)}${precision ? ` ${echapper(precision)}` : ""}</span>`;
}

/**
 * Une rubrique dans le mur : un bouton, un carré uni de sa couleur, rien
 * d’écrit dessus, pas de flèche.
 * @param {Carte} carte
 * @param {string} lien
 * @param {string} cache     Attributs en plus (copie cachée).
 * @returns {string}
 */
export function rubriqueHTML(carte, lien, cache) {
  return (
    `<a class="carte carte--rubrique carte--${echapper(carte.id)}" href="${echapper(lien)}" data-format="${carte.format}"${cache}>` +
    `${nomDuBouton(carte.titre)}</a>`
  );
}

/**
 * Instagram, Facebook ou YouTube : un bouton comme ceux des rubriques, un
 * lien vers le compte. Tant que l’adresse manque, la case est là, sans lien.
 * @param {Carte} carte
 * @param {string} lien
 * @param {string} cache
 * @returns {string}
 */
export function reseauHTML(carte, lien, cache) {
  const classes = `carte reseau carte--${echapper(carte.id)}`;
  const nom = nomDuBouton(carte.titre, carte.ligne ? `de Minimum (${carte.ligne})` : "de Minimum");
  if (!carte.lien) return `<div class="${classes}" data-format="${carte.format}"${cache}>${nom}</div>`;
  return `<a class="${classes}" href="${echapper(lien)}" rel="noopener" data-format="${carte.format}"${cache}>${nom}</a>`;
}
