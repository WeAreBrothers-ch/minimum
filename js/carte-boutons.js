// @ts-check
/* Minimum : les boutons du mur de l’accueil, les quatre rubriques et les
   trois réseaux (Instagram, Facebook, YouTube). Des carrés unis, chacun de
   sa couleur, leur nom écrit dessus (le client, 12.12.2026 : « des carrés
   unis : jaune, rose, rouge et grenat, bleu pour FB et orange/violet pour
   Insta » ; le 13.12.2026 : « un carré rouge youtube à gauche qui pointe
   sur la chaîne youtube du minimum directement » ; css/carte.css).
   carte.js les place dans le mur. */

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
 * de la radio. L’ancienne case YouTube, avec la fenêtre du live, avait été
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
    ligne: "la radio, @radiominimum",
    etat: "",
    format: "carre",
  };

  return { instagram: lienVers("instagram", "Instagram"), facebook: lienVers("facebook", "Facebook"), youtube };
}

/**
 * Le nom écrit sur un bouton du mur (Eliott, 11.12.2026 : « écris le nom
 * du bouton »), et ce qu’en entendent en plus les lecteurs d’écran.
 * @param {string} nom
 * @param {string} [precision]
 * @returns {string}
 */
function nomDuBouton(nom, precision) {
  const lu = precision ? `<span class="visuellement-cache"> ${echapper(precision)}</span>` : "";
  return `<span class="carte__nom">${echapper(nom)}</span>${lu}`;
}

/**
 * Une rubrique dans le mur : un bouton, un carré uni de sa couleur, son
 * nom dessus, pas de flèche.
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
