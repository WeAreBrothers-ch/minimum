// @ts-check
/* Minimum : le jour et les heures, tels que les écrit un flyer
   (« VENDREDI 18 », « DÉCEMBRE », « 2026 », « 18H00–21H00 »), et tels que les lit un
   lecteur d’écran (« 18 h – 21 h »). */

import { jourLong } from "./format.js";

/**
 * « 2026-12-18 » → « vendredi 18 décembre 2026 » (en capitales sur le flyer).
 * @param {string} iso
 * @returns {string}
 */
export function dateLongueFlyer(iso) {
  return `${jourLong(iso)} ${iso.slice(0, 4)}`;
}

/**
 * Le jour et la date, sur trois lignes du flyer : « vendredi 18 »,
 * « décembre », « 2026 » (le client, 14.12.2026 : « mets le 18 après
 * vendredi et le décembre à la ligne, et 2026 à la ligne »). Avant :
 * « vendredi », « 18 décembre 2026 ».
 * @param {string} iso
 * @returns {[string, string, string]}
 */
export function jourEtDateFlyer(iso) {
  const [jour = "", numero = "", mois = "", annee = ""] = dateLongueFlyer(iso).split(" ");
  return [`${jour} ${numero}`, mois, annee];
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

/**
 * « 18 h – 21 h », pour les lecteurs d’écran.
 * @param {string} heure
 * @param {string | null} fin
 * @returns {string}
 */
export function heuresLues(heure, fin) {
  const lire = (/** @type {string} */ h) => {
    const [heures = "", minutes = ""] = h.split(":");
    return minutes === "00" ? `${Number(heures)} h` : `${Number(heures)} h ${minutes}`;
  };
  return fin ? `${lire(heure)} – ${lire(fin)}` : lire(heure);
}
