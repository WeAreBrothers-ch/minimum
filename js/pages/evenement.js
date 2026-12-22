// @ts-check
/* Minimum : la page d’un événement du lieu (festival, fête, rencontre…),
   saisi dans « Événements » du Studio. Adresse : evenement/?id=…
   Les mêmes cases que la fiche d’une soirée (css/soiree.css), sans billets
   ni line-up : le titre et ses jours, le visuel entier, les heures en
   grand, le texte, les films reliés, et le lien donné par le cinéma. */

import { GOOGLE_MAPS } from "../config.js";
import { chargerProgramme, filmParId } from "../donnees.js";
import { evenementsVisibles, heuresDeLEvenement, joursDeLEvenement } from "../evenements.js";
import { heureFlyer } from "../flyer-heures.js";
import { echapper, heureCourte, jourLongAvecAnnee } from "../format.js";
import { afficheHTML, afficherErreur, ajusterTitre, appliquerProportions, nommerPage, zoneAremplir } from "./commun.js";
import { lienFilm } from "./film-commun.js";

/** @typedef {import("../types.js").EvenementDuLieu} EvenementDuLieu */
/** @typedef {import("../types.js").Programme} Programme */

/**
 * @param {EvenementDuLieu} e
 * @param {string} racine
 * @returns {string}
 */
function teteHTML(e, racine) {
  const genre = e.genre ? `<p class="evenement__genre">${echapper(e.genre)}</p>` : "";
  return (
    `<header class="detail__tete">` +
    `<a class="soiree__retour" href="${echapper(racine)}agenda/"><span class="visuellement-cache">Retour à l’agenda</span></a>` +
    `<h1 class="page__titre"><span class="masque"><span>${echapper(e.titre)}</span></span></h1>` +
    `<div class="soiree__lignes"><p class="soiree__jour">${echapper(joursDeLEvenement(e))}</p>${genre}</div></header>`
  );
}

/**
 * Début, fin, puis l’adresse, qui ouvre le plan.
 * @param {EvenementDuLieu} e
 * @returns {string}
 */
function reperesHTML(e) {
  /** @type {Array<[string, string | null]>} */
  const lignes = [["Début", e.heureDebut], ["Fin", e.heureFin]];
  const cases = lignes
    .map(([terme, heure]) =>
      heure ? `<div class="soiree__repere"><dt>${terme}</dt><dd>${echapper(heureFlyer(heure))}</dd></div>` : ""
    )
    .join("");
  return (
    `<div class="soiree__reperes">${cases ? `<dl class="soiree__faits">${cases}</dl>` : ""}` +
    `<a class="soiree__lieu" href="${GOOGLE_MAPS.lien}" rel="noopener">` +
    `<span class="soiree__lieu-valeur">Quai Philippe&#8209;Godet&nbsp;20, 2000&nbsp;Neuchâtel</span></a></div>`
  );
}

/**
 * Le texte, les dates, les films, le lien.
 * @param {EvenementDuLieu} e
 * @param {Programme} programme
 * @param {string} racine
 * @returns {string}
 */
function suiteHTML(e, programme, racine) {
  const texte = [e.resume, ...e.texte].filter((t) => t !== null).map((t) => `<p class="soiree__texte">${echapper(t)}</p>`);
  const dates = e.dates
    .filter((d) => d.date >= programme.aujourdhui)
    .map((d) => [jourLongAvecAnnee(d.date), d.heure ? heureCourte(d.heure) : null, d.lieu].filter(Boolean).join(", "));
  const films = e.films.map((id) => filmParId(programme, id)).filter((f) => f !== undefined);
  return (
    texte.join("") +
    (dates.length ? `<p class="soiree__texte">${dates.map(echapper).join("<br>")}</p>` : "") +
    films
      .map((f) => `<a class="soiree__reseau" href="${echapper(lienFilm(racine, f.id))}">${echapper(f.titre)}</a>`)
      .join("") +
    (e.lien
      ? `<a class="soiree__reseau evenement__lien" href="${echapper(e.lien.url)}" target="_blank" rel="noopener">` +
        `${echapper(e.lien.source)}<span class="visuellement-cache"> (nouvel onglet)</span></a>`
      : "")
  );
}

/**
 * @param {EvenementDuLieu} e
 * @param {Programme} programme
 * @param {string} racine
 * @returns {string}
 */
function ficheHTML(e, programme, racine) {
  const suite = suiteHTML(e, programme, racine);
  const image = e.visuel;
  const enLargeur = (image?.largeur ?? 0) > 0 && (image?.largeur ?? 0) >= (image?.hauteur ?? Infinity);
  return (
    `<article class="detail detail--soiree detail--evenement${enLargeur ? " detail--paysage" : ""}">` +
    teteHTML(e, racine) +
    `<div class="detail__affiche">${afficheHTML(image, e.titre, { detail: true, tailles: "(min-width: 56rem) 50vw, 100vw" })}</div>` +
    reperesHTML(e) +
    (suite ? `<section class="soiree__suite">${suite}</section>` : "") +
    `</article>`
  );
}

/** @param {HTMLElement} zone @param {string} racine */
function introuvable(zone, racine) {
  nommerPage("Événement introuvable, Minimum Neuchâtel", "Cet événement n’est pas, ou plus, au programme de Minimum.");
  zone.innerHTML =
    `<h1 class="page__titre">Événement introuvable</h1><p class="page__intro">Cet événement n’est pas, ou plus, au programme.</p>` +
    `<p class="page__intro"><a href="${echapper(racine)}agenda/">Voir l’agenda</a></p>`;
}

/**
 * Remplit la page de l’événement demandé dans l’adresse.
 * @returns {() => void} Débranche la page.
 */
export function initEvenement() {
  const fin = new AbortController();
  const zone = zoneAremplir();
  if (!zone) return () => fin.abort();
  const racine = document.body.dataset.racine ?? "../";
  const id = new URLSearchParams(location.search).get("id") ?? "";
  chargerProgramme()
    .then((programme) => {
      if (fin.signal.aborted) return;
      const e = evenementsVisibles(programme).find((v) => v.id === id);
      if (!e) return introuvable(zone, racine);
      const quand = [joursDeLEvenement(e), heuresDeLEvenement(e)].filter(Boolean).join(", ");
      nommerPage(`${e.titre}, ${quand} : Minimum Neuchâtel`, `${e.titre} à Minimum, Neuchâtel. ${quand}.`);
      zone.innerHTML = ficheHTML(e, programme, racine);
      appliquerProportions(zone);
      ajusterTitre(zone, fin.signal);
    })
    .catch((/** @type {unknown} */ erreur) => afficherErreur(zone, erreur));
  return () => fin.abort();
}
