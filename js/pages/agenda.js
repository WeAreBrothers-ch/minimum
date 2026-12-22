// @ts-check
/* Minimum : l’agenda, tout ce qui se passe à Minimum (simplifié le
   26.11.2026 : « le client aime les choses simples »).

   Une semaine à la fois (une semaine chargée ferait sinon une page sans
   fin) : « Cette semaine », puis « Avant » et « Après » pour la précédente
   et la suivante ; les semaines vides sont sautées. Dans la semaine, une liste
   jour par jour : le jour en titre, puis une ligne par rendez-vous (l’heure,
   le titre, un petit carré de la couleur de son monde). Toute la ligne mène
   à la fiche. Toute la semaine d’un coup, sur téléphone comme sur
   ordinateur, chaque jour écrit de la même manière, sur deux lignes : son
   nom, puis sa date (le client, 13.12.2026 : « je n’aime pas trop la
   mention JOUR SUIVANT, je préfère que les dates soient toutes
   mentionnées de la même manière : sur deux lignes ; un film peut passer
   X fois par semaine, ça change chaque semaine ») ; plus de jour à la
   fois sur téléphone, ni de cases des sept jours. Au-dessus, trois
   filtres : Tout, Cinéma, Musique (les lives de la radio font partie de
   la musique). Un jour où le cinéma est fermé (vacances, travaux, posés
   dans la Planification) s’annonce dans la journée, avec le cinéma :
   « Cinéma fermé — Fermé pour travaux », sans heure ni lien (le client,
   14.12.2026 : « le cinéma est fermé pour travaux : comment l’annoncer ? »).
   Une projection privée a sa ligne, à son heure, avec le cinéma, sans lien
   (le client, 15.12.2026 : « il faut encore que cette info apparaisse dans
   l’agenda général »). */

import { chargerProgramme, filmParId } from "../donnees.js";
import { datesDansLAgenda, evenementsVisibles, sousEvenement } from "../evenements.js";
import { decalerDate, echapper, heureCourte, jourCourt, jourLongMajuscule, lireDate } from "../format.js";
import { afficherErreur, zoneAremplir } from "./commun.js";
import { lienFilm } from "./film-commun.js";

/** Les jours fermés qui ne sont qu'un vœu : le libellé fait le titre. */
const VOEUX = ["Joyeux Noël", "Bonne année"];

/** @typedef {import("../types.js").Programme} Programme */

/** @typedef {"cinema" | "musique"} Monde */
/** @typedef {"tout" | Monde} Filtre */

/**
 * @typedef {Object} Rendez
 * @property {string} date
 * @property {string} heure
 * @property {string} titre
 * @property {string} sous     Une ligne de plus : réalisation, horaires, live.
 * @property {string} lien     Vide pour un jour de fermeture ou une projection privée : la ligne ne mène nulle part.
 * @property {boolean} [voeu] Un jour fermé qui n’est qu’un vœu (« Joyeux Noël », « Bonne année ») : titre en noir.
 * @property {Monde} monde
 */

/** @type {Record<Monde, string>} */
const NOMS = { cinema: "Cinéma", musique: "Musique" };

/**
 * La ligne d’un live à venir : « Set+stream, 18 h – 21 h, Entrée libre »
 * quand le flyer les donne ; rien sinon (plus de « Live sur YouTube »,
 * 10.12.2026).
 * @param {import("../types.js").Emission} e
 * @returns {string}
 */
function sousLive(e) {
  const heures = e.fin ? `${heureCourte(e.heure)} – ${heureCourte(e.fin)}` : null;
  const parties = [e.formule ?? null, heures, e.entree ?? null].filter(Boolean);
  return parties.join(", ");
}

/**
 * La ligne d’une soirée : « 23 h – 4 h, 2 passages », ou, quand le flyer
 * le dit, « 18 h – 21 h, Entrée libre ».
 * @param {import("../types.js").Soiree} s
 * @returns {string}
 */
function sousSoiree(s) {
  const heures = `${heureCourte(s.heure)}${s.fin ? ` – ${heureCourte(s.fin)}` : ""}`;
  const passages = s.lineUp.length > 1 ? `${s.lineUp.length} passages` : null;
  return [heures, s.entree ?? passages].filter(Boolean).join(", ");
}

/**
 * Tous les rendez-vous à partir d’aujourd’hui, dans l’ordre.
 * @param {Programme} programme
 * @returns {Rendez[]}
 */
