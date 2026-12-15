/* Minimum : l'adresse de l'aperçu d'un flyer (onglet « Flyer » d'un live
   ou d'une soirée).

   La machine à flyers, demandée par le client le 09.12.2026 (« on entre une
   photo dans Sanity avec le texte, et hop, on a le flyer »), c'est le site
   qui la fait tourner (js/flyer.js) : le Studio ne redessine pas le flyer.
   Il donne la fiche, dans l'adresse, à la page « La machine à flyers » du
   site (machine/, mode aperçu), qui le compose. L'onglet montre donc
   exactement le flyer du site. */

import { JEU, PROJET } from "../../projet";
import { lireCouleurFlyer } from "./couleurs";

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
  const image = imageDeSanity(type === "soiree" ? f.affiche : f.visuel);
  if (image) {
    p.set("image", image.url);
    p.set("largeur", String(image.largeur));
    p.set("hauteur", String(image.hauteur));
  }
  if (type === "soiree") {
    p.set("heure", texte(f.ouverture));
    p.set("fin", texte(f.fin));
  } else {
    p.set("heure", texte(f.heure));
    p.set("fin", heureDeFin(f.heure, f.duree) ?? "");
  }
  /* Le texte du flyer : le même pour un live et une soirée. */
  p.set("accroche", texte(f.accroche));
  const lignes = Array.isArray(f.presentation) ? f.presentation : [];
  for (const ligne of lignes) if (texte(ligne)) p.append("ligne", texte(ligne));
  p.set("entree", texte(f.entree));
  /* La couleur du flyer : rien pour le vert acide, celle de départ. */
  const fond = lireCouleurFlyer(f.couleurDuFlyer);
  if (fond && fond !== "vert") p.set("fond", fond);
  if (type !== "soiree") {
    p.set("formule", texte(f.formule));
    if (f.couleur === true) p.set("couleur", "1");
  }
  return `${SITE}machine/?${p.toString()}`;
}
