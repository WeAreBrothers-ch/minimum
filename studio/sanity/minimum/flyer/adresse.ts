/* Minimum : l'adresse de l'aperçu d'un flyer (onglet « Flyer » d'un live
   ou d'une soirée).

   La machine à flyers, demandée par le client le 09.12.2026 (« on entre une
   photo dans Sanity avec le texte, et hop, on a le flyer »), c'est le site
   qui la fait tourner (js/flyer.js) : le Studio ne redessine pas le flyer.
   Il donne la fiche, dans l'adresse, à la page « La machine à flyers » du
   site (machine/, mode aperçu), qui le compose. L'onglet montre donc
   exactement le flyer du site. */

import { JEU, PROJET } from "../../projet";
import { lireChoixDeCouleur } from "./couleurs";

/** Le site, là où il est en ce moment : l'aperçu sur GitHub Pages. */
export const SITE = "https://wearebrothers-ch.github.io/minimum/";

/** Les fiches qui ont un flyer. */
export const TYPES_FLYER = ["emission", "soiree"];

type Fiche = Record<string, unknown>;

const HEURE = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * L'adresse publique d'une image de Sanity et ses mesures, lues dans sa
 * référence (« image-<empreinte>-<largeur>x<hauteur>-<extension> »).
 */
export function imageDeSanity(image: unknown): { url: string; largeur: number; hauteur: number } | null {
  const ref = (image as { asset?: { _ref?: unknown } } | null | undefined)?.asset?._ref;
  if (typeof ref !== "string") return null;
  const morceaux = /^image-([a-f0-9]+)-(\d+)x(\d+)-([a-z0-9]+)$/.exec(ref);
  if (!morceaux) return null;
  const [, empreinte, largeur, hauteur, extension] = morceaux;
  return {
    url: `https://cdn.sanity.io/images/${PROJET}/${JEU}/${empreinte}-${largeur}x${hauteur}.${extension}`,
    largeur: Number(largeur),
    hauteur: Number(hauteur),
  };
}

/** Une part de l'image (de 0 à 1), ou 0. */
function part(valeur: unknown): number {
  return typeof valeur === "number" && Number.isFinite(valeur) && valeur > 0 && valeur < 1 ? valeur : 0;
}

/**
 * Le recadrage (crop) et le point d'intérêt (hotspot) de l'image, en
 * pixels de l'image d'origine, comme le site les lit (js/sanity.js,
 * lireImage) : pas de recadrage s'il ne coupe rien ; pas de point s'il est
 * resté celui de départ, ou s'il couvre tout le recadrage (le Studio
 * l'y ajuste quand on recadre sans le toucher).
 */
export function recadrageDe(
  image: unknown,
  largeur: number,
  hauteur: number,
): { cadre: [number, number, number, number] | null; point: [number, number] | null } {
  const i = (image ?? {}) as { crop?: Record<string, unknown> | null; hotspot?: Record<string, unknown> | null };
  let cadre: [number, number, number, number] | null = null;
  const c = i.crop;
  const [haut, bas, gauche, droite] = c ? [part(c.top), part(c.bottom), part(c.left), part(c.right)] : [0, 0, 0, 0];
  if (haut + bas + gauche + droite > 0) {
    const x = Math.round(gauche * largeur);
    const y = Math.round(haut * hauteur);
    const l = Math.min(largeur - x, Math.round(largeur * (1 - gauche - droite)));
    const h = Math.min(hauteur - y, Math.round(hauteur * (1 - haut - bas)));
    if (l > 0 && h > 0) cadre = [x, y, l, h];
  }
  let point: [number, number] | null = null;
  const h = i.hotspot;
  if (h && typeof h.x === "number" && typeof h.y === "number" && Number.isFinite(h.x) && Number.isFinite(h.y)) {
    const l = typeof h.width === "number" ? h.width : 1;
    const t = typeof h.height === "number" ? h.height : 1;
    const marge = 0.02;
    const couvreTout =
      h.x - l / 2 <= gauche + marge && h.x + l / 2 >= 1 - droite - marge && h.y - t / 2 <= haut + marge && h.y + t / 2 >= 1 - bas - marge;
    if (!couvreTout) point = [Math.round(Math.min(Math.max(h.x, 0), 1) * largeur), Math.round(Math.min(Math.max(h.y, 0), 1) * hauteur)];
  }
  return { cadre, point };
}