function rendezVous(programme) {
  /** @type {Rendez[]} */
  const liste = [];
  for (const s of programme.seances) {
    const film = filmParId(programme, s.filmId);
    if (!film) continue;
    const etat = s.etat === "complet" ? "Complet" : s.etat === "annule" ? "Annulée" : "";
    liste.push({
      date: s.date,
      heure: s.heure,
      titre: film.titre,
      sous: etat || `${film.realisation}, ${film.version}`,
      lien: lienFilm("", film.id, s.id),
      monde: "cinema",
    });
  }
  for (const s of programme.soirees) {
    liste.push({
      date: s.date,
      heure: s.heure,
      titre: s.titre,
      sous: sousSoiree(s),
      lien: `soiree/?id=${encodeURIComponent(s.id)}`,
      monde: "musique",
    });
  }
  /* Un événement du lieu : avec le cinéma s’il est relié à des films, sinon
     avec la musique, comme sur l’accueil. */
  for (const e of evenementsVisibles(programme)) {
    for (const d of datesDansLAgenda(e, programme.aujourdhui)) {
      liste.push({
        date: d.date,
        heure: d.heure ?? "",
        titre: e.titre,
        sous: sousEvenement(e, d),
        lien: `evenement/?id=${encodeURIComponent(e.id)}`,
        monde: e.films.length > 0 ? "cinema" : "musique",
      });
    }
  }
  for (const e of programme.emissions) {
    liste.push({
      date: e.date,
      heure: e.heure,
      titre: e.titre,
      sous: sousLive(e),
      lien: `musique/#${e.id}`,
      monde: "musique",
    });
  }
  /* Un vœu (« Joyeux Noël », « Bonne année ») s'écrit seul, en grand, sans
     « Cinéma fermé » (le client, 21.12.2026). */
  for (const f of programme.fermetures) {
    const voeu = VOEUX.includes(f.libelle);
    liste.push({ date: f.date, heure: "", titre: voeu ? f.libelle : "Cinéma fermé", sous: voeu ? "" : f.libelle, lien: "", monde: "cinema", voeu });
  }
  /* Une projection privée : la salle est prise, rien à voir ni à acheter.
     Le Club se nomme ; la salle de cinéma va de soi. */
  for (const p of programme.privees) {
    const sous = p.salle === "Club" ? "Club" : "";
    liste.push({ date: p.date, heure: p.heure, titre: p.libelle, sous, lien: "", monde: "cinema" });
  }
  return liste
    .filter((r) => r.date >= programme.aujourdhui)
    .sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure));
}

/**
 * Une ligne : l’heure, le titre et sa ligne, le carré du monde.
 * @param {Rendez} r
 * @param {string} racine
 * @returns {string}
 */
function ligneHTML(r, racine) {
  /* Un jour de fermeture ou une projection privée n’est pas un lien : une
     ligne simple (sans heure pour un jour fermé). */
  const ouverture = r.lien
    ? `<a class="rdv rdv--${r.monde}" href="${echapper(racine + r.lien)}">`
    : `<div class="rdv rdv--${r.monde} rdv--ferme${r.voeu ? " rdv--voeu" : ""}">`;
  const fermeture = r.lien ? "</a>" : "</div>";
  return (
    `<li>${ouverture}` +
    `<span class="rdv__heure">${r.heure ? heureCourte(r.heure).replace(" ", "\u00a0") : ""}</span>` +
    `<span class="rdv__texte"><span class="rdv__titre">${echapper(r.titre)}</span>` +
    (r.sous ? `<span class="rdv__sous">${echapper(r.sous)}</span>` : "") +
    `</span>` +
    `<span class="rdv__monde" title="${NOMS[r.monde]}"><span class="visuellement-cache">${NOMS[r.monde]}</span></span>${fermeture}</li>`
  );
}

/**
 * @param {Filtre} filtre
 * @returns {string}
 */
function filtresHTML(filtre) {
  /** @type {Filtre[]} */
  const filtres = ["tout", "cinema", "musique"];
  return (
    `<div class="filtres filtres--3" role="group" aria-label="Afficher">` +
    filtres
      .map(
        (f) =>
          `<button type="button" class="filtre filtre--${f}" data-filtre="${f}" aria-pressed="${f === filtre}">` +
          `${f === "tout" ? "Tout" : NOMS[f]}</button>`
      )
      .join("") +
    `</div>`
  );
}

/**
 * Le rang de la semaine d’une date : 0 pour les sept jours à partir
 * d’aujourd’hui, 1 pour les sept suivants…
 * @param {string} date
 * @param {string} aujourdhui
 */
function semaineDe(date, aujourdhui) {
  const jours = Math.round((lireDate(date).getTime() - lireDate(aujourdhui).getTime()) / 86_400_000);
  return Math.floor(jours / 7);
}

/**
 * « 11 nov. » : le jour et le mois, sans le nom du jour.
 * @param {string} date
 */
function jourMois(date) {
  return jourCourt(date).replace(/^\S+\u00a0/, "");
}

/**
 * La semaine affichée, et de quoi passer à la précédente et à la suivante.
 * @param {number} rang
 * @param {number | undefined} avant
 * @param {number | undefined} apres
 * @param {string} aujourdhui
 * @returns {string}
 */
