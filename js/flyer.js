// @ts-check
/* Minimum : la machine à flyers (croquis du client, 26.11.2026 ; texte
   revu le 04.12.2026 avec celui de South Garden). Le site compose le
   flyer tout seul.

   - La forme de la photo décide, comme le client l’a écrit (« modèle
     analogique », 09.12.2026 : « si l’image est en portrait, on écrit
     dessus ; si l’image est carrée, on met une bande de couleur avec le
     texte dessus ; si l’image est en paysage, Sanity en fait un carré en
     rajoutant une bande en bas de l’image avec le texte » ; le 11.12.2026,
     pour South Garden : « il ne faut pas le croper davantage : la machine
     complète le format original en ajoutant une bande ». Eliott, le
     13.12.2026 : « est-ce que la machine à flyers c’est comme il a
     demandé ? ») :
       en hauteur  un flyer en 2:3, comme une affiche de film : la photo le
                   remplit, tout le texte s’écrit dessus, en bas, en blanc
                   sur un voile sombre ;
       carrée,     un flyer carré : la photo entière en haut ; en bas, la
       en largeur  bande verte avec tout le texte en noir, le nom en haut,
                   le jour, les heures et le prix en bas. Sous une photo en
                   largeur, la bande complète le carré ; quand son texte
                   demande plus de place (une photo carrée, une en 4:3),
                   elle se pose sur le bas de la photo, sans la rogner.
     Sans photo, la bande fait tout le flyer.
   - La bande est verte, en grand aplat (le client, 12.12.2026 : « pas le
     rose, qui est une des trois couleurs du lieu : essaie avec le vert et
     des grands aplats »).
   - Tout le texte est à la même taille, en capitales (le client,
     12.12.2026 : « il faut que les caractères soient tous de la même
     taille sur les flyers et tous en majuscules »).

     #SOUTHGARDENLOVESYOU        le nom (ou l’accroche)
     DJ COLLECTIVE / NEUCHÂTEL   qui c’est, d’où
     @MINIMUM                    où
     VENDREDI                    quand, et quoi
     18 DÉCEMBRE 2026
     SET+STREAM / 18H00–21H00
     ENTRÉE LIBRE                le prix

   Ni « LIVE YOUTUBE » ni « EN DIRECT » (10.12.2026). Un portrait passe en
   noir et blanc ; l’affiche d’une soirée garde ses couleurs. */

import { echapper } from "./format.js";
import { formatDuFlyer, formeDeLaPhoto, taillePourLeNom } from "./flyer-forme.js";
import { dateLongueFlyer, heuresFlyer, heuresLues, jourEtDateFlyer } from "./flyer-heures.js";
import { sourcesImage } from "./images.js";

/** @typedef {import("./types.js").Emission} Emission */
/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").Soiree} Soiree */

/** Où tout se passe : la ligne « @MINIMUM » de chaque flyer. */
const LIEU = "@Minimum";

/**
 * @typedef {Object} ReglagesFlyer
 * @property {string} lien        Adresse du flyer, déjà relative à la page.
 * @property {string} [attributs] Attributs en plus (aria-hidden pour les copies du mur).
 * @property {boolean} [prioritaire]  Image à charger en priorité.
 * @property {string} [tailles]   Attribut sizes de l’image.
 */

/**
 * Ce qu’un flyer montre.
 * @typedef {Object} Contenu
 * @property {Image | null} image
 * @property {boolean} noirEtBlanc   Le portrait d’un live : en noir et blanc.
 * @property {string} nom            En grand.
 * @property {string[]} presentation Sous le nom : qui, d’où.
 * @property {string} date           AAAA-MM-JJ
 * @property {string | null} formule
 * @property {string} heure          HH:MM
 * @property {string | null} fin     HH:MM
 * @property {string | null} entree
 * @property {string} description    Pour les lecteurs d’écran.
 */

/**
 * Un bloc de lignes, chacune dans son span ; les lignes vides sautent.
 * @param {Array<string | null>} lignes
 * @returns {string}
 */
function bloc(lignes) {
  const pleines = lignes.filter((l) => l !== null && l !== "");
  if (pleines.length === 0) return "";
  return `<span class="flyer__lignes">${pleines.map((l) => `<span>${echapper(String(l))}</span>`).join("")}</span>`;
}

/**
 * La photo du flyer, et le texte qui s’écrit dessus, s’il y en a.
 * @param {Image} photo
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @param {string} infos  Le texte écrit sur la photo, en HTML ; vide : rien dessus.
 * @returns {string}
 */
