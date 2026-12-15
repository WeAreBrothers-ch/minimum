// @ts-check
/* Minimum : la fiche d’une soirée du club. C’est son flyer, ouvert : le
   nom en très grand sur le rose de la musique, l’affiche entière, les
   heures en rose, qui joue quand, et la caisse. Adresse : soiree/?id=…
   Des cases jointes d’un trait, comme la fiche d’un film ; leur
   disposition et leur échelle sont propres à la soirée (css/soiree.css).

   Élaguée le 13.12.2026 (le client : « là aussi tu peux élaguer, y a
   beaucoup de doublons et de répétitions ») : plus de lien « Toutes les
   soirées » en haut (la case Musique du pied de page y mène), plus
   d’intitulé « Adresse » (« on voit que c’est une adresse »), et pas de
   line-up quand il ne fait que répéter le nom de la soirée (South Garden
   à 18 h, qui ouvre à 18 h).

   Le 14.12.2026 (le client) : une case Réseaux sociaux, comme les liens
   d’un film (« j'ai rajouté à la main l'insta du collectif de djays mais
   il est pas actif ») : les comptes des artistes du line-up, une case
   chacun (sans titre depuis midi, « Instagram » écrit en grand) ; et une adresse écrite dans le texte devient un lien. La case
   du flyer en JPEG est le bouton tout entier (« le bouton Télécharger le
   flyer en jpeg est top mais il faut que tu actives toute la case :
   c'est plus beau que ces stickers »). */

import { caisseHTML } from "../billetterie/panneau-html.js";
import { monterPanneau } from "../billetterie/panneau.js";
import { chargerProgramme, soireeParId } from "../donnees.js";
import { echapper, heureCourte, jourCourt, jourLongAvecAnnee, jourLongMajuscule } from "../format.js";
import { afficheHTML, afficherErreur, allerALAncre, appliquerProportions, nommerPage, zoneAremplir } from "./commun.js";
import { heureFlyer } from "../flyer-heures.js";
import { flyerSoireeHTML } from "../flyer.js";
import { boutonFlyerHTML, brancherFlyerJpeg } from "../flyer-jpeg.js";
import { GOOGLE_MAPS } from "../config.js";
import { caseBilletsHTML } from "./detail-cases.js";

/** @typedef {import("../types.js").Soiree} Soiree */
/** @typedef {import("../billetterie/panneau-html.js").OptionsPanneau} OptionsPanneau */

/**
 * @param {Soiree} soiree
 * @returns {string}  « Vendredi 13 novembre, 23 h – 4 h »
 */
function horaire(soiree) {
  /* Insécable autour du tiret (et un liant invisible) : « 23 h – 4 h » ne se coupe pas. */
  const fin = soiree.fin ? `\u00a0–\u2060\u00a0${heureCourte(soiree.fin)}` : "";
  return `${jourLongMajuscule(soiree.date)}, ${heureCourte(soiree.heure)}${fin}`;
}

/** Le plan : la fiche du cinéma sur Google Maps, comme la page Infos. */
const PLAN = GOOGLE_MAPS.lien;

/**
 * La case du titre, sur le rose de la musique : le nom en très grand, et
 * dessous, serrés contre lui, le jour puis le prix d’entrée (le client,
 * 14.12.2026 : « réduire l’espace entre SOUTH GARDEN et VENDREDI 18
 * DÉCEMBRE et rajouter une 3e ligne avec ENTRÉE LIBRE (c’est une
 * information importante pour tous nos amis crevards) »), avec l’année
 * (le client, 15.12.2026, sur la soirée du 1er avril 2027 : « ici ça
 * serait bien que l'année soit indiquée directement »). Le prix, c’est
 * la case « Entrée » de la fiche dans Sanity ; vide, la ligne saute.
 * Toute la case ramène à la page Musique (Eliott, 14.12.2026 : « et ça,
 * ça doit faire retourner à la page musique ») : un lien qui la couvre
 * entière, posé par-dessus, sans changer la mise en page du titre.
 * @param {Soiree} soiree
 * @returns {string}
 */
function teteHTML(soiree) {
  const entree = soiree.entree ? `<p class="soiree__jour">${echapper(soiree.entree)}</p>` : "";
  const racine = document.body.dataset.racine ?? "../";
  return (
    `<header class="detail__tete">` +
    `<a class="soiree__retour" href="${echapper(racine)}musique/"><span class="visuellement-cache">Retour à la page Musique</span></a>` +
    `<h1 class="page__titre"><span class="masque"><span>${echapper(soiree.titre)}</span></span></h1>` +
    `<div class="soiree__lignes"><p class="soiree__jour">${echapper(jourLongAvecAnnee(soiree.date))}</p>${entree}</div></header>`
  );
}

/**
 * Les repères, en très grand et en rose, comme la date d’un flyer :
 * l’ouverture, la fermeture, l’âge. Puis l’adresse, sans intitulé, qui
 * ouvre le plan.
 * @param {Soiree} soiree
 * @returns {string}
 */