function semaineHTML(rang, avant, apres, aujourdhui) {
  const debut = decalerDate(aujourdhui, rang * 7);
  const fin = decalerDate(debut, 6);
  const nom = rang === 0 ? "Cette semaine" : rang === 1 ? "Semaine prochaine" : `Dans ${rang} semaines`;
  /* Des mots, pas de flèches (demande du client, 09.12.2026). « data-pas »
     retrouve le même bouton une fois la semaine redessinée. */
  /** @param {number | undefined} cible @param {"avant" | "apres"} pas @param {string} mot @param {string} precision */
  const bouton = (cible, pas, mot, precision) =>
    `<button type="button" class="semaine__pas" data-pas="${pas}" data-semaine="${cible ?? ""}"${cible === undefined ? " disabled" : ""}>` +
    `${mot}<span class="visuellement-cache"> (${precision})</span></button>`;
  return (
    `<div class="semaine">` +
    bouton(avant, "avant", "Avant", "semaine précédente") +
    `<p class="semaine__nom" aria-live="polite"><b>${nom}</b><span>${echapper(`${jourMois(debut)} – ${jourMois(fin)}`)}</span></p>` +
    bouton(apres, "apres", "Après", "semaine suivante") +
    `</div>`
  );
}

/**
 * Un jour : son nom, puis sa date, en titre, puis ses rendez-vous.
 * @param {string} jour
 * @param {Rendez[]} liste
 * @param {string} aujourdhui
 * @param {string} racine
 * @returns {string}
 */
function jourHTML(jour, liste, aujourdhui, racine) {
  const [nom = "", ...date] = jourLongMajuscule(jour).split(" ");
  const auj = jour === aujourdhui;
  return (
    `<section class="journee${auj ? " journee--auj" : ""}" aria-label="${echapper(jourLongMajuscule(jour))}">` +
    `<h2 class="journee__tete"><span class="journee__nom">${auj ? "Aujourd’hui" : echapper(nom)}</span>` +
    `<span class="journee__date">${echapper(date.join("\u00a0"))}</span></h2>` +
    `<ul class="rdvs">${liste.map((r) => ligneHTML(r, racine)).join("")}</ul></section>`
  );
}

/**
 * Remplit la page Agenda.
 * @returns {() => void}
 */
export function initAgenda() {
  const zone = zoneAremplir();
  if (!zone) return () => {};
  const racine = document.body.dataset.racine ?? "";
  /** @type {(e: MouseEvent) => void} */
  let auClic = () => {};

  chargerProgramme()
    .then((programme) => {
      const tous = rendezVous(programme);
      if (tous.length === 0) {
        zone.innerHTML = '<p class="page__vide">Rien d’annoncé pour l’instant.</p>';
        return;
      }
      const aujourdhui = programme.aujourdhui;
      /** @type {Filtre} */
      let filtre = "tout";
      let semaine = 0;

      const dessiner = () => {
        const liste = filtre === "tout" ? tous : tous.filter((r) => r.monde === filtre);
        /* Les semaines qui ont quelque chose ; on reste sur la sienne si elle en a. */
        const semaines = [...new Set(liste.map((r) => semaineDe(r.date, aujourdhui)))].sort((a, b) => a - b);
        if (!semaines.includes(semaine)) semaine = semaines.find((n) => n > semaine) ?? semaines.at(-1) ?? 0;
        const rang = semaines.indexOf(semaine);
        const cette = liste.filter((r) => semaineDe(r.date, aujourdhui) === semaine);
        const jours = [...new Set(cette.map((r) => r.date))];
        zone.innerHTML =
          `<div class="agenda" data-filtre="${filtre}">` +
          filtresHTML(filtre) +
          semaineHTML(semaine, semaines[rang - 1], semaines[rang + 1], aujourdhui) +
          jours.map((j) => jourHTML(j, cette.filter((r) => r.date === j), aujourdhui, racine)).join("") +
          `</div>`;
      };

      auClic = (e) => {
        const cible = e.target instanceof Element ? e.target : null;
        const bouton = cible?.closest("[data-filtre], [data-semaine]");
        if (!(bouton instanceof HTMLElement)) return;
        let selecteur = "";
        if (bouton.dataset.filtre) {
          filtre = /** @type {Filtre} */ (bouton.dataset.filtre);
          selecteur = `.filtre[data-filtre="${filtre}"]`;
        } else if (bouton.dataset.semaine) {
          semaine = Number(bouton.dataset.semaine);
          selecteur = bouton.dataset.pas ? `.semaine__pas[data-pas="${bouton.dataset.pas}"]` : "";
        } else return;
        dessiner();
        const actif = selecteur ? zone.querySelector(selecteur) : null;
        /* Le bouton est éteint (première ou dernière semaine) : on garde la
           main sur l’autre. */
        const repli = zone.querySelector(".semaine__pas:not([disabled])");
        if (actif instanceof HTMLButtonElement && !actif.disabled) actif.focus({ preventScroll: true });
        else if (repli instanceof HTMLElement && bouton.dataset.semaine) repli.focus({ preventScroll: true });
        /* Autre semaine : on remonte voir le début de la liste. */
        if (bouton.dataset.semaine) {
          zone.querySelector(".semaine")?.scrollIntoView({ block: "nearest" });
        }
      };
      zone.addEventListener("click", auClic);
      dessiner();
    })
    .catch((/** @type {unknown} */ erreur) => afficherErreur(zone, erreur));

  return () => zone.removeEventListener("click", auClic);
}
