// @ts-check
/* Minimum : la page Musique. Les soirées du club et les lives de la radio
   sur une seule page (revu le 26.11.2026 : « une seule page pour la
   musique, mais vraiment clean »).

   - Au programme (le titre n’est plus écrit, le client, 13.12.2026 : « ça
     ne sert à rien » ; seuls les lecteurs d’écran l’entendent) : soirées
     et lives ensemble, dans l’ordre des dates,
     chacun en flyer (js/flyer.js), sans cadre (revu le 11.12.2026).
     Une soirée mène à sa fiche (line-up,
     billets), un live à la chaîne YouTube. Les flyers sont accrochés côte
     à côte, comme dans un magasin de posters (revu le 09.12.2026), tous
     en 2:3 comme une affiche (12.12.2026) ; une rangée incomplète est
     centrée. Sur téléphone, un seul par rangée (12.12.2026).
   - À revoir : les lives passés dont la vidéo est en ligne ; un toucher sur
     la ligne ouvre le lecteur en haut de la page, la vidéo et à côté
     l’artiste, le jour et le lien vers la chaîne.

   Le direct n’est dit nulle part ici (revu le 10.12.2026, « sinon c’est
   redondant ») ; la case rouge YouTube de l’accueil, qui le montrait, est
   retirée le 11.12.2026. Le live en cours reste dans le programme, à sa
   date, comme les autres.

   Le lecteur YouTube est celui « sans cookie » ; le son ne part jamais
   tout seul. */

import { chargerProgramme } from "../donnees.js";
import { echapper, heureCourte, jourCourt, jourLongMajuscule } from "../format.js";
import { couleursDesFlyers, flyerHTML, flyerSoireeHTML } from "../flyer.js";
import { lecteurDe, lienChaine } from "../youtube.js";
import { afficherErreur, zoneAremplir } from "./commun.js";

/** @typedef {import("../types.js").Emission} Emission */
/** @typedef {import("../types.js").Programme} Programme */
/** @typedef {import("../types.js").Soiree} Soiree */
/** @typedef {import("../flyer.js").ReglagesFlyer} ReglagesFlyer */

/**
 * La vidéo d’un live passé.
 * @param {Emission} live
 * @returns {string}
 */
function videoHTML(live) {
  const source = lecteurDe(live);
  if (!source) return "";
  return (
    `<iframe class="live__video" src="${echapper(source)}" title="${echapper(`À revoir : ${live.titre}`)}" ` +
    `allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen ` +
    `referrerpolicy="strict-origin-when-cross-origin"></iframe>`
  );
}

/**
 * La case à côté du lecteur : « À revoir », l’artiste, le jour, et le lien
 * vers la chaîne.
 * @param {Emission} live
 * @returns {string}
 */
function infosHTML(live) {
  const lien = lienChaine();
  return (
    `<span class="live__etat">À revoir</span>` +
    `<p class="live__titre">${echapper(live.titre)}</p>` +
    `<p class="live__quand">${echapper(jourLongMajuscule(live.date))}, ${heureCourte(live.heure)}</p>` +
    (lien ? `<a class="live__chaine" href="${echapper(lien)}" rel="noopener">La chaîne YouTube</a>` : "")
  );
}

/**
 * Le lecteur, en haut de la page : un live à revoir.
 * @param {Emission} live
 * @returns {string}
 */
function lecteurHTML(live) {
  return (
    `<section class="live" aria-label="À revoir">` +
    `<div class="live__ecran">${videoHTML(live)}</div>` +
    `<div class="live__infos">${infosHTML(live)}</div></section>`
  );
}

/** La largeur d’un flyer : une colonne sur quatre, sur deux, ou toute la page (programme.css). */
const TAILLES = "(min-width: 56rem) 25vw, (min-width: 40rem) 50vw, 100vw";

/**
 * Au programme : soirées et lives, dans l’ordre des dates, chacun en flyer,
 * vert ou rose à tour de rôle (couleursDesFlyers) ; la page met le noir
 * entre les flyers.
 * @param {Soiree[]} soirees
 * @param {Emission[]} lives
 * @param {string} racine
 * @returns {string}
 */
