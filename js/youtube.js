// @ts-check
/* Minimum : la chaîne YouTube de la radio, et le lecteur d’un live. Le
   même pour « À revoir » (page Musique) et pour la case YouTube du mur
   (demande du client, 09.12.2026 : « la fenêtre de streaming YouTube,
   rouge, dans une des cases »). Toujours le lecteur « sans cookie » : c’est le seul que la
   politique de sécurité du site laisse entrer (.htaccess, frame-src). */

import { CHAINE_YOUTUBE } from "./config.js";
import { lireVideo } from "./pages/bande-annonce.js";

/** @typedef {import("./types.js").Emission} Emission */

/** L’identifiant d’une chaîne YouTube : « UC » et 22 caractères. */
const ID_CHAINE = /^UC[A-Za-z0-9_-]{22}$/;

/** @returns {string | null} */
export function idChaine() {
  return CHAINE_YOUTUBE && ID_CHAINE.test(CHAINE_YOUTUBE) ? CHAINE_YOUTUBE : null;
}

/** @returns {string | null} */
export function lienChaine() {
  const id = idChaine();
  return id ? `https://www.youtube.com/channel/${id}` : null;
}

/**
 * Le lecteur d’un live mis en ligne (sa vidéo YouTube), ou null.
 * @param {Emission} e
 * @returns {string | null}
 */
export function lecteurDe(e) {
  const video = e.video ? lireVideo(e.video) : null;
  return video && video.fournisseur === "YouTube" ? video.lecteur : null;
}

/**
 * Le lecteur du live en cours : la chaîne en direct, sinon la vidéo du
 * live ; null tant qu’on n’a ni l’une ni l’autre.
 * @param {Emission} live
 * @returns {string | null}
 */
export function lecteurDuDirect(live) {
  const id = idChaine();
  return id ? `https://www.youtube-nocookie.com/embed/live_stream?channel=${id}&playsinline=1` : lecteurDe(live);
}
