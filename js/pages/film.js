// @ts-check
/* Minimum : la fiche d’un film. Tout ce qu’on sait du film, ses séances,
   et la caisse pour prendre un billet. Adresse : film/?id=…[&seance=…][#billets]

   Une grille de cases jointes d’un trait, alignée sur celle du site
   (detail-grille.css). Toute la case du titre ramène à la page Cinéma.
   Téléphone :                      Ordinateur (quatre colonnes) :
     ┌───────────────┐                ┌──────────────────────────┬────────┐
     │ TITRE         │                │ TITRE                     │BILLETS │
     ├───────────────┤                │                           │ (vert) │
     │ BILLETS (vert)│                ├───────┬───────┬───────────┴────────┤
     ├───────┬───────┤                │AFFICHE│repères│ synopsis           │
     │AFFICHE│repères│                │       │       │ bande-annonce      │
     ├───────┴───────┤                ├───────┴───────┴────────────────────┤
     │ SÉANCES       │                │ SÉANCES                            │
     │ synopsis…     │                └────────────────────────────────────┘
     └───────────────┘
   Un clic sur Billets ou sur une séance ouvre la caisse (panneau.js). */

import { caisseHTML, seancesHTML } from "../billetterie/panneau-html.js";
import { monterPanneau } from "../billetterie/panneau.js";
import { chargerProgrammeComplet, estAnnonce, filmParId, seancesAVenir } from "../donnees.js";
import { duree, echapper, heureCourte, jourCourt, jourLong, jourLongAvecAnnee, jourLongMajuscule } from "../format.js";
import { bandeAnnonceHTML } from "./bande-annonce.js";
import { afficheHTML, afficherErreur, allerALAncre, appliquerProportions, nommerPage, zoneAremplir } from "./commun.js";
import { caseBilletsHTML, faitsHTML } from "./detail-cases.js";
import { liensHTML, photosHTML } from "./film-commun.js";

/** @typedef {import("../types.js").Film} Film */
/** @typedef {import("../types.js").Seance} Seance */
/** @typedef {import("../types.js").Programme} Programme */
/** @typedef {import("../billetterie/panneau-html.js").OptionsPanneau} OptionsPanneau */

const ETATS = /** @type {const} */ ({ complet: "Complet", annule: "Annulée" });

/**
 * La première (ou l’avant-première) du film, si elle est encore à venir.
 * @param {Film} film
 * @param {string} aujourdhui
 */
function projectionAVenir(film, aujourdhui) {
  const p = film.projection;
  return p && (!p.date || p.date >= aujourdhui) ? p : null;
}

/**
 * Ce que la tête de la fiche dit de la première et de l’invité·e, comme le
 * cinéma le veut (21.12.2026) : « Première en présence de … », puis le jour
 * et l’heure en dessous, ensemble (plus d’invité·e d’un côté et de jour
 * tout en bas de l’autre).
 * @param {Film} film
 * @param {Programme} programme
 * @returns {{ titre: string, quand: string } | null}
 */
function rendezVous(film, programme) {
  const projection = projectionAVenir(film, programme.aujourdhui);
  const invite = film.presence;
  if (!projection && !invite) return null;
  const memeJour = Boolean(projection && (!film.presenceJour || film.presenceJour === projection.date));
  const titre = projection
    ? memeJour && invite
      ? `${projection.nom} en présence de ${invite}`
      : projection.nom
    : `En présence de ${invite}`;
  const jour = projection ? projection.date : film.presenceJour;
  const seance = jour ? seancesAVenir(programme, film.id).find((s) => s.date === jour) : undefined;
  const heure = (projection && projection.heure) || seance?.heure || null;
  const quand = jour ? `${jourLongAvecAnnee(jour)}${heure ? `, ${heureCourte(heure)}` : ""}` : "";
  const suite =
    projection && invite && !memeJour
      ? ` · En présence de ${invite}${film.presenceJour ? `, ${jourLong(film.presenceJour)}` : ""}`
      : "";
  return { titre: titre + suite, quand };
}

/**
 * @param {Film} film
 * @param {Programme} programme
 * @returns {string}
 */
function presenceHTML(film, programme) {
  const rdv = rendezVous(film, programme);
  if (!rdv) return "";
  return (
    `<p class="detail__mention">${echapper(rdv.titre)}</p>` +
    (rdv.quand ? `<p class="detail__mention">${echapper(rdv.quand)}</p>` : "")
  );
}

/**
 * La case du titre : le film, qui l’a fait, s’il est à l’affiche.
 * Plus de « Tous les films » au-dessus (le cinéma, 15.12.2026 : « tu veux
 * pas mettre juste cinéma ou rien du tout ? ») : toute la case ramène à la
 * page Cinéma, comme celle d’une soirée ramène à la page Musique.
 * @param {Film} film
 * @param {Programme} programme
 * @param {OptionsPanneau} options
 * @returns {string}
 */
function teteHTML(film, programme, options) {
  const racine = document.body.dataset.racine ?? "";
  /* Comme sur le mur et la page Cinéma (js/donnees.js) : annoncé, même avec ses séances, jusqu’à sa sortie. */
  const projection = projectionAVenir(film, programme.aujourdhui);
  const etat = projection
    ? projection.nom
    : estAnnonce(film, programme.aujourdhui)
    ? film.sortie
      ? `Sortie le ${jourLong(film.sortie)}`
      : "Prochainement"
    : options.choix.length
      ? "À l’affiche"
      : "Pas de séance prévue";
  return (
    `<header class="detail__tete">` +
    `<a class="detail__retour" href="${echapper(racine)}cinema/"><span class="visuellement-cache">Retour à la page Cinéma</span></a>` +
    `<h1 class="page__titre"><span class="masque"><span>${echapper(film.titre)}</span></span></h1>` +
    (film.titreOriginal ? `<p class="detail__original">${echapper(film.titreOriginal)}</p>` : "") +
    `<p class="detail__ligne">Un film de ${echapper(film.realisation)}</p>` +
    `<p class="detail__etat"><span class="pastille pastille--etat">${echapper(etat)}</span>` +
    (film.mention ? `<span class="detail__mention">${echapper(film.mention)}</span>` : "") +
    `</p>${presenceHTML(film, programme)}</header>`
  );
}

