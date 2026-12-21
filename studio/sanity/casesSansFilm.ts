/* ============================================================
   Les cases sans film : ce que la grille de la Planification
   propose, à côté des films, pour dire qu'il n'y a pas de film
   ce jour-là (demande du cinéma, 18 novembre 2026).

   Une case sans film se pose comme une séance — un jour, une
   heure, une salle — mais ce n'est PAS une séance : elle a son
   propre type de fiche (« sansFilm »). La billetterie et les
   pages des films ne la voient donc jamais. La grille et l'agenda
   du site l'affichent ; la newsletter et la feuille imprimée
   l'annoncent si elle est cochée « L'annoncer » : les jours fermés
   (le client, 14.12.2026 ; voir plugins/planification/newsletter/
   fermetures.ts) et les projections privées (le client, 15.12.2026 ;
   voir newsletter/privees.ts).

   Cinq genres :
     - « Projection privée » tient sa salle, à son heure, comme
       un film le ferait ;
     - « Vacances » et « Fermé pour travaux » (demande du cinéma,
       14 décembre 2026 : « lundi, mardi, mercredi et jeudi le cinéma
       est fermé pour travaux : comment l'annoncer sur le planning ? »)
       ferment toute la journée : aucun assistant n'y pose de film,
       dans aucune salle, et l'agenda du site l'annonce une seule
       fois, sans heure ni salle : « Cinéma fermé — Fermé pour
       travaux ».

     - « Joyeux Noël » et « Bonne année » (le client, 21.12.2026 :
       « je veux juste pouvoir souhaiter joyeux noël en guise de
       fermeture ») ferment la journée comme « Vacances ».

   Pour en ajouter un, une ligne ici suffit côté Studio. Côté site,
   js/programme-sanity.js tient la liste des genres qui prennent
   toute la journée : verifications/cases-sans-film.mjs vérifie que
   les deux disent la même chose.
   ============================================================ */

export interface GenreSansFilm {
  /** Le texte affiché, tel quel, dans la grille et sur l'agenda. */
  libelle: string
  /** Vrai si le genre ferme toute la journée, toutes salles. */
  toutLeJour: boolean
}

export const GENRES_SANS_FILM = [
  {libelle: 'Projection privée', toutLeJour: false},
  {libelle: 'Vacances', toutLeJour: true},
  {libelle: 'Fermé pour travaux', toutLeJour: true},
  {libelle: 'Joyeux Noël', toutLeJour: true},
  {libelle: 'Bonne année', toutLeJour: true},
] as const satisfies readonly GenreSansFilm[]

export type LibelleSansFilm = (typeof GENRES_SANS_FILM)[number]['libelle']

export const LIBELLES_SANS_FILM: readonly LibelleSansFilm[] = GENRES_SANS_FILM.map(
  (genre) => genre.libelle,
)

/** Ce libellé ferme-t-il toute la journée ? Un libellé inconnu ne ferme rien. */
export function prendToutLeJour(libelle: string): boolean {
  return GENRES_SANS_FILM.some((genre) => genre.libelle === libelle && genre.toutLeJour)
}

export function estUnLibelleSansFilm(valeur: unknown): valeur is LibelleSansFilm {
  return typeof valeur === 'string' && (LIBELLES_SANS_FILM as readonly string[]).includes(valeur)
}
