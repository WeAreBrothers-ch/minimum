// @ts-check
/* Minimum : le programme lu dans Sanity (le projet de Minimum, config.js).

   Une seule requête pour tout le site : les séances de la Planification,
   les films qu’elles projettent et ceux que Minimum annonce
   (« Prochainement »), les tarifs du cinéma, les soirées du club, les
   lives de la radio, les jours où le cinéma est fermé et les projections
   privées. Seul le contenu publié est lu, jamais un brouillon.

   Les identifiants sont ceux de Sanity : c’est par eux que la caisse
   (api/creer-paiement.php) retrouve la séance ou la soirée vendue. Une
   fiche incomplète (sans date, sans heure, sans film) est laissée de côté
   plutôt qu’affichée à moitié. */

import { decalerDate, isoLocal } from "./format.js";
import { completerFilm } from "./catalogue.js";
import { lireChoixDeCouleur } from "./flyer-couleurs.js";
import { lireFiche, lireImage, lireTexte, lireAdresseWeb, requeteSanity } from "./sanity.js";

/** @typedef {import("./types.js").Programme} Programme */
/** @typedef {import("./types.js").Film} Film */
/** @typedef {import("./types.js").Seance} Seance */
/** @typedef {import("./types.js").Tarif} Tarif */
/** @typedef {import("./types.js").Soiree} Soiree */
/** @typedef {import("./types.js").Passage} Passage */
/** @typedef {import("./types.js").Emission} Emission */
/** @typedef {import("./types.js").Fermeture} Fermeture */
/** @typedef {import("./types.js").ProjectionPrivee} ProjectionPrivee */

/** Les cases sans film qui ferment toute la journée, posées dans la grille
    de la Planification (« Pas de film »). La même liste que dans le Studio
    (studio/sanity/casesSansFilm.ts, toutLeJour) :
    studio/verifications/cases-sans-film.mjs vérifie qu’elles s’accordent. */
export const LIBELLES_FERMETURE = ["Vacances", "Fermé pour travaux", "Joyeux Noël", "Bonne année"];

/** Jusqu’où remonter dans le passé : assez pour qu’un lien vers une séance
    ou une soirée récente s’ouvre encore, sans tout l’historique. */
const JOURS_PASSES = 60;

/** Durée d’un live quand la fiche ne la donne pas (celle du Studio). */
const DUREE_LIVE = 60;

const DIMENSIONS = '"largeur": asset->metadata.dimensions.width, "hauteur": asset->metadata.dimensions.height';

/**
 * Une image de la fiche : adresse, texte de remplacement, dimensions, et
 * le recadrage et le point d’intérêt choisis dans Sanity (crop, hotspot).
 * @param {string} cle          Le nom que le site lui donne.
 * @param {string} champ        Le champ de Sanity.
 * @param {string} altParDefaut Expression GROQ, si la fiche n’a pas de texte.
 */
function image(cle, champ, altParDefaut) {
  return `"${cle}": select(defined(${champ}.asset) => ${champ}{"url": asset->url, "alt": coalesce(alt, ${altParDefaut}), ${DIMENSIONS}, crop, hotspot})`;
}

/** L’identifiant d’un film sur le site : l’adresse choisie dans le Studio, sinon celui de Sanity. */
const ID_FILM = "coalesce(slug.current, _id)";

/* Une soirée annulée n’est pas lue : elle disparaît du site (Eliott,
   15.12.2026 : « c’est mieux qu’elle disparaisse que ce soit noté annulé »). */