function reperesHTML(soiree) {
  /** @type {Array<[string, string | null]>} */
  const lignes = [
    ["Ouverture", heureFlyer(soiree.heure)],
    ["Fermeture", soiree.fin ? heureFlyer(soiree.fin) : null],
    ["Âge", soiree.age],
  ];
  const cases = lignes
    .filter(([, valeur]) => valeur)
    .map(([terme, valeur]) => `<div class="soiree__repere"><dt>${echapper(terme)}</dt><dd>${echapper(valeur ?? "")}</dd></div>`)
    .join("");
  return (
    `<div class="soiree__reperes"><dl class="soiree__faits">${cases}</dl>` +
    `<a class="soiree__lieu" href="${PLAN}" rel="noopener">` +
    `<span class="soiree__lieu-valeur">Quai Philippe&#8209;Godet&nbsp;20, 2000&nbsp;Neuchâtel</span></a></div>`
  );
}

/**
 * Un nom, pour comparer : sans capitales, accents ni espaces.
 * @param {string} nom
 * @returns {string}
 */
function pourComparer(nom) {
  return nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr")
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Qui joue, à quelle heure : une grande ligne par passage, l’heure en rose.
 * Rien quand le line-up n’est que la soirée elle-même (un seul nom, celui
 * de la soirée) : il ne ferait que répéter le titre et l’ouverture.
 * @param {Soiree} soiree
 * @returns {string}
 */
function lineUpHTML(soiree) {
  if (soiree.lineUp.length === 0) return "";
  const [seul] = soiree.lineUp;
  if (soiree.lineUp.length === 1 && seul && pourComparer(seul.nom) === pourComparer(soiree.titre)) return "";
  return (
    `<h2 class="soiree__titre-suite">Line-up</h2><ul class="soiree__passages">${soiree.lineUp
      .map(
        (p) =>
          `<li class="soiree__passage"><span class="soiree__heure">${heureFlyer(p.debut)}</span>` +
          `<span class="soiree__nom">${echapper(p.nom)}</span>` +
          (p.precision ? `<span class="pastille pastille--musique">${echapper(p.precision)}</span>` : "") +
          `</li>`
      )
      .join("")}</ul>`
  );
}

/**
 * Le texte de la soirée ; une adresse web écrite dedans devient un lien,
 * qui s’ouvre à côté (la radio continue sur Minimum).
 * @param {string} texte
 * @returns {string}
 */
function texteAvecLiens(texte) {
  return texte
    .split(/(https?:\/\/[^\s<>"]+)/)
    .map((morceau, i) => {
      if (i % 2 === 0) return echapper(morceau);
      /* La ponctuation qui suit une adresse n’en fait pas partie. */
      const [, adresse = morceau, reste = ""] = /^(.*?)([.,;:!?)]*)$/.exec(morceau) ?? [];
      return (
        `<a class="soiree__lien" href="${echapper(adresse)}" target="_blank" rel="noopener">${echapper(adresse)}` +
        `<span class="visuellement-cache"> (nouvel onglet)</span></a>${echapper(reste)}`
      );
    })
    .join("");
}

/**
 * Les comptes du line-up : une case chacun, le nom du réseau écrit aussi
 * gros que le bouton du flyer, toute la case en lien (le client,
 * 14.12.2026 : « juste mettre Instagram en aussi gros caractères que
 * Télécharger… et virer la case Réseaux sociaux »). Le compte
 * (@southgardenlovesyou) n’est plus lu qu’aux lecteurs d’écran ; avant, un
 * titre « Réseaux sociaux » et les cases de liens d’un film.
 * @param {Soiree} soiree
 * @returns {string}
 */
function reseauxHTML(soiree) {
  return (soiree.reseaux ?? [])
    .map(
      (l) =>
        `<a class="soiree__reseau" href="${echapper(l.url)}" target="_blank" rel="noopener">${echapper(l.genre)}` +
        `<span class="visuellement-cache"> ${echapper(l.source)} (nouvel onglet)</span></a>`
    )
    .join("");
}

/**
 * Le bouton qui donne le flyer de la soirée en JPEG pour les réseaux (le
 * client, 14.12.2026 : « il faut que les visiteurs du site puissent le
 * copier facilement sous forme de Jpeg pour alimenter leurs réseaux (idem
 * pour nous) »). Le bouton seul, sans le flyer en petit (Eliott, le même
 * jour : « fais juste un bouton, mets pas le flyer »).
 * @returns {string}
 */
function flyerDeLaSoireeHTML() {
  return `<div class="soiree__flyer" id="flyer">${boutonFlyerHTML("soiree__flyer-bouton")}</div>`;
}

/**
 * Le titre (rose) et la case Billets ; l’affiche en
 * grand ; les repères ; puis le texte et le line-up. La caisse s’ouvre en
 * fenêtre. La grille est dans css/soiree.css : elle se range selon que
 * l’affiche est en hauteur ou en largeur.
 * @param {Soiree} soiree
 * @param {OptionsPanneau} options
 * @returns {string}
 */
function ficheHTML(soiree, options) {
  const suite =
    (soiree.description ? `<p class="soiree__texte">${texteAvecLiens(soiree.description)}</p>` : "") +
    `${lineUpHTML(soiree)}${reseauxHTML(soiree)}${flyerDeLaSoireeHTML()}`;
  const { affiche } = soiree;
  /* Sans dimensions connues, on la range comme une affiche, en hauteur. */
  const enLargeur = (affiche?.largeur ?? 0) > 0 && (affiche?.largeur ?? 0) >= (affiche?.hauteur ?? Infinity);
  return (
    `<article class="detail detail--soiree${enLargeur ? " detail--paysage" : ""}">` +
    /* L’entrée est dans le titre : la case Billets ne la répète pas. */
    `${teteHTML(soiree)}${caseBilletsHTML(options, options.choix[0]?.indisponible ?? "Pas de vente en ligne")}` +
    `<div class="detail__affiche">${afficheHTML(affiche, soiree.titre, { detail: true, tailles: "(min-width: 56rem) 50vw, 100vw" })}</div>` +
    reperesHTML(soiree) +
    (suite ? `<section class="soiree__suite">${suite}</section>` : "") +
    `</article>${caisseHTML(options)}`
  );
}

/**
 * Le titre remplit sa case (css/soiree.css) ; si un mot est plus long
 * qu’elle (« ANNIVERSAIRE »), il rétrécit juste assez pour tenir, au lieu
 * d’être coupé au milieu. Refait quand la case change de largeur.
 * @param {HTMLElement} zone
 * @param {AbortSignal} signal
 */
function ajusterTitre(zone, signal) {
  const titre = zone.querySelector(".detail--soiree .page__titre");
  const tete = titre?.parentElement;
  if (!(titre instanceof HTMLElement) || !tete) return;
  let largeur = -1;
  const regler = () => {
    titre.style.fontSize = "";
    const place = titre.clientWidth;
    const besoin = titre.scrollWidth;
    if (place > 0 && besoin > place) {
      const taille = Number.parseFloat(getComputedStyle(titre).fontSize);
      titre.style.fontSize = `${Math.floor((taille * place) / besoin)}px`;
    }
  };
  regler();
  document.fonts?.ready.then(() => !signal.aborted && regler());
  if (!("ResizeObserver" in window)) return;
  const observateur = new ResizeObserver(() => {
    if (tete.clientWidth === largeur) return;
    largeur = tete.clientWidth;
    regler();
  });
  observateur.observe(tete);
  signal.addEventListener("abort", () => observateur.disconnect());
}

/**
 * @param {Soiree} soiree
 * @returns {OptionsPanneau}
 */
function optionsAchat(soiree) {
  return {
    genre: "soiree",
    titre: soiree.titre,
    choix: [
      {
        id: soiree.id,
        jour: jourLongMajuscule(soiree.date),
        court: jourCourt(soiree.date),
        heure: heureCourte(soiree.heure),
        indisponible: soiree.etat === "complet" ? "Complet" : soiree.etat === "annule" ? "Annulée" : null,
        mention: null,
      },
    ],
    choisi: soiree.id,
    tarifs: soiree.tarifs,
  };
}

/** @param {HTMLElement} zone */
function introuvable(zone) {
  const racine = document.body.dataset.racine ?? "";
  nommerPage("Soirée introuvable, Minimum Neuchâtel", "Cette soirée n’est pas au programme du club Minimum.");
  zone.innerHTML =
    `<h1 class="page__titre">Soirée introuvable</h1><p class="page__intro">Cette soirée n’est pas, ou plus, au programme.</p>` +
    `<p class="page__intro"><a href="${racine}musique/">Voir les soirées à venir</a></p>`;
}

/**
 * Remplit la fiche de la soirée demandée dans l’adresse.
 * @returns {() => void} Débranche la page.
 */
export function initSoiree() {
  const fin = new AbortController();
  const zone = zoneAremplir();
  if (!zone) return () => fin.abort();
  const id = new URLSearchParams(location.search).get("id") ?? "";
  chargerProgramme()
    .then((programme) => {
      if (fin.signal.aborted) return;
      const soiree = soireeParId(programme, id);
      if (!soiree) return introuvable(zone);
      const options = optionsAchat(soiree);
      nommerPage(`${soiree.titre}, ${horaire(soiree)} : Minimum Neuchâtel`, `${soiree.titre} au club Minimum, ${horaire(soiree)}. Line-up, horaires et billets.`);
      zone.innerHTML = ficheHTML(soiree, options);
      appliquerProportions(zone);
      ajusterTitre(zone, fin.signal);
      monterPanneau(zone, options, fin.signal);
      brancherFlyerJpeg(zone, flyerSoireeHTML(soiree, document.body.dataset.racine ?? "../", { lien: "#", tailles: "540px" }), soiree.titre, fin.signal);
      allerALAncre();
    })
    .catch((/** @type {unknown} */ erreur) => afficherErreur(zone, erreur));
  return () => fin.abort();
}
