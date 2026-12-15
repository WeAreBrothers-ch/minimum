// @ts-check
/* Minimum : la machine à flyers, montrée. Le client l'a demandée le
   09.12.2026 : « on entre une photo dans Sanity avec le texte, et hop, on a
   le flyer en ligne ». La machine, c'est js/flyer.js : la page s'en sert
   telle quelle, rien n'est recopié.

   - Quatre photos : le même texte sur une photo en hauteur, une carrée,
     une en 4:3 et une en largeur, pour
     voir d'un coup d'œil ce que fait la machine : la photo de toute la
     largeur, la bande de couleur qui complète le format (revu avec le
     client le 13.12.2026), une photo en hauteur qui remplit
     le flyer, le texte dessus (15.12.2026), le nom en noir, de bout en bout, coupé en haut par le
     bord de la photo, et tout le texte collé, à la même taille
     (14.12.2026).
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
import { flyerHTML, flyerSoireeHTML, formeDuFlyerLive, formeDuFlyerSoiree } from "../flyer.js";
import { zoneAremplir } from "./commun.js";
import { boutonFlyerHTML, brancherSurDemande } from "../flyer-jpeg.js";
import { COULEURS_FLYER, NOMS_DES_COULEURS, lireCouleurFlyer } from "../flyer-couleurs.js";

/** @typedef {import("../types.js").Emission} Emission */
/** @typedef {import("../types.js").Soiree} Soiree */
/** @typedef {import("../types.js").Image} Image */
/** @typedef {import("../flyer.js").Forme} Forme */

/** Le texte des exemples : celui que le client a donné pour South Garden, sans « Set+stream » :
    ils jouent sur place, sans stream (Eliott, 10.12.2026). Sans l’accroche
    « #southgardenlovesyou » depuis le 14.12.2026 : comme sur le vrai
    flyer, c’est le nom qui va de bout en bout. */
const EXEMPLE = Object.freeze({
  titre: "South Garden",
  presentation: ["DJ collective", "Neuchâtel"],
  date: "2026-12-18",
  heure: "18:00",
  fin: "21:00",
  entree: "Entrée libre",
});

/** La photo du vernissage, en 4:3 : la machine la garde entière, en haut
    d’un flyer en 2:3 (le client, 13.12.2026 : « il ne faut pas croper les
    photos »). */
const PHOTO_SOUTH_GARDEN = Object.freeze({ url: "assets/img/musique/south-garden-collectif.jpg", alt: "", largeur: 1200, hauteur: 900 });

/** Les quatre photos des exemples, une par forme. */
const PHOTOS = Object.freeze([
  { titre: "Photo en hauteur", image: { url: "assets/img/exemples/soiree-exemple-3.webp", alt: "", largeur: 900, hauteur: 1200 } },
  { titre: "Photo carrée", image: { url: "assets/img/exemples/soiree-exemple-5.webp", alt: "", largeur: 1200, hauteur: 1095 } },
  { titre: "Photo en 4:3", image: PHOTO_SOUTH_GARDEN },
  { titre: "Photo en largeur", image: { url: "assets/img/exemples/soiree-exemple-6.webp", alt: "", largeur: 640, hauteur: 360 } },
]);

/**
 * Ce que la machine fait de cette photo, en clair.
 * @param {Forme} forme
 * @returns {string}
 */
function miseEnPage(forme) {
  if (!forme.dessus)
    return "un flyer en 2:3, comme une affiche de film : la photo de toute la largeur, en haut ; dessous, la bande de couleur complète le format, avec tout le texte, le haut du nom collé au bord de la photo.";
  return "un flyer en 2:3, comme une affiche de film : la photo, en hauteur, remplit le flyer jusqu’au pied (un peu recadrée si elle n’est pas en 2:3), et le texte s’écrit dessus, en bas, chaque ligne sur sa bande de couleur, posé sur le pied.";
}

/**
 * Ce que la machine a fait de cette photo, en clair.
 * @param {Image | null} image
 * @param {Forme} forme
 * @returns {string}
 */
function regleDe(image, forme) {
  if (!image) return "Pas encore de photo : le flyer n’a que le texte, sur la couleur.";
  return `Avec cette photo : ${miseEnPage(forme)}`;
}

/**
 * Le live des exemples, avec ce visuel.
 * @param {Image | null} visuel
 * @returns {Emission}
 */
function live(visuel) {
  return { id: "machine", enDirect: false, video: null, couleur: true, ...EXEMPLE, visuel };
}

