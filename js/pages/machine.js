// @ts-check
/* Minimum : la machine à flyers, montrée. Le client l'a demandée le
   09.12.2026 : « on entre une photo dans Sanity avec le texte, et hop, on a
   le flyer en ligne ». La machine, c'est js/flyer.js : la page s'en sert
   telle quelle, rien n'est recopié.

   - Quatre photos : le même texte sur une photo en hauteur (le texte
     dessus, sans aplat), une carrée, une en 4:3 et une en largeur (l'aplat
     vert en haut), pour voir d'un coup d'œil ce que fait la machine
     (« modèle analogique » du client, 09.12.2026 ; Eliott, 12.12.2026).
   - Essayer : une photo de son ordinateur (elle ne quitte pas le
     navigateur) et le texte ; le flyer se fait à chaque frappe.
   - Dans Sanity : les cases d'une fiche « Live de la radio », et ce que
     chacune devient sur le flyer.

   Avec « ?apercu » dans l'adresse, la page ne montre que le flyer que
   décrit l'adresse, et à côté, en clair, pourquoi il a cette tête (quelle
   case est vide, que mettre) : c'est l'onglet « Flyer » d'une fiche dans
   le Studio
   (studio/sanity/minimum/flyer). La page n'est pas dans le menu. */

import { echapper } from "../format.js";
import { flyerHTML, flyerSoireeHTML } from "../flyer.js";
import { cadrageDe, formeDeLaPhoto } from "../flyer-forme.js";
import { ecouterLesPhotos } from "../flyer-ton.js";
import { zoneAremplir } from "./commun.js";

/** @typedef {import("../types.js").Emission} Emission */
/** @typedef {import("../types.js").Soiree} Soiree */
/** @typedef {import("../types.js").Image} Image */
/** @typedef {import("../flyer-forme.js").Cadrage} Cadrage */

/** Le texte des exemples : celui que le client a donné pour South Garden, sans « Set+stream » :
    ils jouent sur place, sans stream (Eliott, 10.12.2026). */
const EXEMPLE = Object.freeze({
  titre: "South Garden",
  accroche: "#southgardenlovesyou",
  presentation: ["DJ collective", "Neuchâtel"],
  date: "2026-12-18",
  heure: "18:00",
  fin: "21:00",
  entree: "Entrée libre",
});

/** La photo du vernissage, en 4:3 : la machine la garde entière, l’aplat
    vert au-dessus (demandes du client, 11 et 12.12.2026). */
const PHOTO_SOUTH_GARDEN = Object.freeze({ url: "assets/img/musique/south-garden-collectif.jpg", alt: "", largeur: 1200, hauteur: 900 });

/** Les quatre photos des exemples, une par forme. */
const PHOTOS = Object.freeze([
  { titre: "Photo en hauteur", image: { url: "assets/img/exemples/soiree-exemple-3.webp", alt: "", largeur: 900, hauteur: 1200 } },
  { titre: "Photo carrée", image: { url: "assets/img/exemples/soiree-exemple-5.webp", alt: "", largeur: 1200, hauteur: 1095 } },
  { titre: "Photo en 4:3", image: PHOTO_SOUTH_GARDEN },
  { titre: "Photo en largeur", image: { url: "assets/img/exemples/soiree-exemple-6.webp", alt: "", largeur: 640, hauteur: 360 } },
]);

/** Ce que le flyer fait d’une photo, selon sa forme (formeDeLaPhoto). @type {Readonly<Record<import("../flyer-forme.js").FormePhoto, string>>} */
const MISES_EN_PAGE = Object.freeze({
  hauteur: "pas de bande : tout le texte, du nom au prix, s’écrit sur la photo, en noir sur un aplat vert juste grand comme lui, dans le coin en haut à gauche ; le flyer a la forme de la photo.",
  carree: "en haut, l’aplat vert avec le nom ; dessous, la photo entière, et le jour, les heures et le prix dessus.",
  largeur: "en haut, l’aplat vert avec le nom ; dessous, la photo entière, et le jour, les heures et le prix dessus.",
});

