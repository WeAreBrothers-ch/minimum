// @ts-check
/* Minimum : la machine à flyers (croquis du client, 26.11.2026 ; texte
   revu le 04.12.2026 avec celui de South Garden ; mise en page revue les
   13 et 14.12.2026). Le site compose le flyer tout seul.

   - La photo en haut, de toute la largeur, en 4:3, comme sur le flyer de
     South Garden, pour toutes les photos (le client, 15.12.2026 au soir :
     « garder strictement le layout du flyer de South Garden pour tous
     les flyers suivants ») : recadrée d’après le recadrage et le point
     d’intérêt choisis dans Sanity, sinon en gardant le haut (« c'est
     important que je puisse croper l'image manuellement »). Du 13 au
     15.12.2026, elle restait entière, à sa forme (« il ne faut pas croper
     les photos »), et le texte s’écrivait sur une photo en hauteur.
     Dessous, la bande
     de couleur, avec tout le texte, en noir. En premier le nom, de bout en
     bout (le client, 14.12.2026 : « SOUTH GARDEN doit prendre toute la
     largeur » ; Eliott, le même jour : « mets south garden encore plus
     gros et en noir, faut qu’il remplisse de bout en bout ») : le bord de
     la photo coupe le haut de ses lettres, comme le titre du Temps que le
     client a donné en modèle (Eliott : « le titre des flyers doit couper
     l’image comme sur cet exemple, pas directement sur l’image »). Puis,
     collés dessous, qui et d’où, « @MINIMUM », le jour, les heures et le
     prix (le client, 14.12.2026 : « merci de coller le texte (pas
     d’espace entre @minimum et vendredi) ») : le vert qui reste est en
     bas, le pied, toujours le même (« le pied de page bloqué à 25mm »).
     Le flyer est en 2:3 comme une affiche de cinéma, toujours (le client,
     13.12.2026 : « que les flyers aient la même taille que les images de
     cinéma ») : la bande complète le format. Sans photo, la bande fait
     tout le flyer, le nom en haut.
   - Le vert acide (le client, 13.12.2026 : « un vert plus acide, moins
     garden center »), ou, depuis le 15.12.2026, au choix dans Sanity, un
     jaune, un rose, un orange ou un bleu fluo, ou au hasard, toujours le
     texte en noir (js/flyer-couleurs.js). Le rose fluo en alternance,
     ajouté le 13.12.2026, était retiré le soir même (Eliott : « pour
     l’instant laisse une couleur pour les flyers »).
   - Tout le texte en capitales (le client, 12.12.2026 : « il faut que les
     caractères soient tous de la même taille sur les flyers et tous en
     majuscules », redit le 14.12.2026 : « et tous les caractères de la
     même taille merci »). Cette taille est celle où le nom va de bout en
     bout, tant que la photo n’y perd pas de place (flyer-forme.js). Un nom
     trop long passe sur deux lignes, la plus large de bout en bout. Du
     matin au soir du 14.12.2026, le nom était plus grand que le reste
     (85 % du nom au plus), avec un écart entre le haut et le bas.

     SOUTH GARDEN                de bout en bout, coupé par la photo : le nom (ou l’accroche)
     DJ COLLECTIVE / NEUCHÂTEL   qui c’est, d’où
     @MINIMUM                    où
     VENDREDI 18                 quand (le client, 14.12.2026 : « mets le 18
     DÉCEMBRE                    après vendredi et le décembre à la ligne, et
     2026                        2026 à la ligne »), et quoi
     SET+STREAM / 18H00–21H00
     ENTRÉE LIBRE                le prix

   Ni « LIVE YOUTUBE » ni « EN DIRECT » (10.12.2026). Un portrait passe en
   noir et blanc ; l’affiche d’une soirée garde ses couleurs.

   Une soirée annulée (« État de la vente » dans Sanity) garde son flyer,
   avec « ANNULÉ » en blanc, de bout en bout, sur le bas de la photo, collé
   au-dessus du nom (le client, 15.12.2026 : « mets juste ANNULE en grand
   et en blanc sur le bas de l'image collé au dessus du texte BORAT LIVE
   SURPRISE : que ça prenne vraiment toute la largeur du flyer »). Sans
   photo, en noir, en haut. Une soirée complète, de même avec « COMPLET »
   (le client, 15.12.2026 : « si j'annonce que la soirée Borat est complète
   j'ai l'impression que ça ne change rien sur le site »). */

import { echapper } from "./format.js";
import { couleurDuFlyer } from "./flyer-couleurs.js";
import { approcheGauche, cadreDeLaPhoto, ceQueFaitLaMachine } from "./flyer-forme.js";
import { dateLongueFlyer, heuresFlyer, heuresLues, jourEtDateFlyer } from "./flyer-heures.js";
import { sourcesImage } from "./images.js";

