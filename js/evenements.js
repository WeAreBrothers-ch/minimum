// @ts-check
/* Minimum : les événements du lieu (« Événements » dans le Studio), à
   quelles dates ils ont lieu et comment on l’écrit. Partagé par l’accueil,
   l’agenda et la page de l’événement.

   Le cinéma, 22.12.2026, pour HOLD UP : « j’aimerais bien pouvoir préciser
   les heures : heure de début (14h00) / heure de fin (05h00) », et
   l’événement « n’apparaît pas sur la page d’accueil » : jusque-là, le site
   ne lisait pas les événements du tout. */

import { decalerDate, heureCourte, jourLong, jourLongAvecAnnee } from "./format.js";

/** @typedef {import("./types.js").EvenementDuLieu} EvenementDuLieu */
/** @typedef {import("./types.js").DateDEvenement} DateDEvenement */
/** @typedef {import("./types.js").Programme} Programme */

/**
 * Une seule nuit : de 14h00 à 5h00 du matin. Le dernier jour est alors le
 * même que le premier, ou le lendemain ; l’événement s’écrit à la date où il
 * commence, comme une soirée du club.
 * @param {EvenementDuLieu} e
 * @returns {boolean}
 */
function uneNuit(e) {
  return (
    e.heureDebut !== null && e.heureFin !== null && e.heureFin <= e.heureDebut &&
    e.dateFin === decalerDate(e.dateDebut, 1)
  );
}

/**
 * Se tient-il en une fois (un jour, ou une nuit) ?
 * @param {EvenementDuLieu} e
 * @returns {boolean}
 */
function enUneFois(e) {
  return e.dateFin === null || e.dateFin === e.dateDebut || uneNuit(e);
}

/**
 * Les événements pas encore finis, du plus proche au plus lointain. Sans
 * dernier jour, il reste jusqu’à ce qu’on le supprime, comme le dit le Studio.
 * @param {Programme} programme
 * @returns {EvenementDuLieu[]}
 */
export function evenementsVisibles(programme) {
  return programme.evenements.filter((e) => e.dateFin === null || e.dateFin >= programme.aujourdhui);
}

/**
 * « 14h00 – 5h00 », « 14h00 », ou rien.
 * @param {EvenementDuLieu} e
 * @returns {string}
 */
export function heuresDeLEvenement(e) {
  if (!e.heureDebut) return e.heureFin ? `Jusqu’à ${heureCourte(e.heureFin)}` : "";
  /* Insécable autour du tiret : les heures ne se coupent pas. */
  return `${heureCourte(e.heureDebut)}${e.heureFin ? `\u00a0–\u2060\u00a0${heureCourte(e.heureFin)}` : ""}`;
}

/**
 * « Samedi 30 janvier 2027 », ou « Du samedi 19 au… » pour plusieurs jours.
 * @param {EvenementDuLieu} e
 * @returns {string}
 */
export function joursDeLEvenement(e) {
  if (enUneFois(e)) return jourLongAvecAnnee(e.dateDebut);
  const fin = jourLongAvecAnnee(e.dateFin ?? e.dateDebut);
  return `Du ${jourLong(e.dateDebut)} au ${fin.charAt(0).toLowerCase()}${fin.slice(1)}`;
}

/**
 * Ses dates dans l’agenda : celles notées dans « Les dates », sinon son
 * premier jour (ou aujourd’hui, s’il dure encore).
 * @param {EvenementDuLieu} e
 * @param {string} aujourdhui
 * @returns {DateDEvenement[]}
 */
export function datesDansLAgenda(e, aujourdhui) {
  if (e.dates.length > 0) return e.dates;
  const enCours = !enUneFois(e) && e.dateDebut < aujourdhui && (e.dateFin ?? "") >= aujourdhui;
  return [{ date: enCours ? aujourdhui : e.dateDebut, heure: e.heureDebut, lieu: null }];
}

/**
 * La ligne de l’agenda, sous le titre : « 14h00 – 5h00 », ou la période.
 * @param {EvenementDuLieu} e
 * @param {DateDEvenement} date
 * @returns {string}
 */
export function sousEvenement(e, date) {
  if (e.dates.length > 0) return date.lieu ?? "";
  return enUneFois(e) ? heuresDeLEvenement(e) : joursDeLEvenement(e);
}