function photoHTML(photo, racine, reglages, infos) {
  const { src, srcset, sizes } = sourcesImage(photo, racine, [320, 480, 720, 1080], reglages.tailles ?? "(min-width: 56rem) 25vw, 50vw");
  const variantes = srcset ? ` srcset="${echapper(srcset)}" sizes="${echapper(sizes)}"` : "";
  return (
    `<span class="flyer__photo">` +
    `<img class="flyer__image" src="${echapper(src)}"${variantes} width="${photo.largeur ?? 480}" height="${photo.hauteur ?? 720}"` +
    ` alt="" decoding="async"` +
    `${reglages.prioritaire ? ' fetchpriority="high"' : ""}>` +
    (infos ? `<span class="flyer__infos" aria-hidden="true">${infos}</span>` : "") +
    `</span>`
  );
}

/**
 * Un flyer, en lien, selon la forme de la photo : en hauteur, en 2:3, tout
 * le texte sur la photo ; carrée ou en largeur, un carré, la photo entière
 * en haut et la bande verte en bas, avec tout le texte.
 * @param {Contenu} contenu
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
function composer(contenu, racine, reglages) {
  const { image } = contenu;
  /* En hauteur, tout le texte sur la photo ; sinon, tout sur la bande, en bas. */
  const surLaPhoto = image ? formeDeLaPhoto(image) === "hauteur" : false;
  const classes = ["flyer"];
  if (!image) classes.push("flyer--sans-image");
  if (surLaPhoto) classes.push("flyer--en-hauteur");
  const format = formatDuFlyer(image);
  if (format === "carre") classes.push("flyer--carre");
  if (image && contenu.noirEtBlanc) classes.push("flyer--noir-et-blanc");
  const nom = `<span class="flyer__nom"><span>${echapper(contenu.nom)}</span></span>` + bloc([...contenu.presentation, LIEU]);
  const quand = [...jourEtDateFlyer(contenu.date), contenu.formule, heuresFlyer(contenu.heure, contenu.fin)];
  const infos = bloc(quand) + bloc([contenu.entree]);
  /* Sur la bande, le nom en haut, le jour, les heures et le prix en bas. */
  const bande = `<span class="flyer__bande" aria-hidden="true"><span class="flyer__groupe">${nom}</span><span class="flyer__groupe">${infos}</span></span>`;
  const photo = image ? photoHTML(image, racine, reglages, surLaPhoto ? nom + infos : "") : "";
  /* Une seule taille pour tout le texte du flyer (le client, 12.12.2026 :
     « il faut que les caractères soient tous de la même taille sur les
     flyers et tous en majuscules ») : celle où le plus long mot, du nom
     comme des autres lignes, tient dans la largeur. */
  const tout = [contenu.nom, ...contenu.presentation, LIEU, ...quand, contenu.entree].filter(Boolean).join(" ");
  return (
    `<a class="${classes.join(" ")}" href="${echapper(reglages.lien)}" data-format="${format}"` +
    ` data-em="${taillePourLeNom(tout)}"` +
    ` aria-label="${echapper(contenu.description)}"${reglages.attributs ?? ""}>` +
    photo +
    (surLaPhoto ? "" : bande) +
    `</a>`
  );
}

/**
 * Le flyer d’un live, en lien.
 * @param {Emission} live
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
export function flyerHTML(live, racine, reglages) {
  const formule = live.formule ?? null;
  const fin = live.fin ?? null;
  const entree = live.entree ?? null;
  const presentation = live.presentation ?? [];
  const description = [
    `${formule ?? "Live YouTube"} : ${live.titre}`,
    ...presentation,
    dateLongueFlyer(live.date),
    heuresLues(live.heure, fin),
    entree,
  ]
    .filter(Boolean)
    .join(", ");
  return composer(
    {
      image: live.visuel,
      noirEtBlanc: !live.couleur,
      nom: live.accroche ?? live.titre,
      presentation,
      date: live.date,
      formule,
      heure: live.heure,
      fin,
      entree,
      description,
    },
    racine,
    reglages
  );
}

/**
 * Le flyer d’une soirée du club : son affiche en couleur, et le même texte
 * qu’un live (l’accroche à la place du nom, qui et d’où, le prix), quand la
 * fiche le donne (South Garden, au club le 18.12.2026).
 * @param {Soiree} soiree
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
export function flyerSoireeHTML(soiree, racine, reglages) {
  const presentation = soiree.presentation ?? [];
  const entree = soiree.entree ?? null;
  const description = [soiree.titre, ...presentation, dateLongueFlyer(soiree.date), heuresLues(soiree.heure, soiree.fin), entree]
    .filter(Boolean)
    .join(", ");
  return composer(
    {
      image: soiree.affiche,
      noirEtBlanc: false,
      nom: soiree.accroche ?? soiree.titre,
      presentation,
      date: soiree.date,
      formule: null,
      heure: soiree.heure,
      fin: soiree.fin,
      entree,
      description,
    },
    racine,
    reglages
  );
}