/** Ce qu’elle perd, si elle dépasse (cadrageDe). @type {Readonly<Record<Cadrage, string>>} */
const RECADRAGES = Object.freeze({
  entiere: "",
  cotes: " Plus large que 16:9, elle perd un peu de ses côtés.",
  hauteur: " Plus haute qu’une affiche (2:3), elle perd un peu en haut et en bas.",
});

/**
 * Ce que la machine fait de cette photo, en clair.
 * @param {Image} image
 * @returns {string}
 */
function miseEnPage(image) {
  return MISES_EN_PAGE[formeDeLaPhoto(image)] + RECADRAGES[cadrageDe(image)];
}

/**
 * Ce que la machine a fait de cette photo, en clair.
 * @param {Image | null} image
 * @returns {string}
 */
function regleDe(image) {
  if (!image) return "Pas encore de photo : le flyer n’a que le texte, sur le vert.";
  return `Avec cette photo : ${miseEnPage(image)}`;
}

/**
 * Le live des exemples, avec ce visuel.
 * @param {Image | null} visuel
 * @returns {Emission}
 */
function live(visuel) {
  return { id: "machine", enDirect: false, video: null, couleur: true, ...EXEMPLE, visuel };
}

/** @typedef {Pick<Emission, "accroche" | "formule" | "entree" | "fin">} Facultatif */

/**
 * Les lignes facultatives d'un flyer, seulement celles qui sont remplies.
 * @param {(nom: string) => string} texte  Lit un champ, nettoyé.
 * @returns {Facultatif}
 */
function facultatif(texte) {
  /** @type {Facultatif} */
  const lignes = {};
  if (texte("accroche")) lignes.accroche = texte("accroche");
  if (texte("formule")) lignes.formule = texte("formule");
  if (texte("entree")) lignes.entree = texte("entree");
  if (HEURE.test(texte("fin"))) lignes.fin = texte("fin");
  return lignes;
}

/**
 * Le texte facultatif du flyer d’une soirée : l’accroche et le prix.
 * @param {(nom: string) => string} texte
 * @returns {Pick<Soiree, "accroche" | "entree">}
 */
function texteDeSoiree(texte) {
  /** @type {Pick<Soiree, "accroche" | "entree">} */
  const lignes = {};
  if (texte("accroche")) lignes.accroche = texte("accroche");
  if (texte("entree")) lignes.entree = texte("entree");
  return lignes;
}

/**
 * La date d'aujourd'hui, AAAA-MM-JJ, à l'heure d'ici.
 * @returns {string}
 */