/** @typedef {import("./types.js").Emission} Emission */
/** @typedef {import("./types.js").Image} Image */
/** @typedef {import("./types.js").Soiree} Soiree */
/** @typedef {import("./types.js").FormatCase} FormatCase */
/** @typedef {import("./types.js").CouleurFlyer} CouleurFlyer */

/** Où tout se passe : la ligne « @MINIMUM » de chaque flyer. */
const LIEU = "@Minimum";

/** Ce qu’on écrit sur le flyer d’une soirée annulée ou complète, comme le
    client l’a écrit (15.12.2026). */
export const ETATS_DU_FLYER = /** @type {const} */ ({ annule: "Annulé", complet: "Complet" });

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
 * @property {CouleurFlyer} fond     Vert acide, ou jaune, rose, orange ou bleu fluo (js/flyer-couleurs.js).
 * @property {string} nom            En grand.
 * @property {string[]} presentation Sous le nom : qui, d’où.
 * @property {string} date           AAAA-MM-JJ
 * @property {string | null} formule
 * @property {string} heure          HH:MM
 * @property {string | null} fin     HH:MM
 * @property {string | null} entree
 * @property {"annule" | "complet" | null} etat  « ANNULÉ » ou « COMPLET » sur la photo.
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
  return `<span class="flyer__lignes">${pleines.map((l) => ligneHTML(String(l))).join("")}</span>`;
}

/**
 * Une ligne du flyer, qui recule du blanc de sa première lettre pour
 * coller au bord gauche (flyer-forme.js, approcheGauche).
 * @param {string} ligne
 * @returns {string}
 */
function ligneHTML(ligne) {
  const approche = approcheGauche(ligne);
  return `<span${approche ? ` data-approche="${approche}"` : ""}>${echapper(ligne)}</span>`;
}

/**
 * La photo du flyer, en 4:3 comme celle de South Garden : une image de
 * Sanity arrive déjà recadrée (cadreDeLaPhoto, le paramètre rect) ; une
 * image du site, la case la recadre (css/flyer.css, en gardant le haut).
 * Ses mesures (width, height) donnent sa forme avant qu’elle n’arrive :
 * la mise en page ne saute pas.
 * @param {Image} photo
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @param {"annule" | "complet" | null} etat   « ANNULÉ » ou « COMPLET » sur le bas de la photo.
 * @returns {string}
 */
function photoHTML(photo, racine, reglages, etat) {
  const cadre = cadreDeLaPhoto(photo);
  const recadree = cadre ? { ...photo, cadre, largeur: cadre.largeur, hauteur: cadre.hauteur } : photo;
  const { src, srcset, sizes } = sourcesImage(recadree, racine, [320, 480, 720, 1080], reglages.tailles ?? "(min-width: 56rem) 25vw, 50vw");
  const variantes = srcset ? ` srcset="${echapper(srcset)}" sizes="${echapper(sizes)}"` : "";
  return (
    `<span class="flyer__photo">` +
    `<img class="flyer__image" src="${echapper(src)}"${variantes} width="${recadree.largeur ?? 480}" height="${recadree.hauteur ?? 360}"` +
    ` alt="" decoding="async"` +
    `${reglages.prioritaire ? ' fetchpriority="high"' : ""}>` +
    (etat ? etatHTML(etat) : "") +
    `</span>`
  );
}

/**
 * « ANNULÉ » ou « COMPLET », de bout en bout (css/flyer.css, .flyer__etat) :
 * sur le bas de la photo, en blanc ; sans photo, en haut de la bande, en noir.
 * @param {"annule" | "complet"} etat
 * @returns {string}
 */
function etatHTML(etat) {
  return `<span class="flyer__etat flyer__etat--${etat}" aria-hidden="true">${echapper(ETATS_DU_FLYER[etat])}</span>`;
}

/**
 * Les lignes du flyer, dans l’ordre : le nom ; puis, sur la bande, qui et
 * d’où, « @Minimum » (haut), le jour et la date, la formule, les heures,
 * le prix (quand).
 * @param {Contenu} contenu
 * @returns {{ haut: Array<string | null>, quand: Array<string | null>, bande: string[] }}
 */
function lignesDu(contenu) {
  const haut = [...contenu.presentation, LIEU];
  const quand = [...jourEtDateFlyer(contenu.date), contenu.formule, heuresFlyer(contenu.heure, contenu.fin), contenu.entree];
  const bande = [...haut, ...quand].filter((l) => l !== null && l !== "").map(String);
  return { haut, quand, bande };
}

/**
 * Les attributs qui disent à css/flyer.css la taille du texte (en pour
 * cent de la largeur du flyer, au centième : 10,07 → « 10 », « 0 » et
 * « 7 »). Des attributs et non un style : la politique de sécurité du site
 * (.htaccess) refuse les attributs style.
 * @param {{ taille: number }} forme
 * @returns {string}
 */
function mesuresHTML(forme) {
  const centiemes = Math.round(forme.taille * 100);
  return ` data-taille-u="${Math.floor(centiemes / 100)}" data-taille-d="${Math.floor(centiemes / 10) % 10}" data-taille-c="${centiemes % 10}"`;
}