function programmeHTML(soirees, lives, racine) {
  /** @type {Array<{ cle: string, id: string, html: (reglages: Omit<ReglagesFlyer, "lien">) => string }>} */
  const cases = [];
  const chaineYT = lienChaine();
  for (const s of soirees) {
    const lien = `${racine}soiree/?id=${encodeURIComponent(s.id)}`;
    cases.push({ cle: s.date + s.heure, id: s.id, html: (reglages) => flyerSoireeHTML(s, racine, { lien, ...reglages }) });
  }
  for (const e of lives) {
    const lien = chaineYT ?? `#${e.id}`;
    cases.push({ cle: e.date + e.heure, id: e.id, html: (reglages) => flyerHTML(e, racine, { lien, ...reglages }) });
  }
  if (cases.length === 0) return `<p class="page__vide">Aucune date annoncée pour l’instant.</p>`;
  cases.sort((a, b) => a.cle.localeCompare(b.cle) || a.id.localeCompare(b.id));
  const couleurs = couleursDesFlyers([...soirees, ...lives]);
  return (
    `<section class="programme" aria-labelledby="au-programme"><h2 class="visuellement-cache" id="au-programme">Au programme</h2>` +
    `<ul class="flyers">${cases
      .map(
        (c, i) =>
          `<li id="${echapper(c.id)}">` +
          c.html({ prioritaire: i < 4, tailles: TAILLES, couleur: couleurs.get(c.id) ?? "vert" }) +
          `</li>`
      )
      .join("")}</ul></section>`
  );
}

/**
 * À revoir : une ligne par live passé dont la vidéo est en ligne.
 * @param {Emission[]} liste
 * @returns {string}
 */
function revoirHTML(liste) {
  if (liste.length === 0) return "";
  const lignes = liste
    .map(
      (e) =>
        `<li id="${echapper(e.id)}"><button type="button" class="ligne-live" data-live="${echapper(e.id)}">` +
        `<span class="ligne-live__quand">${echapper(jourCourt(e.date))}</span>` +
        `<span class="ligne-live__titre">${echapper(e.titre)}</span></button></li>`
    )
    .join("");
  return (
    `<section aria-labelledby="a-revoir"><h2 class="rubrique" id="a-revoir">À revoir</h2>` +
    `<ul class="lives__liste">${lignes}</ul></section>`
  );
}

/**
 * Remplit la page Musique. Renvoie de quoi la démonter.
 * @returns {() => void}
 */
export function initMusique() {
  const fin = new AbortController();
  const zone = zoneAremplir();
  if (!zone) return () => fin.abort();
  const racine = document.body.dataset.racine ?? "";

  chargerProgramme()
    .then((programme) => {
      if (fin.signal.aborted) return;
      const auj = programme.aujourdhui;
      const soirees = programme.soirees.filter((s) => s.date >= auj);
      const aVenir = programme.emissions.filter((e) => e.enDirect || e.date >= auj);
      const aRevoir = programme.emissions
        .filter((e) => !e.enDirect && e.date < auj && lecteurDe(e))
        .sort((a, b) => (b.date + b.heure).localeCompare(a.date + a.heure));

      zone.innerHTML =
        `<div data-lecteur></div>` +
        programmeHTML(soirees, aVenir, racine) +
        revoirHTML(aRevoir);

      /** @param {Emission} e */
      const revoir = (e) => {
        const cadre = zone.querySelector("[data-lecteur]");
        if (!(cadre instanceof HTMLElement)) return;
        cadre.innerHTML = lecteurHTML(e);
        for (const b of zone.querySelectorAll("[data-live]")) {
          if (b instanceof HTMLElement) b.setAttribute("aria-current", String(b.dataset.live === e.id));
        }
        cadre.scrollIntoView({ block: "start", behavior: "smooth" });
      };

      zone.addEventListener(
        "click",
        (ev) => {
          const bouton = ev.target instanceof Element ? ev.target.closest("[data-live]") : null;
          if (!(bouton instanceof HTMLElement)) return;
          const live = aRevoir.find((e) => e.id === bouton.dataset.live);
          if (live) revoir(live);
        },
        { signal: fin.signal }
      );

      /* Arrivé sur un live (musique/#live-…, depuis l’accueil ou l’agenda) :
         un live passé se met dans le lecteur ; un live en cours ou à venir
         est montré dans le programme. */
      const id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      const passe = aRevoir.find((e) => e.id === id);
      if (passe) revoir(passe);
      else document.getElementById(id)?.scrollIntoView({ block: "center" });
    })
    .catch((/** @type {unknown} */ erreur) => afficherErreur(zone, erreur));
  return () => fin.abort();
}