const REQUETE = `{
  "seances": *[_type == "screening" && defined(film._ref) && defined(date) && defined(time) && date >= $depuis]{
    "id": _id, "filmId": coalesce(film->slug.current, film._ref), date, "heure": time, status
  },
  "films": *[_type == "film" && (
    _id in *[_type == "screening" && defined(date) && date >= $depuis].film._ref ||
    "prochainement" in coalesce(statuts, [status]) ||
    "a-laffiche" in coalesce(statuts, [status])
  )]{
    "id": ${ID_FILM}, "titre": title, director, duration, year, country, language, subtitles, ageRating,
    typeDeFilm, genres, synopsis, trailerUrl, presence, presenceDate, releaseDate, projectionDate, projectionHeure,
    "statuts": coalesce(statuts, [status]),
    ${image("affiche", "poster", '"Affiche du film " + ^.title')},
    "titreOriginal": originalTitle, "presse": presseUrl,
    "photos": stillImages[defined(asset)]{"url": asset->url, "alt": coalesce(alt, "Image du film " + ^.title), ${DIMENSIONS}}
  },
  "tarifsCinema": *[_id == "reglagesMinimum"][0].tarifsCinema[]{cle, libelle, detail, prix},
  "soirees": *[_type == "soiree" && defined(date) && defined(ouverture) && date >= $depuis && status != "annule"]{
    "id": _id, "titre": title, date, ouverture, fin, description, age, status, accroche, presentation, entree, couleurDuFlyer,
    "lineUp": lineUp[]{debut, precision, "nom": artiste->nom, "instagram": artiste->instagram, "liens": artiste->liens[]{label, url}},
    "tarifs": tarifs[]{cle, libelle, detail, prix},
    ${image("affiche", "affiche", '"Affiche de la soirée " + ^.title')}
  },
  "fermetures": *[_type == "sansFilm" && libelle in $fermetures && defined(date) && date >= $depuis]{date, libelle},
  "privees": *[_type == "sansFilm" && !(libelle in $fermetures) && defined(libelle) && defined(date) && date >= $depuis]{date, libelle, "heure": time, "salle": room},
  "evenements": *[_type == "evenement" && defined(title) && defined(dateDebut) && (!defined(dateFin) || dateFin >= $aujourdhui)] | order(dateDebut asc){
    "id": coalesce(slug.current, _id), "titre": title, typeEvenement, dateDebut, dateFin, heureDebut, heureFin,
    "dates": rendezVous[]{date, heure, "lieu": salle}, "resume": excerpt,
    "texte": body[_type == "block"]{"ligne": pt::text(@)}.ligne, linkUrl, linkLabel,
    "films": films[]->{"id": ${ID_FILM}}.id,
    ${image("visuel", "image", "^.title")},
    ${image("vertical", "imageAccueil", "^.title")}
  },
  "emissions": *[_type == "emission" && defined(date) && defined(heure) && (date >= $depuis || defined(video))]{
    "id": _id, "titre": title, date, heure, duree, video, couleur, accroche, presentation, formule, entree, couleurDuFlyer,
    ${image("visuel", "visuel", '"Portrait de " + ^.title')}
  }
}`;

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * @param {unknown} valeur
 * @returns {Record<string, unknown>[]}
 */
function lignes(valeur) {
  return Array.isArray(valeur)
    ? valeur.filter((v) => v !== null && typeof v === "object").map((v) => /** @type {Record<string, unknown>} */ (v))
    : [];
}

/** @param {unknown} valeur  @returns {string | null} */
function lireDateIso(valeur) {
  return typeof valeur === "string" && DATE.test(valeur) ? valeur : null;
}

/** @param {unknown} valeur  @returns {string | null} */
function lireHeure(valeur) {
  return typeof valeur === "string" && HEURE.test(valeur.trim()) ? valeur.trim() : null;
}

/** @param {unknown} valeur  @returns {number | null} */
function lireNombre(valeur) {
  return typeof valeur === "number" && Number.isFinite(valeur) ? valeur : null;
}

/**
 * « Complet » ou « Annulée » ; rien s’il reste des places.
 * @param {unknown} valeur
 * @returns {{ etat?: "complet" | "annule" }}
 */
function lireEtat(valeur) {
  return valeur === "complet" || valeur === "annule" ? { etat: valeur } : {};
}

/** @param {unknown} valeur  @returns {string[]} */
function lireTextes(valeur) {
  return Array.isArray(valeur) ? valeur.map(lireTexte).filter((t) => t !== null) : [];
}

/**
 * Les champs facultatifs du flyer, seulement s’ils sont remplis : les
 * types les veulent absents, pas vides.
 * @param {Record<string, unknown>} ligne
 * @returns {{ accroche?: string, presentation?: string[], entree?: string, couleurDuFlyer?: import("./types.js").ChoixCouleurFlyer }}
 */
function texteDuFlyer(ligne) {
  const accroche = lireTexte(ligne.accroche);
  const presentation = lireTextes(ligne.presentation);
  const entree = lireTexte(ligne.entree);
  const couleurDuFlyer = lireChoixDeCouleur(ligne.couleurDuFlyer);
  return {
    ...(accroche ? { accroche } : {}),
    ...(presentation.length ? { presentation } : {}),
    ...(entree ? { entree } : {}),
    ...(couleurDuFlyer ? { couleurDuFlyer } : {}),
  };
}