/** @typedef {Pick<Emission, "accroche" | "formule" | "entree" | "fin" | "couleurDuFlyer">} Facultatif */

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
  const fond = lireCouleurFlyer(texte("fond"));
  if (fond) lignes.couleurDuFlyer = fond;
  return lignes;
}

/**
 * Le texte facultatif du flyer d’une soirée : l’accroche, le prix et la
 * couleur.
 * @param {(nom: string) => string} texte
 * @returns {Pick<Soiree, "accroche" | "entree" | "couleurDuFlyer">}
 */
function texteDeSoiree(texte) {
  /** @type {Pick<Soiree, "accroche" | "entree" | "couleurDuFlyer">} */
  const lignes = {};
  if (texte("accroche")) lignes.accroche = texte("accroche");
  if (texte("entree")) lignes.entree = texte("entree");
  const fond = lireCouleurFlyer(texte("fond"));
  if (fond) lignes.couleurDuFlyer = fond;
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
      `<figcaption><strong>${p.titre}</strong> : ${miseEnPage(formeDuFlyerLive(live(p.image)))}</figcaption></figure></li>`
  ).join("");
  return (
    `<h1 class="rubrique">La machine à flyers</h1>` +
    `<div class="machine__texte">` +
    `<p>Dans Sanity, sur une fiche « Soirée » ou « Live de la radio », on met <strong>une photo</strong> et <strong>le texte</strong>. ` +
    `Le site fait le flyer tout seul : personne ne le dessine.</p>` +
    `<p>La photo est en haut, <strong>de toute la largeur</strong>, à sa forme. Dessous, une bande de couleur ` +
    `avec tout le texte, en noir : le nom, de bout en bout, puis, collés dessous, qui et d’où, «\u00a0@Minimum\u00a0», le jour, les heures et le prix. ` +
    `<strong>Le haut du nom touche le bord de la photo</strong>, comme un titre du Temps : la photo et la bande font un tout.</p>` +
    `<p>Le flyer est toujours <strong>en 2:3</strong>, de la taille des affiches de film à côté de lui. La bande complète la forme. ` +
    `Une photo en hauteur <strong>remplit le flyer</strong> jusqu’au pied (un peu recadrée si elle n’est pas en 2:3) et le texte <strong>s’écrit dessus</strong>, en bas, ` +
    `chaque ligne sur sa bande de couleur.</p>` +
    `<p>Le fond est <strong>vert acide</strong>, ou, au choix, <strong>rose, orange ou bleu fluo</strong>.</p>` +
    `<p>Tout est en capitales, <strong>à la même taille</strong> : celle où le nom va de bout en bout. ` +
    `Trop long pour une ligne, le nom passe sur deux. Le texte s’arrête toujours à la même hauteur, au-dessus du même pied que sur le flyer de South Garden : sous une photo carrée, il rapetisse ; sous une photo en largeur, il grandit, le nom jusqu’à aller de bout en bout ; sur une photo en hauteur, il se pose sur le pied.</p>` +
    `<p>Le même texte, sur quatre photos :</p>` +
    `</div>` +
    `<ul class="machine__formats">${formats}</ul>` +
    `<h2 class="rubrique" id="essayer">Essayer</h2>` +
    `<div class="machine__essai">` +
    formulaireHTML() +
    `<div class="machine__resultat"><div class="machine__flyer" data-flyer></div>` +
    boutonFlyerHTML("machine__jpeg") +
    `<p class="machine__regle" data-regle aria-live="polite"></p></div>` +
    `</div>` +
    `<h2 class="rubrique">Dans Sanity</h2>` +
    `<div class="machine__texte">` +
    `<p>Une fiche « Live de la radio » (menu Musique), case par case :</p>` +
    `<dl class="machine__cases">` +
    [
      ["Nom de l’artiste", "écrit de bout en bout, coupé en haut par la photo, si l’accroche est vide."],
      ["Accroche", "écrite à la place du nom : « #southgardenlovesyou ». Plus longue, elle est écrite plus petit."],
      ["Qui, d’où", "une ligne par case, sous le nom : « DJ collective », « Neuchâtel ». « @Minimum » s’ajoute tout seul."],
      ["Photo du flyer", "sa forme décide de celle du flyer, comme plus haut."],
      ["Garder les couleurs", "sinon un portrait passe en noir et blanc."],
      ["Couleur du flyer", "vert acide, rose, orange ou bleu fluo."],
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
    champ("accroche", "Accroche", "") +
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
    `<fieldset class="machine__couleurs"><legend>Couleur du flyer</legend>` +
    COULEURS_FLYER.map(
      (c, rang) =>
        `<label class="machine__coche"><input name="fond" type="radio" value="${c}"${rang === 0 ? " checked" : ""}> <span>${NOMS_DES_COULEURS[c]}</span></label>`
    ).join("") +
    `</fieldset>` +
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
    }
    sortie.replaceChildren(modele.content);
    regle.textContent = regleDe(visuel, formeDuFlyerLive(essai));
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
  /* Le flyer de l'essai en JPEG, tel qu'il est au moment du clic (le
     client, 14.12.2026 : « c'est à ça que sert la machine à flyers »). */
  const jpeg = zone.querySelector("[data-flyer-jpeg]");
  const fin = new AbortController();
  if (jpeg instanceof HTMLButtonElement)
    brancherSurDemande(jpeg, () => ({ html: sortie.innerHTML, titre: String(new FormData(formulaire).get("titre") ?? "") }), fin.signal);
  formulaire.addEventListener("input", refaire);
  formulaire.addEventListener("submit", (e) => e.preventDefault());
  refaire();
  return () => {
    fin.abort();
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
  let flyer = "";
  /** @type {Forme} */
  let forme;
  if (soiree) {
    /** @type {Soiree} */
    const fiche = {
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
    };
    flyer = flyerSoireeHTML(fiche, racine, reglages);
    forme = formeDuFlyerSoiree(fiche);
  } else {
    /** @type {Emission} */
    const fiche = {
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
    };
    flyer = flyerHTML(fiche, racine, reglages);
    forme = formeDuFlyerLive(fiche);
  }

  /** Pourquoi le flyer a cette tête, case par case. @type {string[]} */
  const pourquoi = [regleDe(image, forme)];
  if (!soiree && image && texte("couleur") !== "1")
    pourquoi.push("En noir et blanc : cochez « Garder les couleurs de l’image » pour la garder en couleur.");
  const fond = lireCouleurFlyer(texte("fond"));
  pourquoi.push(
    fond && fond !== "vert"
      ? `${NOMS_DES_COULEURS[fond]} : la couleur choisie dans « Couleur du flyer ».`
      : "Vert acide : dans « Couleur du flyer », vous pouvez aussi choisir le rose, l’orange ou le bleu fluo."
  );
  if (!texte("accroche"))
    pourquoi.push(
      `En tête, ${soiree ? "le nom de la soirée" : "le nom de l’artiste"}. Pour écrire autre chose (par exemple « #southgardenlovesyou »), remplissez « Accroche ».`
    );
  if (forme.lignesDuNom.length > 1)
    pourquoi.push(
      `${texte("accroche") ? "L’accroche" : "Le nom"} est trop long pour une ligne : il passe sur ${forme.lignesDuNom.length} lignes, la plus large de bout en bout.`
    );
  if (lignes.length === 0)
    pourquoi.push("Sous le nom, seulement « @Minimum » : « Qui, d’où » est vide (par exemple « DJ collective », « Neuchâtel »).");
  if (!texte("entree")) pourquoi.push("Pas de prix en bas : la case « Prix » est vide (par exemple « Entrée libre »).");
  if (manque.length) pourquoi.push(`Pas encore rempli : ${manque.join(", ")}. Le flyer met un exemple à la place.`);

  return (
    `<div class="machine__apercu">` +
    `<div class="machine__apercu-flyer">${flyer}${boutonFlyerHTML("machine__jpeg")}</div>` +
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
  if (parametres.has("apercu")) {
    document.documentElement.classList.add("apercu");
    zone.innerHTML = apercuHTML(parametres, racine);
    /* Le flyer est un lien : dans l'aperçu, il ne mène nulle part. */
    const bloquer = (/** @type {Event} */ e) => {
      if (e.target instanceof Element && e.target.closest("a")) e.preventDefault();
    };
    zone.addEventListener("click", bloquer);
    /* L'onglet « Flyer » du Studio : le flyer de la fiche en JPEG, pour
       nos réseaux (le client, 14.12.2026 : « idem pour nous »). */
    const jpeg = zone.querySelector("[data-flyer-jpeg]");
    const modele = zone.querySelector(".machine__apercu-flyer .flyer");
    if (jpeg instanceof HTMLButtonElement && modele)
      brancherSurDemande(jpeg, () => ({ html: modele.outerHTML, titre: parametres.get("titre") ?? "" }));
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
    };
  }
  zone.innerHTML = pageHTML(racine);
  const arreterEssai = brancherEssai(zone, racine);
  return arreterEssai;
}