/** L'heure de fin d'un live : son début plus sa durée (« 18:00 » + 180 → « 21:00 »). */
export function heureDeFin(heure: unknown, duree: unknown): string | null {
  if (typeof heure !== "string" || typeof duree !== "number" || duree <= 0) return null;
  const debut = HEURE.exec(heure);
  if (!debut) return null;
  const minutes = (Number(debut[1]) * 60 + Number(debut[2]) + duree) % (24 * 60);
  const deux = (n: number) => String(n).padStart(2, "0");
  return `${deux(Math.floor(minutes / 60))}:${deux(minutes % 60)}`;
}

/** Le texte d'un champ, nettoyé ; vide s'il n'y en a pas. */
function texte(valeur: unknown): string {
  return typeof valeur === "string" ? valeur.trim() : "";
}

/**
 * L'adresse de l'aperçu du flyer de cette fiche, telle qu'elle est en ce
 * moment (même pas encore publiée).
 */
export function adresseDuFlyer(type: string, fiche: Fiche | null | undefined): string {
  const f = fiche ?? {};
  const p = new URLSearchParams();
  p.set("apercu", "");
  p.set("type", type === "soiree" ? "soiree" : "live");
  p.set("titre", texte(f.title));
  p.set("date", texte(f.date));
  const champImage = type === "soiree" ? f.affiche : f.visuel;
  const image = imageDeSanity(champImage);
  if (image) {
    p.set("image", image.url);
    p.set("largeur", String(image.largeur));
    p.set("hauteur", String(image.hauteur));
    /* Le recadrage et le point d'intérêt (le crayon de l'image) : le flyer
       en garde ce qu'ils disent (le client, 15.12.2026 : « c'est important
       que je puisse croper l'image manuellement »). */
    const { cadre, point } = recadrageDe(champImage, image.largeur, image.hauteur);
    if (cadre) p.set("cadre", cadre.join(","));
    if (point) p.set("point", point.join(","));
  }
  if (type === "soiree") {
    p.set("heure", texte(f.ouverture));
    p.set("fin", texte(f.fin));
    /* Annulée ou complète : le flyer écrit « ANNULÉ » ou « COMPLET » sur la
       photo (le client, 15.12.2026). */
    if (f.status === "annule" || f.status === "complet") p.set("etat", f.status);
  } else {
    p.set("heure", texte(f.heure));
    p.set("fin", heureDeFin(f.heure, f.duree) ?? "");
  }
  /* Le texte du flyer : le même pour un live et une soirée. */
  p.set("accroche", texte(f.accroche));
  const lignes = Array.isArray(f.presentation) ? f.presentation : [];
  for (const ligne of lignes) if (texte(ligne)) p.append("ligne", texte(ligne));
  p.set("entree", texte(f.entree));
  /* La couleur du flyer : rien sans choix (le vert acide) ; au hasard,
     l'identifiant de la fiche, d'où le site tire la couleur. */
  const fond = lireChoixDeCouleur(f.couleurDuFlyer);
  if (fond) p.set("fond", fond);
  if (fond === "hasard" && typeof f._id === "string") p.set("id", f._id.replace(/^drafts\./, "").replace(/^versions\.[^.]+\./, ""));
  if (type !== "soiree") {
    p.set("formule", texte(f.formule));
    if (f.couleur === true) p.set("couleur", "1");
  }
  return `${SITE}machine/?${p.toString()}`;
}