/**
 * Un flyer, en lien, celui de South Garden pour toutes les photos : la
 * photo en haut, de toute la largeur, en 4:3, la bande de couleur dessous
 * avec tout le texte, le nom en premier, collé au bord de la photo ; en
 * 2:3, comme une affiche de film (flyer-forme.js).
 * @param {Contenu} contenu
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
function composer(contenu, racine, reglages) {
  const { image } = contenu;
  const { haut, quand, bande } = lignesDu(contenu);
  const forme = ceQueFaitLaMachine(image, contenu.nom, bande);
  const classes = ["flyer"];
  if (!image) classes.push("flyer--sans-image");
  if (image && contenu.noirEtBlanc) classes.push("flyer--noir-et-blanc");
  if (contenu.fond !== "vert") classes.push(`flyer--${contenu.fond}`);
  if (contenu.etat) classes.push(`flyer--${contenu.etat}`);
  /* Sur la bande, le nom, puis, collés dessous, qui et où, le jour, les
     heures et le prix. */
  const nom = forme.lignesDuNom.map(ligneHTML).join("");
  const enTete = contenu.etat && !image ? etatHTML(contenu.etat) : "";
  const texte = `<span class="flyer__bande" aria-hidden="true">${enTete}<span class="flyer__nom">${nom}</span>${bloc([...haut, ...quand])}</span>`;
  return (
    `<a class="${classes.join(" ")}" href="${echapper(reglages.lien)}" data-format="${forme.format}"${mesuresHTML(forme)}` +
    ` aria-label="${echapper(contenu.description)}"${reglages.attributs ?? ""}>` +
    (image ? photoHTML(image, racine, reglages, contenu.etat) : "") +
    texte +
    `</a>`
  );
}

/**
 * Ce que montre le flyer d’un live.
 * @param {Emission} live
 * @returns {Contenu}
 */
function contenuLive(live) {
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
  return {
    image: live.visuel,
    noirEtBlanc: !live.couleur,
    fond: couleurDuFlyer(live.couleurDuFlyer, live.id),
    nom: live.accroche ?? live.titre,
    presentation,
    date: live.date,
    formule,
    heure: live.heure,
    fin,
    entree,
    etat: null,
    description,
  };
}

/**
 * Ce que montre le flyer d’une soirée du club : son affiche en couleur, et
 * le même texte qu’un live (l’accroche à la place du nom, qui et d’où, le
 * prix), quand la fiche le donne.
 * @param {Soiree} soiree
 * @returns {Contenu}
 */
function contenuSoiree(soiree) {
  const presentation = soiree.presentation ?? [];
  const entree = soiree.entree ?? null;
  const etat = soiree.etat ?? null;
  const description = [
    etat ? `${ETATS_DU_FLYER[etat]} : ${soiree.titre}` : soiree.titre,
    ...presentation,
    dateLongueFlyer(soiree.date),
    heuresLues(soiree.heure, soiree.fin),
    entree,
  ]
    .filter(Boolean)
    .join(", ");
  return {
    image: soiree.affiche,
    noirEtBlanc: false,
    fond: couleurDuFlyer(soiree.couleurDuFlyer, soiree.id),
    nom: soiree.accroche ?? soiree.titre,
    presentation,
    date: soiree.date,
    formule: null,
    heure: soiree.heure,
    fin: soiree.fin,
    entree,
    etat,
    description,
  };
}

/**
 * Le flyer d’un live, en lien.
 * @param {Emission} live
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
export function flyerHTML(live, racine, reglages) {
  return composer(contenuLive(live), racine, reglages);
}

/**
 * Le flyer d’une soirée du club (South Garden, au club le 18.12.2026).
 * @param {Soiree} soiree
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
export function flyerSoireeHTML(soiree, racine, reglages) {
  return composer(contenuSoiree(soiree), racine, reglages);
}

/**
 * La forme d’un flyer : 2:3, les lignes du nom et la taille de tout le
 * texte (en pour cent de sa largeur).
 * @typedef {{ format: FormatCase, lignesDuNom: string[], taille: number }} Forme
 */

/**
 * @param {Contenu} contenu
 * @returns {Forme}
 */
function formeDu(contenu) {
  return ceQueFaitLaMachine(contenu.image, contenu.nom, lignesDu(contenu).bande);
}

/**
 * La forme du flyer d’un live : sa case dans le mur (format), et ce que la
 * page de la machine en dit.
 * @param {Emission} live
 * @returns {Forme}
 */
export function formeDuFlyerLive(live) {
  return formeDu(contenuLive(live));
}

/**
 * La forme du flyer d’une soirée.
 * @param {Soiree} soiree
 * @returns {Forme}
 */
export function formeDuFlyerSoiree(soiree) {
  return formeDu(contenuSoiree(soiree));
}

