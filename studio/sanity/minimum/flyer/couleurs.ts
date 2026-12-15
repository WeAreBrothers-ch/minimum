/* Minimum : les couleurs des flyers, au choix sur une soirée et sur un live
   (« Couleur du flyer »).

   Le client, le 15.12.2026 : « il faudrait que je puisse choisir entre 3 ou
   4 couleurs », « une palette de 3-4 couleurs fluo » ; puis, sur les
   essais : « C'est bien les 4 couleurs (le orange un peu plus orange plus
   clair : là il est trop proche du rouge) ». Les mêmes que sur le site
   (js/flyer-couleurs.js, css/jetons.css) ; ici pour les visuels Instagram. */

export const COULEURS_FLYER = [
  { title: "Vert acide", value: "vert", hex: "#a8e61d" },
  { title: "Rose fluo", value: "rose", hex: "#ff48b0" },
  { title: "Orange fluo", value: "orange", hex: "#ff9a1f" },
  { title: "Bleu fluo", value: "bleu", hex: "#1fe0ff" },
] as const;

export type CouleurFlyer = (typeof COULEURS_FLYER)[number]["value"];

/** La couleur d'un flyer telle que la fiche la donne ; null si ce n'en est pas une. */
export function lireCouleurFlyer(valeur: unknown): CouleurFlyer | null {
  return COULEURS_FLYER.find((c) => c.value === valeur)?.value ?? null;
}

/** Le fond d'un flyer, en hexadécimal : le vert acide sans choix. */
export function fondDuFlyer(valeur: unknown): string {
  return (COULEURS_FLYER.find((c) => c.value === valeur) ?? COULEURS_FLYER[0]).hex;
}
