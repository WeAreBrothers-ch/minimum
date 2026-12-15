/**
 * Les projections privées dans la newsletter et sur la feuille à imprimer
 * (le client, 15.12.2026, à propos de la projection privée du dimanche 20
 * décembre à 17 h : « il faut encore que cette info apparaisse dans la
 * newsletter, le programme à imprimer, l'agenda général »).
 *
 * Une projection privée, c'est une case sans film qui ne ferme pas la
 * journée (voir sanity/casesSansFilm.ts) : elle tient sa salle, à son
 * heure, comme un film. Cochée « L'annoncer dans la newsletter et sur le
 * programme à imprimer » (cochée d'office ; une case posée depuis la
 * grille, qui n'a pas encore la coche, compte comme cochée), elle prend sa
 * ligne dans le programme de son jour, entre les séances : l'heure,
 * « PROJECTION PRIVÉE », la salle. Elle ne mène nulle part : il n'y a rien
 * à voir ni à acheter.
 *
 * Elle se lit avec les fermetures, par la même requête (fermetures.ts).
 * Ce fichier ne fait que trier : il se vérifie hors du Studio
 * (verifications/impression.mjs).
 */
import {prendToutLeJour} from '../../../casesSansFilm'
import {SALLES} from '../../../salles'
import type {CaseSansFilmLue} from './fermetures'
import type {SeanceProgramme} from './types'

const idPublie = (id: string): string => id.replace(/^drafts\./, '')

/**
 * Les projections privées à annoncer, en lignes du programme. Le Studio lit
 * aussi les brouillons : une case modifiée mais pas encore publiée compte
 * dans sa version brouillon, comme pour les fermetures. Une case sans heure
 * n'a pas de place dans le programme : elle reste de côté.
 */
export function projectionsPriveesAnnoncees(cases: readonly CaseSansFilmLue[]): SeanceProgramme[] {
  const brouillons = new Set(cases.filter((c) => c._id.startsWith('drafts.')).map((c) => idPublie(c._id)))
  return cases
    .filter((c) => c._id.startsWith('drafts.') || !brouillons.has(c._id))
    .filter((c) => c.annoncer && Boolean(c.date) && Boolean(c.heure?.trim()))
    .filter((c) => Boolean(c.libelle) && !prendToutLeJour(c.libelle!))
    .map((c) => ({
      _id: c._id,
      date: c.date!,
      heure: c.heure!.trim(),
      salle: c.salle || SALLES[0],
      statut: null,
      filmId: null,
      titre: c.libelle!,
      slug: null,
      lien: null,
      particularite: null,
    }))
}