/**
 * La version, comme le programme l’écrit : « VO » + « stfr » donne
 * « VOSTFR » ; sinon les deux champs à la suite (« VO italien st fr »).
 * @param {unknown} langue
 * @param {unknown} sousTitres
 * @returns {string}
 */
export function versionDuFilm(langue, sousTitres) {
  const vo = lireTexte(langue) ?? "";
  const st = lireTexte(sousTitres);
  if (!st) return vo;
  if (/^vo$/i.test(vo) && /^st\s*-?\s*fr$/i.test(st)) return "VOSTFR";
  return [vo, st].filter(Boolean).join(" ");
}

/**
 * @param {unknown} valeur
 * @returns {Tarif[]}
 */
function lireTarifs(valeur) {
  /** @type {Tarif[]} */
  const tarifs = [];
  for (const t of lignes(valeur)) {
    const cle = lireTexte(t.cle);
    const libelle = lireTexte(t.libelle);
    const prix = lireNombre(t.prix);
    if (cle && libelle && prix !== null && prix >= 0) tarifs.push({ cle, libelle, detail: lireTexte(t.detail), prix });
  }
  return tarifs;
}

/* L'avant-première, la première, la projection extraordinaire : cochées dans
   la fiche du film, avec leur jour et leur heure (le cinéma, 21.12.2026 : une
   première ne doit plus se dire « À l'affiche »). */
const PROJECTIONS = /** @type {const} */ ([
  ["premiere", "Première"],
  ["avant-premiere", "Avant-première"],
  ["projection-extraordinaire", "Projection extraordinaire"],
]);

/**
 * L’invité·e, sans le « (Première) en présence de » que le site écrit déjà,
 * s’il a été tapé dans la case.
 * @param {unknown} valeur
 * @returns {string | null}
 */
