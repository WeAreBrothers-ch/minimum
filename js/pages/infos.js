// @ts-check
/* Minimum : la page Infos lit Sanity (le client, 15.12.2026 : « Pour
   modifier ces textes, je les trouve où dans Sanity ? »).

   La page est écrite en entier dans infos/index.html : c’est ce qu’on voit
   d’abord, et ce qui reste si Sanity ne répond pas, ou tant qu’une case
   n’y est pas remplie. Dès que Sanity répond, chaque case remplie remplace
   son texte :

   - Réglages du cinéma, onglet « Page Infos » : l’adresse (et le plan),
     la phrase sous l’adresse, les téléphones du bureau et du cinéma,
     l’e-mail, les billets, la projection privée, la location de la salle,
     la liste Merci, et l’architecture, le design, le graphisme ;
   - onglet « Tarifs & salles » : les tarifs du cinéma (ceux de la caisse),
     puis les autres tarifs, affichés seulement (AG culturel) ;
   - Membership : la première formule (la carte de membre) et l’IBAN.

   « Site web » reste écrit dans la page. Les textes de départ du Studio
   sont dans studio/sanity/minimum/infos/textes-du-site.ts. */

import { DEMONSTRATION } from "../config.js";
import { echapper } from "../format.js";
import { requeteSanity } from "../sanity.js";

const REQUETE = `{
  "reglages": *[_id == "reglagesMinimum"][0]{
    address, adresseDetail, phone, phoneSecondary, email, billets, projectionPrivee, locationSalle,
    "merci": remerciements[]{nom, url},
    "credits": credits[]{titre, texte},
    "tarifs": tarifsCinema[]{libelle, prix, detail},
    "autresTarifs": autresTarifs[]{libelle, prix, detail}
  },
  "membership": *[_id == "abonnements"][0]{"carte": formules[0]{titre, prix, texte}, iban}
}`;

/** Les largeurs des briques de tarif, dans l’ordre : la page est dessinée
    pour quatre tarifs, chaque rangée pleine. Au-delà, des briques moyennes. */
const LARGEURS_TARIFS = ["brique--m3 brique--o3", "brique--m3 brique--o3", "brique--m4 brique--o6", "brique--m2 brique--o2"];

/** Les largeurs des cases du bas (Architecture, Design, Graphisme), avant « Site web ». */
const LARGEURS_CREDITS = ["brique--m6 brique--o5", "brique--m3 brique--o3", "brique--m3 brique--o2"];

const LARGEUR_EN_PLUS = "brique--m3 brique--o3";

const INSECABLE = " ";

/**
 * Un texte rempli, ou null.
 * @param {unknown} valeur
 * @returns {string | null}
 */
function texte(valeur) {
  return typeof valeur === "string" && valeur.trim() ? valeur.trim() : null;
}

/**
 * @param {unknown} valeur
 * @returns {Record<string, unknown>}
 */
function objet(valeur) {
  return valeur !== null && typeof valeur === "object" ? /** @type {Record<string, unknown>} */ (valeur) : {};
}

/**
 * Une liste lue dans Sanity ; null si la case n’a jamais été remplie (le
 * site garde alors son texte), une liste vide si on l’a vidée.
 * @param {unknown} valeur
 * @returns {Record<string, unknown>[] | null}
 */
function liste(valeur) {
  return Array.isArray(valeur) ? valeur.map(objet) : null;
}

/**
 * « CHF 16.– », « CHF 12.50 » : le prix comme le site l’écrit.
 * @param {number} prix
 * @returns {string}
 */
function montant(prix) {
  return Number.isInteger(prix) ? `CHF${INSECABLE}${prix}.–` : `CHF${INSECABLE}${prix.toFixed(2)}`;
}

/**
 * Le texte échappé, ses montants « CHF … » surlignés du vert de l’argent :
 * « Dès CHF 25.– » donne « Dès <span class="brique__prix">CHF 25.–</span> ».
 * @param {string} valeur
 * @returns {string}
 */