/**
 * Ce qu’on lit dans la case Billets quand rien ne s’achète en ligne.
 * @param {OptionsPanneau} options
 * @returns {string}
 */
function sansVente(options) {
  if (options.choix.length === 0) return "Pas encore en vente";
  if (options.choix.every((c) => c.indisponible !== null)) return "Plus de billets en ligne";
  return "À la buvette, 15 minutes avant la séance";
}

/**
 * La case du texte : synopsis, interprètes, bande-annonce et liens.
 * La bande-annonce et les liens vont d’un bord à l’autre de la case.
 * @param {Film} film
 * @returns {string}
 */
function texteHTML(film) {
  return (
    `<div class="detail__texte"><div class="detail__colle"><p class="detail__bloc detail__resume">${echapper(film.resume)}</p>` +
    (film.avec ? `<p class="detail__bloc detail__avec"><span class="detail__terme">Avec</span> ${echapper(film.avec)}</p>` : "") +
    bandeAnnonceHTML(film.bandeAnnonce, film.titre) +
    liensHTML(film.liens) +
    `</div></div>`
  );
}

/**
 * @param {Film} film
 * @param {Programme} programme
 * @param {OptionsPanneau} options
 * @returns {string}
 */
function ficheHTML(film, programme, options) {
  const vide = estAnnonce(film, programme.aujourdhui)
    ? "Les séances seront annoncées ici."
    : "Pas de séance prévue pour l’instant.";
  return (
    `<article class="detail">${teteHTML(film, programme, options)}${caseBilletsHTML(options, sansVente(options))}` +
    `<div class="detail__affiche">${afficheHTML(film.affiche, film.titre, { detail: true })}</div>` +
    faitsHTML([
      ["Durée", duree(film.duree)],
      ["Version", film.version],
      ["Âge", film.age],
      ["Genre", film.genre],
      ["Année", String(film.annee)],
      ["Pays", film.pays],
    ]) +
    `${seancesHTML(options, vide)}${texteHTML(film)}${photosHTML(film.photos)}</article>` +
    caisseHTML(options)
  );
}

/**
 * La séance de la première dit « Première en présence de … » ; l’invité·e
 * d’un autre jour, « En présence de … ».
 * @param {Film} film
 * @param {string} date
 * @param {string} aujourdhui
 * @returns {string | null}
 */
function mentionDeLaSeance(film, date, aujourdhui) {
  const projection = projectionAVenir(film, aujourdhui);
  const invite = film.presence && (!film.presenceJour || film.presenceJour === date) ? film.presence : null;
  if (projection && projection.date === date) return invite ? `${projection.nom} en présence de ${invite}` : projection.nom;
  return invite && film.presenceJour === date ? `En présence de ${invite}` : null;
}

/**
 * @param {Film} film
 * @param {Seance[]} seances
 * @param {Programme} programme
 * @returns {OptionsPanneau}
 */
function optionsAchat(film, seances, programme) {
  return {
    genre: "seance",
    titre: film.titre,
    choix: seances.map((s) => ({
      id: s.id,
      jour: jourLongMajuscule(s.date),
      court: jourCourt(s.date),
      heure: heureCourte(s.heure),
      indisponible: s.etat ? ETATS[s.etat] : null,
      mention: mentionDeLaSeance(film, s.date, programme.aujourdhui),
    })),
    choisi: new URLSearchParams(location.search).get("seance"),
    tarifs: programme.tarifsCinema,
  };
}

/** @param {HTMLElement} zone */
function introuvable(zone) {
  const racine = document.body.dataset.racine ?? "";
  nommerPage("Film introuvable, Minimum Neuchâtel", "Ce film n’est pas au programme du cinéma Minimum.");
  zone.innerHTML =
    `<h1 class="page__titre">Film introuvable</h1><p class="page__intro">Ce film n’est pas, ou plus, au programme.</p>` +
    `<p class="page__intro"><a href="${racine}cinema/">Voir les films à l’affiche</a></p>`;
}

/**
 * Remplit la fiche du film demandé dans l’adresse.
 * @returns {() => void} Débranche la page.
 */
export function initFilm() {
  const fin = new AbortController();
  const zone = zoneAremplir();
  if (!zone) return () => fin.abort();
  const id = new URLSearchParams(location.search).get("id") ?? "";
  chargerProgrammeComplet()
    .then((programme) => {
      if (fin.signal.aborted) return;
      const film = filmParId(programme, id);
      if (!film) return introuvable(zone);
      const options = optionsAchat(film, seancesAVenir(programme, film.id), programme);
      nommerPage(
        `${film.titre} : séances et billets, Minimum Neuchâtel`,
        `${film.titre}, de ${film.realisation} (${film.pays}, ${film.annee}). Séances et billets au cinéma Minimum, à Neuchâtel.`
      );
      zone.innerHTML = ficheHTML(film, programme, options);
      appliquerProportions(zone);
      monterPanneau(zone, options, fin.signal);
      allerALAncre();
    })
    .catch((/** @type {unknown} */ erreur) => afficherErreur(zone, erreur));
  return () => fin.abort();
}
