/* Minimum : les couleurs des flyers, au choix sur une soirée et sur un live
   (« Couleur du flyer »).

   Le client, le 15.12.2026 : « il faudrait que je puisse choisir entre 3 ou
   4 couleurs », « une palette de 3-4 couleurs fluo » ; puis, sur les
   essais : « C'est bien les 4 couleurs (le orange un peu plus orange plus
   clair : là il est trop proche du rouge) » ; le soir : « en changeant
   juste de manière aléatoire à chaque flyer le bandeau de couleur », et
   « merci de rajouter aussi le jaune fluo à choix pour les flyers (qu'on
   aie toute la gamme des stabiloboss) ». Les mêmes que sur le site
   (js/flyer-couleurs.js, css/jetons.css) ; ici pour le champ et les
   visuels Instagram. « Au hasard » tire la couleur de l'identifiant de la
   fiche, exactement comme le site (verifications/flyer.mjs le vérifie). */

export const COULEURS_FLYER = [
  { title: "Vert acide", value: "vert", hex: "#a8e61d" },
  { title: "Jaune fluo", value: "jaune", hex: "#fff01f" },
  { title: "Rose fluo", value: "rose", hex: "#ff48b0" },
  { title: "Orange fluo", value: "orange", hex: "#ff9a1f" },
  { title: "Bleu fluo", value: "bleu", hex: "#1fe0ff" },
] as const;

export type CouleurFlyer = (typeof COULEURS_FLYER)[number]["value"];

/** « Au hasard » : la valeur du champ. */
export const AU_HASARD = "hasard";

/** Le choix de couleur tel que la fiche le donne : une couleur, « hasard », ou null. */
export function lireChoixDeCouleur(valeur: unknown): CouleurFlyer | typeof AU_HASARD | null {
  if (valeur === AU_HASARD) return AU_HASARD;
  return COULEURS_FLYER.find((c) => c.value === valeur)?.value ?? null;
}

/**
 * La couleur tirée au hasard pour cette fiche, toujours la même : une
 * empreinte (FNV-1a) de son identifiant, sans « drafts. » ni « versions. »
 * devant. La même que js/flyer-couleurs.js, couleurAuHasard.
 */
export function couleurAuHasard(id: string): CouleurFlyer {
  const propre = id.replace(/^drafts\./, "").replace(/^versions\.[^.]+\./, "");
  let empreinte = 0x811c9dc5;
  for (let i = 0; i < propre.length; i++) {
    empreinte ^= propre.charCodeAt(i);
    empreinte = Math.imul(empreinte, 0x01000193) >>> 0;
  }
  return COULEURS_FLYER[empreinte % COULEURS_FLYER.length]?.value ?? "vert";
}

/** La couleur du flyer : celle choisie ; au hasard, celle de la fiche ; sans choix, le vert acide. */
export function couleurDuFlyer(valeur: unknown, id: string | null | undefined): CouleurFlyer {
  const choix = lireChoixDeCouleur(valeur);
  if (choix === AU_HASARD) return couleurAuHasard(id ?? "");
  return choix ?? "vert";
}

/** Le fond d'un flyer, en hexadécimal. */
export function fondDuFlyer(valeur: unknown, id: string | null | undefined): string {
  const couleur = couleurDuFlyer(valeur, id);
  return (COULEURS_FLYER.find((c) => c.value === couleur) ?? COULEURS_FLYER[0]).hex;
}