function aujourdhui() {
  const d = new Date();
  const deux = (/** @type {number} */ n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HEURE = /^\d{2}:\d{2}$/;

/* ---------- La page ---------- */

/**
 * @param {string} racine
 * @returns {string}
 */
function pageHTML(racine) {
  const formats = PHOTOS.map(
    (p) =>
      `<li class="machine__format"><figure>` +
      flyerHTML(live(p.image), racine, { lien: "#essayer", tailles: "(min-width: 56rem) 23vw, 90vw" }) +
      `<figcaption><strong>${p.titre}</strong> : ${miseEnPage(p.image)}</figcaption></figure></li>`
  ).join("");
  return (
    `<h1 class="rubrique">La machine à flyers</h1>` +
    `<div class="machine__texte">` +
    `<p>Dans Sanity, sur une fiche « Soirée » ou « Live de la radio », on met <strong>une photo</strong> et <strong>le texte</strong>. ` +
    `Le site fait le flyer tout seul : personne ne le dessine.</p>` +
    `<p>La forme de la photo décide. <strong>En hauteur</strong> : tout le texte s’écrit sur la photo. ` +
    `<strong>Carrée ou en largeur</strong> : en haut, un aplat vert, juste haut comme son texte (le nom, qui et d’où, «\u00a0@Minimum\u00a0») ; ` +
    `dessous, la photo, entière, et le texte continue dessus : le jour, les heures et le prix.</p>` +
    `<p>Tout le texte est à la même taille, en capitales. Sur la photo, il est noir si elle est claire, blanc si elle est sombre : ` +
    `le site regarde la photo et choisit tout seul.</p>` +
    `<p>Le même texte, sur quatre photos :</p>` +
    `</div>` +
    `<ul class="machine__formats">${formats}</ul>` +
    `<h2 class="rubrique" id="essayer">Essayer</h2>` +
    `<div class="machine__essai">` +
    formulaireHTML() +
    `<div class="machine__resultat"><div class="machine__flyer" data-flyer></div>` +
    `<p class="machine__regle" data-regle aria-live="polite"></p></div>` +
    `</div>` +
    `<h2 class="rubrique">Dans Sanity</h2>` +
    `<div class="machine__texte">` +
    `<p>Une fiche « Live de la radio » (menu Musique), case par case :</p>` +
    `<dl class="machine__cases">` +
    [
      ["Nom de l’artiste", "écrit en tête du flyer, si l’accroche est vide."],
      ["Accroche", "écrite en tête, à la place du nom : « #southgardenlovesyou »."],
      ["Qui, d’où", "une ligne par case, sous le nom : « DJ collective », « Neuchâtel ». « @Minimum » s’ajoute tout seul."],
      ["Photo du flyer", "sa forme décide de celle du flyer, comme plus haut."],
      ["Garder les couleurs", "sinon un portrait passe en noir et blanc."],
      ["Jour, heure, durée", "« Vendredi 18 décembre 2026 », « 18H00–21H00 »."],
      ["Formule", "« Set+stream », sous le jour. Facultatif."],
      ["Prix", "« Entrée libre », ou le prix."],
    ]
      .map(([nom, role]) => `<div><dt>${nom}</dt><dd>${role}</dd></div>`)
      .join("") +
    `</dl>` +
    `<p>Une soirée du club (menu Musique, « Soirées ») a les mêmes cases : son affiche, son nom ou une accroche, ` +
    `qui et d’où, le jour, les heures et le prix. Pas de formule, et l’affiche garde ses couleurs. ` +
    `L’onglet « Flyer » d’une fiche montre son flyer pendant qu’on la remplit.</p>` +
    `</div>`
  );
}

/** @returns {string} */
function formulaireHTML() {
  /**
   * @param {string} nom
   * @param {string} titre
   * @param {string} valeur
   * @param {string} [type]
   */
  const champ = (nom, titre, valeur, type = "text") =>
    `<label class="machine__champ"><span>${titre}</span>` +
    `<input name="${nom}" type="${type}" value="${echapper(valeur)}" autocomplete="off"></label>`;
  return (
    `<form class="machine__formulaire" data-essai>` +
    `<label class="machine__champ"><span>Photo (elle reste sur cet ordinateur)</span>` +
    `<input name="photo" type="file" accept="image/*"></label>` +
    champ("titre", "Nom de l’artiste", EXEMPLE.titre) +
    champ("accroche", "Accroche", EXEMPLE.accroche) +
    `<label class="machine__champ"><span>Qui, d’où (une ligne chacun)</span>` +
    `<textarea name="presentation" rows="2">${echapper(EXEMPLE.presentation.join("\n"))}</textarea></label>` +
    `<div class="machine__ligne">` +
    champ("date", "Jour", EXEMPLE.date, "date") +
    champ("heure", "Début", EXEMPLE.heure, "time") +
    champ("fin", "Fin", EXEMPLE.fin, "time") +
    `</div>` +
    champ("formule", "Formule", "") +
    champ("entree", "Prix", EXEMPLE.entree) +
    `<label class="machine__coche"><input name="couleur" type="checkbox" checked> <span>Garder les couleurs de la photo</span></label>` +
    `</form>`
  );
}

/**
 * Le flyer de l'essai, refait à chaque changement.
 * @param {HTMLElement} zone
 * @param {string} racine
 * @returns {() => void}
 */
function brancherEssai(zone, racine) {
  const formulaire = zone.querySelector("[data-essai]");
  const sortie = zone.querySelector("[data-flyer]");
  const regle = zone.querySelector("[data-regle]");
  if (!(formulaire instanceof HTMLFormElement) || !(sortie instanceof HTMLElement) || !regle) return () => {};
  /** La photo choisie : par défaut celle de South Garden. @type {Image | null} */
  let visuel = PHOTO_SOUTH_GARDEN;
  /** L'adresse locale de la photo choisie, à rendre au navigateur. @type {string | null} */
  let locale = null;

  const refaire = () => {
    const donnees = new FormData(formulaire);
    const texte = (/** @type {string} */ nom) => String(donnees.get(nom) ?? "").trim();
    const date = DATE.test(texte("date")) ? texte("date") : aujourdhui();
    const heure = HEURE.test(texte("heure")) ? texte("heure") : "20:00";
    /** @type {Emission} */
    const essai = {
      id: "essai",
      enDirect: false,
      video: null,
      titre: texte("titre") || "Nom",
      presentation: texte("presentation").split("\n").map((l) => l.trim()).filter(Boolean),
      date,
      heure,
      couleur: donnees.get("couleur") === "on",
      visuel,
      ...facultatif(texte),
    };
    /* Monté à part (un modèle ne charge rien), pour donner la photo
       choisie à l'image avant qu'elle ne demande quoi que ce soit. */
    const modele = document.createElement("template");
    modele.innerHTML = flyerHTML(essai, racine, { lien: "#essayer", tailles: "(min-width: 56rem) 30vw, 90vw" });
    const img = modele.content.querySelector("img");
    if (locale && img) {
      img.removeAttribute("srcset");
      img.setAttribute("src", locale);
      /* La photo choisie est regardée à son tour : texte noir ou blanc. */
      modele.content.querySelector(".flyer")?.setAttribute("data-photo", locale);
    }
    sortie.replaceChildren(modele.content);
    regle.textContent = regleDe(visuel);
  };

  /** @param {Event} e */
  const photoChoisie = (e) => {
    const fichier = e.target instanceof HTMLInputElement ? e.target.files?.[0] : undefined;
    if (!fichier) return;
    if (locale) URL.revokeObjectURL(locale);
    locale = URL.createObjectURL(fichier);
    const image = new Image();
    image.addEventListener("load", () => {
      visuel = { url: "", alt: "", largeur: image.naturalWidth, hauteur: image.naturalHeight };
      refaire();
    });
    image.src = locale;
  };

  const photo = formulaire.querySelector('input[name="photo"]');
  photo?.addEventListener("change", photoChoisie);
  formulaire.addEventListener("input", refaire);
  formulaire.addEventListener("submit", (e) => e.preventDefault());
  refaire();
  return () => {
    photo?.removeEventListener("change", photoChoisie);
    formulaire.removeEventListener("input", refaire);
    if (locale) URL.revokeObjectURL(locale);
  };
}

/* ---------- L'aperçu du Studio ---------- */

/**
 * Les guillemets restent collés à leurs mots, même en bout de ligne.
 * @param {string} t
 * @returns {string}
 */
function insecables(t) {
  return t.replaceAll("« ", "«\u00a0").replaceAll(" »", "\u00a0»");
}

/**
 * Le flyer que décrit l'adresse, seul, et à côté, en clair, pourquoi il a
 * cette tête et quelle case changer pour qu'il en ait une autre (revu le
 * 10.12.2026 : deux flyers, rose et jaune, et « Live YouTube » sans
 * explication, on n'y comprenait rien).
 * @param {URLSearchParams} p
 * @param {string} racine
 * @returns {string}
 */
function apercuHTML(p, racine) {
  const texte = (/** @type {string} */ nom) => (p.get(nom) ?? "").trim();
  const url = texte("image");
  /** @type {Image | null} */
  let image = null;
  if (/^https:\/\/cdn\.sanity\.io\//.test(url)) {
    image = { url, alt: "" };
    const largeur = Number(texte("largeur"));
    const hauteur = Number(texte("hauteur"));
    if (largeur > 0 && hauteur > 0) Object.assign(image, { largeur, hauteur });
  }
  const soiree = texte("type") === "soiree";
  /** Ce qui manque pour que le flyer soit vrai. */
  const manque = [];
  const date = DATE.test(texte("date")) ? texte("date") : (manque.push("le jour"), aujourdhui());
  const heure = HEURE.test(texte("heure")) ? texte("heure") : (manque.push("l’heure de début"), "20:00");
  const nom = texte("titre") || (manque.push(soiree ? "le nom" : "le nom de l’artiste"), "Nom");
  const lignes = p.getAll("ligne").map((l) => l.trim()).filter(Boolean);
  const reglages = { lien: "#", tailles: "(min-width: 40rem) 22rem, 90vw" };
  const flyer = soiree
    ? flyerSoireeHTML(
        {
          id: "apercu",
          titre: nom,
          date,
          heure,
          fin: HEURE.test(texte("fin")) ? texte("fin") : null,
          description: null,
          lineUp: [],
          age: null,
          tarifs: [],
          affiche: image,
          presentation: lignes,
          ...texteDeSoiree(texte),
        },
        racine,
        reglages
      )
    : flyerHTML(
        {
          id: "apercu",
          titre: nom,
          presentation: lignes,
          date,
          heure,
          couleur: texte("couleur") === "1",
          ...facultatif(texte),
          enDirect: false,
          video: null,
          visuel: image,
        },
        racine,
        reglages
      );

  /** Pourquoi le flyer a cette tête, case par case. @type {string[]} */
  const pourquoi = [regleDe(image)];
  if (!soiree && image && texte("couleur") !== "1")
    pourquoi.push("En noir et blanc : cochez « Garder les couleurs de l’image » pour la garder en couleur.");
  if (!texte("accroche"))
    pourquoi.push(
      `En tête, ${soiree ? "le nom de la soirée" : "le nom de l’artiste"}. Pour écrire autre chose (par exemple « #southgardenlovesyou »), remplissez « Accroche ».`
    );
  if (lignes.length === 0)
    pourquoi.push("Sous le nom, seulement « @Minimum » : « Qui, d’où » est vide (par exemple « DJ collective », « Neuchâtel »).");
  if (!texte("entree")) pourquoi.push("Pas de prix en bas : la case « Prix » est vide (par exemple « Entrée libre »).");
  if (manque.length) pourquoi.push(`Pas encore rempli : ${manque.join(", ")}. Le flyer met un exemple à la place.`);

  return (
    `<div class="machine__apercu">` +
    `<div class="machine__apercu-flyer">${flyer}</div>` +
    `<ul class="machine__pourquoi">${pourquoi.map((t) => `<li>${echapper(insecables(t))}</li>`).join("")}</ul>` +
    `</div>`
  );
}

/* ---------- Lancement ---------- */

/** @returns {(() => void) | undefined} */
export function initMachine() {
  const zone = zoneAremplir();
  if (!zone) return undefined;
  const racine = document.body.dataset.racine ?? "../";
  const parametres = new URLSearchParams(location.search);
  /* Le texte sur la photo d’un flyer : noir ou blanc, selon la photo. */
  const arreterPhotos = ecouterLesPhotos();
  if (parametres.has("apercu")) {
    document.documentElement.classList.add("apercu");
    zone.innerHTML = apercuHTML(parametres, racine);
    /* Le flyer est un lien : dans l'aperçu, il ne mène nulle part. */
    const bloquer = (/** @type {Event} */ e) => {
      if (e.target instanceof Element && e.target.closest("a")) e.preventDefault();
    };
    zone.addEventListener("click", bloquer);
    /* Dans l'onglet du Studio : la page lui dit sa hauteur, il s'y ajuste. */
    const page = zone.closest("main");
    /** @type {ResizeObserver | null} */
    let observateur = null;
    if (window.parent !== window && page) {
      observateur = new ResizeObserver(() =>
        window.parent.postMessage({ type: "minimum:hauteur", hauteur: page.getBoundingClientRect().height }, "*")
      );
      observateur.observe(page);
    }
    return () => {
      zone.removeEventListener("click", bloquer);
      observateur?.disconnect();
      arreterPhotos();
    };
  }
  zone.innerHTML = pageHTML(racine);
  const arreterEssai = brancherEssai(zone, racine);
  return () => {
    arreterEssai();
    arreterPhotos();
  };
}