function avecPrix(valeur) {
  return echapper(valeur).replace(
    /CHF\s*\d[\d'’]*(?:[.,]\d{2}|\.[–-])?/g,
    (prix) => `<span class="brique__prix">${prix.replace(/\s+/g, INSECABLE)}</span>`,
  );
}

/**
 * Le lien d’appel d’un numéro suisse : « 076 567 12 91 » → « tel:+41765671291 ».
 * @param {string} numero
 * @returns {string}
 */
function lienTelephone(numero) {
  const chiffres = numero.replace(/[^\d+]/g, "");
  return `tel:${chiffres.startsWith("0") ? `+41${chiffres.slice(1)}` : chiffres}`;
}

/** Un numéro suisse dans un texte : 076 567 12 91, +41 76 567 12 91. */
const NUMERO = /(?:\+41\s?|0)\d{2}(?:\s?\d){7}/g;

/**
 * Le texte échappé, ses numéros de téléphone en liens d’appel.
 * @param {string} valeur
 * @returns {string}
 */
function avecTelephones(valeur) {
  return echapper(valeur).replace(
    NUMERO,
    (numero) => `<a href="${lienTelephone(numero)}">${numero.replace(/\s+/g, INSECABLE)}</a>`,
  );
}

/**
 * Les lignes de l’adresse (« Quai Philippe-Godet 20 », « 2000 Neuchâtel »).
 * @param {string} adresse
 * @returns {string[]}
 */
function lignesAdresse(adresse) {
  return adresse
    .split(/\n+/)
    .map((ligne) => ligne.trim())
    .filter(Boolean);
}

/**
 * Une ligne de l’adresse qui ne se coupe ni au trait d’union du nom, ni
 * avant son numéro.
 * @param {string} ligne
 * @returns {string}
 */
function ligneInsecable(ligne) {
  return echapper(ligne.replace(/(\p{L})-(\p{L})/gu, "$1‑$2").replace(/ (\d+\w?)$/u, `${INSECABLE}$1`));
}

/**
 * Le plan Google Maps de l’adresse.
 * @param {string[]} lignes
 * @returns {string}
 */
function adressePlan(lignes) {
  const lieu = encodeURIComponent(["Cinéma Minimum", ...lignes].join(", "));
  return `https://www.google.com/maps?q=${lieu}&hl=fr&z=16&output=embed`;
}

/**
 * L’IBAN en groupes de quatre, qui ne se coupe qu’au milieu.
 * @param {string} iban
 * @returns {string}
 */
function ibanInsecable(iban) {
  const groupes = iban.replace(/\s+/g, " ").trim().split(" ");
  if (groupes.length <= 3) return echapper(groupes.join(INSECABLE));
  return echapper(`${groupes.slice(0, 3).join(INSECABLE)} ${groupes.slice(3).join(INSECABLE)}`);
}

/**
 * « Tarif ordinaire », « Tarif AVS, AI… » : un tarif de la caisse sur la page.
 * @param {string} libelle
 * @returns {string}
 */
function nomDuTarif(libelle) {
  const minuscule = /^\p{Lu}\p{Ll}/u.test(libelle) ? libelle[0]?.toLowerCase() + libelle.slice(1) : libelle;
  return `Tarif ${minuscule}`;
}

/**
 * Une brique de tarif.
 * @param {string} nom
 * @param {number} prix
 * @param {string | null} detail
 * @param {string} largeur
 * @returns {string}
 */
function briqueTarif(nom, prix, detail, largeur) {
  return (
    `<div class="brique ${largeur}">` +
    `<p class="brique__terme">${echapper(nom)}</p>` +
    `<p class="brique__valeur"><span class="brique__prix">${montant(prix)}</span></p>` +
    (detail ? `<p class="brique__detail">${echapper(detail)}</p>` : "") +
    `</div>`
  );
}

/**
 * Remplace le contenu d’un élément de la page, s’il change.
 * @param {ParentNode} racine
 * @param {string} cle
 * @param {string} html
 */
function remplir(racine, cle, html) {
  const element = racine.querySelector(`[data-infos="${cle}"]`);
  if (element && element.innerHTML !== html) element.innerHTML = html;
}

/**
 * Remplace le contenu d’un morceau d’une brique, s’il change.
 * @param {Element | null} brique
 * @param {string} selecteur
 * @param {string} html
 */
function remplirDans(brique, selecteur, html) {
  const element = brique?.querySelector(selecteur);
  if (element && element.innerHTML !== html) element.innerHTML = html;
}

/**
 * Une brique-lien de téléphone : le numéro et son lien d’appel.
 * @param {ParentNode} racine
 * @param {string} cle
 * @param {string | null} numero
 */
function telephone(racine, cle, numero) {
  const lien = racine.querySelector(`[data-infos="${cle}"]`);
  if (!numero || !(lien instanceof HTMLAnchorElement)) return;
  lien.href = lienTelephone(numero);
  remplirDans(lien, ".brique__valeur", echapper(numero.replace(/\s+/g, INSECABLE)));
}

/**
 * Les tarifs : ceux de la caisse, puis les autres. Une liste d’autres
 * tarifs jamais remplie garde ceux de la page (AG culturel).
 * @param {ParentNode} racine
 * @param {Record<string, unknown>[] | null} tarifs
 * @param {Record<string, unknown>[] | null} autres
 */
function remplirTarifs(racine, tarifs, autres) {
  const lot = racine.querySelector('[data-infos="tarifs"]');
  if (!lot || !tarifs || tarifs.length === 0) return;
  /** @type {{ nom: string, prix: number, detail: string | null }[]} */
  const lignes = [];
  for (const t of tarifs) {
    const libelle = texte(t.libelle);
    if (libelle && typeof t.prix === "number") lignes.push({ nom: nomDuTarif(libelle), prix: t.prix, detail: texte(t.detail) });
  }
  if (lignes.length === 0) return;
  for (const t of autres ?? []) {
    const libelle = texte(t.libelle);
    if (libelle && typeof t.prix === "number") lignes.push({ nom: libelle, prix: t.prix, detail: texte(t.detail) });
  }
  const largeur = (/** @type {number} */ rang) => LARGEURS_TARIFS[rang] ?? LARGEUR_EN_PLUS;
  let html = lignes.map((t, rang) => briqueTarif(t.nom, t.prix, t.detail, largeur(rang))).join("");
  if (autres === null) {
    html += [...lot.querySelectorAll("[data-infos-autre]")].map((brique) => brique.outerHTML).join("");
  }
  /* Les largeurs suivent le rang : avec trois tarifs de caisse, l’AG
     culturel reste la quatrième brique, celle qui ferme la rangée. */
  if (lot.innerHTML !== html) lot.innerHTML = html;
}

/**
 * Les cases du bas : Architecture, Design, Graphisme.
 * @param {ParentNode} racine
 * @param {Record<string, unknown>[] | null} credits
 */
function remplirCredits(racine, credits) {
  const lot = racine.querySelector('[data-infos="credits"]');
  if (!lot || credits === null) return;
  const html = credits
    .map((c) => ({ titre: texte(c.titre), texte: texte(c.texte) }))
    .filter((c) => c.titre && c.texte)
    .map((c, rang) => {
      const id = `b-credit-${rang + 1}`;
      return (
        `<section class="brique ${LARGEURS_CREDITS[rang] ?? LARGEUR_EN_PLUS}" aria-labelledby="${id}">` +
        `<h2 class="brique__terme" id="${id}">${echapper(c.titre ?? "")}</h2>` +
        `<p class="brique__detail">${echapper(c.texte ?? "")}</p></section>`
      );
    })
    .join("");
  if (lot.innerHTML !== html) lot.innerHTML = html;
}

/**
 * Remplit la page d’après ce que Sanity a répondu.
 * @param {ParentNode} racine
 * @param {unknown} brut
 */
export function remplirInfos(racine, brut) {
  const reponse = objet(brut);
  const r = objet(reponse.reglages);
  const m = objet(reponse.membership);

  const adresse = texte(r.address);
  if (adresse) {
    const lignes = lignesAdresse(adresse);
    remplir(racine, "adresse", lignes.map(ligneInsecable).join("<br />"));
    const plan = racine.querySelector('[data-infos="carte"]');
    const src = adressePlan(lignes);
    if (plan instanceof HTMLIFrameElement && plan.getAttribute("src") !== src) {
      plan.src = src;
      plan.title = `Plan : le Cinéma Minimum, ${lignes.join(", ")}, sur Google Maps`;
    }
  }
  const detail = texte(r.adresseDetail);
  if (detail) remplir(racine, "adresse-detail", echapper(detail));

  telephone(racine, "bureau", texte(r.phoneSecondary));
  telephone(racine, "cinema", texte(r.phone));

  const email = texte(r.email);
  const lienEmail = racine.querySelector('[data-infos="email"]');
  if (email && lienEmail instanceof HTMLAnchorElement) {
    lienEmail.href = `mailto:${email}`;
    const [nom, domaine] = email.split("@");
    remplirDans(lienEmail, ".brique__valeur", domaine ? `${echapper(nom ?? "")}@<wbr />${echapper(domaine)}` : echapper(email));
  }

  remplirTarifs(racine, liste(r.tarifs), liste(r.autresTarifs));

  const billets = texte(r.billets);
  if (billets) remplir(racine, "billets", echapper(billets));

  const carte = objet(m.carte);
  const membre = racine.querySelector('[data-infos="membre"]');
  const titreCarte = texte(carte.titre);
  const prixCarte = texte(carte.prix);
  if (titreCarte) remplirDans(membre, ".brique__terme", echapper(titreCarte));
  if (prixCarte) remplirDans(membre, ".brique__valeur", avecPrix(prixCarte));
  const texteCarte = texte(carte.texte);
  if (texteCarte) remplirDans(membre, ".brique__detail", echapper(texteCarte));

  const privee = objet(r.projectionPrivee);
  const briquePrivee = racine.querySelector('[data-infos="privee"]');
  const prixPrivee = texte(privee.prix);
  const detailPrivee = texte(privee.detail);
  if (prixPrivee) remplirDans(briquePrivee, ".brique__valeur", avecPrix(prixPrivee));
  if (detailPrivee) remplirDans(briquePrivee, ".brique__detail", echapper(detailPrivee));

  const iban = texte(m.iban);
  if (iban) remplir(racine, "iban", ibanInsecable(iban));

  const location = objet(r.locationSalle);
  const briqueLocation = racine.querySelector('[data-infos="location"]');
  const texteLocation = texte(location.texte);
  const contact = texte(location.contact);
  if (texteLocation) remplirDans(briqueLocation, ".brique__texte", echapper(texteLocation));
  if (contact) remplirDans(briqueLocation, ".brique__detail", avecTelephones(contact));

  const merci = liste(r.merci);
  if (merci && merci.length > 0) {
    const noms = merci
      .map((ligne) => ({ nom: texte(ligne.nom), url: texte(ligne.url) }))
      .filter((ligne) => ligne.nom)
      .map(({ nom, url }) =>
        url && /^https?:\/\//.test(url)
          ? `<li><a href="${echapper(url)}" rel="noopener">${echapper(nom ?? "")}</a></li>`
          : `<li>${echapper(nom ?? "")}</li>`,
      );
    if (noms.length > 0) remplir(racine, "merci", noms.join(""));
  }

  remplirCredits(racine, liste(r.credits));
}

/**
 * La page Infos : le texte de la page, puis celui de Sanity dès qu’il arrive.
 * @returns {() => void}
 */
export function initInfos() {
  if (DEMONSTRATION) return () => {};
  let active = true;
  requeteSanity(REQUETE)
    .then((brut) => {
      if (active) remplirInfos(document, brut);
    })
    .catch((/** @type {unknown} */ erreur) => {
      /* Sanity ne répond pas : la page garde son texte, rien ne manque. */
      console.warn("Minimum : les infos n’ont pas pu être lues dans Sanity.", erreur);
    });
  return () => {
    active = false;
  };
}