function lireInvite(valeur) {
  const texte = lireTexte(valeur);
  if (!texte) return null;
  return texte.replace(/^\s*(?:(?:avant-)?premi[eè]re\s+|projection extraordinaire\s+)?en pr[eé]sence d(?:e\s+|’|')/i, "").trim() || null;
}

/**
 * @param {string[]} statuts
 * @param {Record<string, unknown>} ligne
 * @returns {import("./types.js").Projection | null}
 */
function lireProjection(statuts, ligne) {
  const trouvee = PROJECTIONS.find(([cle]) => statuts.includes(cle));
  if (!trouvee) return null;
  return { nom: trouvee[1], date: lireDateIso(ligne.projectionDate), heure: lireHeure(ligne.projectionHeure) };
}

/**
 * @param {Record<string, unknown>} ligne
 * @returns {Film | null}
 */
function lireFilm(ligne) {
  const id = lireTexte(ligne.id);
  const titre = lireTexte(ligne.titre);
  if (!id || !titre) return null;
  const statuts = lireTextes(ligne.statuts);
  const prochainement = statuts.includes("prochainement");
  const genres = lireTextes(ligne.genres);
  /** @type {Film} */
  const film = {
    id,
    titre,
    realisation: lireTexte(ligne.director) ?? "",
    avec: null,
    pays: lireTexte(ligne.country) ?? "",
    annee: lireNombre(ligne.year) ?? 0,
    duree: lireNombre(ligne.duration) ?? 0,
    version: versionDuFilm(ligne.language, ligne.subtitles),
    age: lireTexte(ligne.ageRating) ?? "",
    genre: lireTexte(ligne.typeDeFilm) ?? genres.join(" · "),
    resume: lireTexte(ligne.synopsis) ?? "",
    mention: null,
    bandeAnnonce: lireAdresseWeb(ligne.trailerUrl),
    liens: [],
    aLAffiche: statuts.includes("a-laffiche"),
    prochainement,
    sortie: prochainement ? lireDateIso(ligne.releaseDate) : null,
    affiche: null,
    titreOriginal: null,
    presence: lireInvite(ligne.presence),
    presenceJour: lireDateIso(ligne.presenceDate),
    photos: [],
    projection: lireProjection(statuts, ligne),
  };
  /* L’affiche, le titre original, les images et l’article de presse se
     lisent comme le catalogue les lit (sanity.js, catalogue.js). */
  return completerFilm(film, lireFiche(ligne));
}

/**
 * @param {Record<string, unknown>} ligne
 * @returns {Seance | null}
 */
function lireSeance(ligne) {
  const id = lireTexte(ligne.id);
  const filmId = lireTexte(ligne.filmId);
  const date = lireDateIso(ligne.date);
  const heure = lireHeure(ligne.heure);
  if (!id || !filmId || !date || !heure) return null;
  return { id, filmId, date, heure, ...lireEtat(ligne.status) };
}

/**
 * @param {Record<string, unknown>} ligne
 * @returns {Soiree | null}
 */
function lireSoiree(ligne) {
  const id = lireTexte(ligne.id);
  const titre = lireTexte(ligne.titre);
  const date = lireDateIso(ligne.date);
  const heure = lireHeure(ligne.ouverture);
  if (!id || !titre || !date || !heure) return null;
  /** @type {Passage[]} */
  const lineUp = [];
  for (const p of lignes(ligne.lineUp)) {
    const nom = lireTexte(p.nom);
    const debut = lireHeure(p.debut);
    if (nom && debut) lineUp.push({ debut, nom, precision: lireTexte(p.precision) ?? "" });
  }
  const reseaux = reseauxDuLineUp(lignes(ligne.lineUp));
  return {
    id,
    titre,
    date,
    heure,
    fin: lireHeure(ligne.fin),
    description: lireTexte(ligne.description),
    lineUp,
    ...(reseaux.length > 0 ? { reseaux } : {}),
    age: lireTexte(ligne.age),
    tarifs: lireTarifs(ligne.tarifs),
    affiche: lireImage(ligne.affiche),
    ...texteDuFlyer(ligne),
    ...lireEtat(ligne.status),
  };
}

/**
 * « 18:00 » + 180 minutes = « 21:00 » (après minuit : l’heure du lendemain).
 * @param {string} heure
 * @param {number} minutes
 * @returns {string}
 */
function heurePlus(heure, minutes) {
  const [h, m] = heure.split(":").map(Number);
  const total = (((h ?? 0) * 60 + (m ?? 0) + minutes) % 1440 + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * Le live est-il en cours, à l’heure de l’ordinateur du visiteur ?
 * @param {string} date
 * @param {string} heure
 * @param {number} duree
 * @param {Date} maintenant
 * @returns {boolean}
 */
function enDirect(date, heure, duree, maintenant) {
  const debut = new Date(`${date}T${heure}:00`);
  const fin = new Date(debut.getTime() + duree * 60_000);
  return maintenant >= debut && maintenant < fin;
}

/**
 * @param {Record<string, unknown>} ligne
 * @param {Date} maintenant
 * @returns {Emission | null}
 */
function lireEmission(ligne, maintenant) {
  const id = lireTexte(ligne.id);
  const titre = lireTexte(ligne.titre);
  const date = lireDateIso(ligne.date);
  const heure = lireHeure(ligne.heure);
  if (!id || !titre || !date || !heure) return null;
  const duree = lireNombre(ligne.duree) ?? DUREE_LIVE;
  const formule = lireTexte(ligne.formule);
  return {
    id,
    titre,
    date,
    heure,
    fin: heurePlus(heure, duree),
    enDirect: enDirect(date, heure, duree, maintenant),
    video: lireAdresseWeb(ligne.video),
    visuel: lireImage(ligne.visuel),
    couleur: ligne.couleur === true,
    ...texteDuFlyer(ligne),
    ...(formule ? { formule } : {}),
  };
}

/** Un compte Instagram tel que le Studio l’écrit (« @nom.du.compte »). */
const COMPTE_INSTAGRAM = /^@?([A-Za-z0-9._]{1,30})$/;

/**
 * Les comptes des artistes du line-up, pour la case Réseaux sociaux de la
 * soirée (le client, 14.12.2026 : « j'ai rajouté à la main l'insta du
 * collectif de djays mais il est pas actif. Comme pour les films il nous
 * faudrait une case Réseaux sociaux dans la page de tous les
 * événements ») : l’Instagram de la fiche d’artiste, puis « Où
 * l’écouter ». Un même lien n’est donné qu’une fois.
 * @param {Record<string, unknown>[]} passages
 * @returns {import("./types.js").Lien[]}
 */
function reseauxDuLineUp(passages) {
  /** @type {import("./types.js").Lien[]} */
  const liens = [];
  const deja = new Set();
  /** @param {string} genre @param {string} source @param {string | null} url */
  const ajouter = (genre, source, url) => {
    if (!url || deja.has(url)) return;
    deja.add(url);
    liens.push({ genre, source, url });
  };
  for (const p of passages) {
    const nom = lireTexte(p.nom) ?? "";
    const compte = COMPTE_INSTAGRAM.exec(lireTexte(p.instagram) ?? "")?.[1];
    if (compte) ajouter("Instagram", `@${compte}`, `https://www.instagram.com/${compte}/`);
    for (const l of lignes(p.liens)) ajouter(lireTexte(l.label) ?? "Écouter", nom, lireAdresseWeb(l.url));
  }
  return liens;
}

/**
 * Les jours de fermeture, un par date (deux cases « Fermé pour travaux » le
 * même jour, une par vague, ne s’annoncent qu’une fois), dans l’ordre.
 * @param {unknown} valeur
 * @returns {Fermeture[]}
 */
function lireFermetures(valeur) {
  /** @type {Map<string, Fermeture>} */
  const parJour = new Map();
  for (const ligne of lignes(valeur)) {
    const date = lireDateIso(ligne.date);
    const libelle = lireTexte(ligne.libelle);
    if (date && libelle && !parJour.has(date)) parJour.set(date, { date, libelle });
  }
  return [...parJour.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Les projections privées, dans l’ordre : elles tiennent leur salle à leur
 * heure, comme un film (le client, 15.12.2026 : « il faut encore que cette
 * info apparaisse dans l’agenda général »). Sans heure, une case est
 * laissée de côté.
 * @param {unknown} valeur
 * @returns {ProjectionPrivee[]}
 */
function lirePrivees(valeur) {
  /** @type {ProjectionPrivee[]} */
  const privees = [];
  for (const ligne of lignes(valeur)) {
    const date = lireDateIso(ligne.date);
    const heure = lireHeure(ligne.heure);
    const libelle = lireTexte(ligne.libelle);
    if (date && heure && libelle) privees.push({ date, heure, libelle, salle: lireTexte(ligne.salle) ?? "Salle" });
  }
  return privees.sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure));
}

/**
 * @param {Record<string, unknown>} ligne
 * @returns {import("./types.js").EvenementDuLieu | null}
 */
function lireEvenement(ligne) {
  const id = lireTexte(ligne.id);
  const titre = lireTexte(ligne.titre);
  const dateDebut = lireDateIso(ligne.dateDebut);
  if (!id || !titre || !dateDebut) return null;
  /** @type {import("./types.js").DateDEvenement[]} */
  const dates = [];
  for (const d of lignes(ligne.dates)) {
    const date = lireDateIso(d.date);
    if (date) dates.push({ date, heure: lireHeure(d.heure), lieu: lireTexte(d.lieu) });
  }
  const url = lireAdresseWeb(ligne.linkUrl);
  const visuel = lireImage(ligne.visuel);
  const vertical = lireImage(ligne.vertical);
  return {
    id,
    titre,
    genre: lireTexte(ligne.typeEvenement),
    dateDebut,
    dateFin: lireDateIso(ligne.dateFin),
    heureDebut: lireHeure(ligne.heureDebut),
    heureFin: lireHeure(ligne.heureFin),
    dates,
    resume: lireTexte(ligne.resume),
    texte: lireTextes(ligne.texte),
    films: lireTextes(ligne.films),
    lien: url ? { genre: "Lien", source: lireTexte(ligne.linkLabel) ?? "En savoir plus", url } : null,
    visuel: visuel ?? vertical,
    affiche: vertical ?? visuel,
  };
}

/**
 * Le programme du lieu, tel qu’il est publié dans Sanity.
 * @param {Date} [maintenant]
 * @returns {Promise<Programme>}
 */
export async function programmeDeSanity(maintenant = new Date()) {
  const aujourdhui = isoLocal(maintenant);
  const brut = await requeteSanity(REQUETE, {
    depuis: decalerDate(aujourdhui, -JOURS_PASSES),
    fermetures: LIBELLES_FERMETURE,
    aujourdhui,
  });
  if (!brut || typeof brut !== "object") throw new Error("Sanity n’a pas renvoyé de programme.");
  const r = /** @type {Record<string, unknown>} */ (brut);
  return {
    films: lignes(r.films)
      .map(lireFilm)
      .filter((f) => f !== null),
    seances: lignes(r.seances)
      .map(lireSeance)
      .filter((s) => s !== null),
    tarifsCinema: lireTarifs(r.tarifsCinema),
    soirees: lignes(r.soirees)
      .map(lireSoiree)
      .filter((s) => s !== null)
      .sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure)),
    emissions: lignes(r.emissions)
      .map((l) => lireEmission(l, maintenant))
      .filter((e) => e !== null),
    fermetures: lireFermetures(r.fermetures),
    privees: lirePrivees(r.privees),
    evenements: lignes(r.evenements)
      .map(lireEvenement)
      .filter((e) => e !== null),
    aujourdhui,
  };
}
