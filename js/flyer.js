// @ts-check
/* Minimum : la machine à flyers (croquis du client, 26.11.2026 ; texte
   revu le 04.12.2026 avec celui de South Garden ; mise en page revue le
   11.12.2026, d’après les posts du Pavillon Sicli : « fais exactement ce
   que Vladimir a fait », le client). Le site compose le flyer tout seul.

   - Pas de cadre : « si le texte mord sur l’image, il n’y a pas besoin de
     cadre : on voit que c’est un tout » (le client). En haut, un grand
     aplat vert, le texte en noir : le nom, qui et d’où, « @MINIMUM »
     (12.12.2026, le client : « pas le rose, qui est une des trois
     couleurs du lieu : essaie avec le vert et des grands aplats » ;
     avant, la bande était rose). Dessous, la photo, entière. Le texte continue sur la
     photo, sans étiquette : le jour, les heures et le prix, en noir sur
     une photo claire, en blanc sur une photo sombre (flyer-ton.js).
   - Tout le texte est à la même taille, en capitales, et passe de l’aplat
     à la photo sans changer d’interligne (« utilise des caractères plus
     gros et déborde franchement sur l’image », 11.12.2026 ; « il faut que
     les caractères soient tous de la même taille sur les flyers et tous
     en majuscules », 12.12.2026, le client).
   - L’aplat a juste la hauteur de son texte (Eliott, 12.12.2026 : « trop
     épaisse, trop d’espace inutile ») ; le flyer a la forme de la photo
     plus l’aplat (flyer-forme.js). Sans image : l’aplat seul.
   - La forme de la photo décide (« modèle analogique » du client,
     09.12.2026 : « si l’image est en portrait, on écrit dessus ; si
     l’image est carrée, on met une bande de couleur avec le texte
     dessus » ; Eliott, le 12.12.2026 au soir : « pour portrait fais comme
     il a demandé, pour paysage tu laisses comme c’est, et pour carré tu
     fais comme il a demandé ») :
       en hauteur  pas de bande : tout le texte, du nom au prix, s’écrit
                   sur la photo, qui garde sa forme de portrait ;
       carrée      tout le texte sur la bande verte, en haut ; la photo
                   dessous, sans rien dessus ;
       en largeur  la bande verte en haut avec le nom, et le jour, les
                   heures et le prix qui continuent sur la photo (comme
                   avant).

     #SOUTHGARDENLOVESYOU        le nom (ou l’accroche)   } la bande
     DJ COLLECTIVE / NEUCHÂTEL   qui c’est, d’où          }
     @MINIMUM                    où                       }
     VENDREDI                    quand, et quoi   } sur la photo
     18 DÉCEMBRE 2026                             }
     SET+STREAM / 18H00–21H00                     }
     ENTRÉE LIBRE                le prix          }

   Ni « LIVE YOUTUBE » ni « EN DIRECT » (10.12.2026). Un portrait passe en
   noir et blanc ; l’affiche d’une soirée garde ses couleurs. */

import { echapper } from "./format.js";
import { formatDuFlyer, formeDeLaPhoto, taillePourLeNom } from "./flyer-forme.js";
import { dateLongueFlyer, heuresFlyer, heuresLues, jourEtDateFlyer } from "./flyer-heures.js";
import { photoSombre } from "./flyer-ton.js";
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
 * Un flyer, en lien, selon la forme de la photo : en hauteur, tout le
 * texte sur la photo ; carrée, tout le texte sur la bande, la photo
 * dessous ; en largeur, la bande (le nom, qui et d’où, « @MINIMUM »), puis
 * la photo, le jour, les heures et le prix dessus.
 * @param {Contenu} contenu
 * @param {string} racine
 * @param {ReglagesFlyer} reglages
 * @returns {string}
 */
function composer(contenu, racine, reglages) {
  const { image } = contenu;
  const forme = image ? formeDeLaPhoto(image) : null;
  /* En hauteur, tout le texte sur la photo ; carrée, rien sur la photo. */
  const surLaPhoto = forme === "hauteur";
  const toutSurLaBande = forme === "carree";
  const classes = ["flyer"];
  if (!image) classes.push("flyer--sans-image");
  if (surLaPhoto) classes.push("flyer--en-hauteur");
  if (toutSurLaBande) classes.push("flyer--carree");
  if (image && contenu.noirEtBlanc) classes.push("flyer--noir-et-blanc");
  /* Le texte sur la photo : noir, ou blanc si elle est sombre (flyer-ton.js). */
  const texteSurLaPhoto = image !== null && !toutSurLaBande;
  if (texteSurLaPhoto && photoSombre(image.url)) classes.push("flyer--photo-sombre");
  const nom = `<span class="flyer__nom"><span>${echapper(contenu.nom)}</span></span>` + bloc([...contenu.presentation, LIEU]);
  const quand = [...jourEtDateFlyer(contenu.date), contenu.formule, heuresFlyer(contenu.heure, contenu.fin)];
  const infos = bloc(quand) + bloc([contenu.entree]);
  const bande = surLaPhoto ? "" : `<span class="flyer__bande" aria-hidden="true">${toutSurLaBande ? nom + infos : nom}</span>`;
  const dessous = image
    ? photoHTML(image, racine, reglages, surLaPhoto ? nom + infos : toutSurLaBande ? "" : infos)
    : `<span class="flyer__infos" aria-hidden="true">${infos}</span>`;
  const photo = texteSurLaPhoto ? ` data-photo="${echapper(image.url)}"` : "";
  /* Une seule taille pour tout le texte du flyer (le client, 12.12.2026 :
     « il faut que les caractères soient tous de la même taille sur les
     flyers et tous en majuscules ») : celle où le plus long mot, du nom
     comme des autres lignes, tient dans la largeur. */
  const tout = [contenu.nom, ...contenu.presentation, LIEU, ...quand, contenu.entree].filter(Boolean).join(" ");
  return (
    `<a class="${classes.join(" ")}" href="${echapper(reglages.lien)}" data-format="${formatDuFlyer(image)}"${photo}` +
    ` data-em="${taillePourLeNom(tout)}"` +
    ` aria-label="${echapper(contenu.description)}"${reglages.attributs ?? ""}>` +
    bande +
    dessous +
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
