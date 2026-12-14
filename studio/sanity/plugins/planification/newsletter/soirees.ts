/**
 * Les soirées du club dans la newsletter et sur la feuille à imprimer
 * (Eliott, 14.12.2026 : la soirée South Garden du vendredi 18 n'y était
 * pas ; « comme dans le Sanity de Zinéma, une fonction à cocher pour les
 * événements si tu veux les inclure dans la newsletter »).
 *
 * Une soirée cochée « L'annoncer dans la newsletter et sur le programme à
 * imprimer » (cochée d'office ; une soirée saisie avant la coche compte
 * comme cochée) prend sa ligne dans le programme de son jour, comme une
 * séance : l'heure d'ouverture, le nom, le style musical après une
 * virgule, et « CLUB » à la place de la salle. Le nom mène à sa page sur
 * le site. Une soirée annulée n'y entre pas ; une soirée complète le dit.
 *
 * Ce fichier ne fait que trier : il se vérifie hors du Studio
 * (verifications/impression.mjs).
 */
import {ordonnerSeances} from '../../../salles'
import {SITE} from './html'
import type {SeanceProgramme} from './types'

/** Une soirée telle que la requête la lit. */
export interface SoireeLue {
  _id: string
  date: string | null
  titre: string | null
  ouverture: string | null
  genre: string | null
  statut: string | null
  annoncer: boolean
}

/** Les soirées du lundi de l'envoi au mardi qui clôt la semaine. Attend $envoi et $fin. */
export const REQUETE_SOIREES = `*[_type == "soiree" && date >= $envoi && date <= $fin]{
    _id,
    date,
    "titre": title,
    ouverture,
    "genre": genreMusical,
    "statut": status,
    "annoncer": annoncerNewsletter != false
  }`

const idPublie = (id: string): string => id.replace(/^drafts\./, '')

/** L'adresse de la page d'une soirée sur le site : cineminimum.ch/soiree/?id=… */
export function lienDeLaSoiree(id: string): string {
  return `${SITE}/soiree/?id=${encodeURIComponent(idPublie(id))}`
}

/**
 * Les soirées à annoncer, en lignes du programme. Le Studio lit aussi les
 * brouillons : une soirée modifiée mais pas encore publiée compte dans sa
 * version brouillon, comme les événements.
 */
export function soireesAnnoncees(soirees: readonly SoireeLue[]): SeanceProgramme[] {
  const brouillons = new Set(soirees.filter((s) => s._id.startsWith('drafts.')).map((s) => idPublie(s._id)))
  return soirees
    .filter((s) => s._id.startsWith('drafts.') || !brouillons.has(s._id))
    .filter((s) => s.annoncer && s.statut !== 'annule' && Boolean(s.date) && Boolean(s.titre?.trim()))
    .map((s) => ({
      _id: s._id,
      date: s.date!,
      heure: s.ouverture?.trim() ?? '',
      salle: 'Club',
      statut: s.statut === 'complet' ? 'complet' : null,
      filmId: null,
      titre: s.titre!.trim(),
      slug: null,
      lien: lienDeLaSoiree(s._id),
      particularite: s.genre?.trim() || null,
    }))
}

/** Les soirées entre deux jours, bornes comprises. */
export function soireesEntre(soirees: readonly SeanceProgramme[], debut: string, fin: string): SeanceProgramme[] {
  return soirees.filter((soiree) => soiree.date >= debut && soiree.date <= fin)
}

/** Le programme, avec les soirées du club de la même période, dans l'ordre. */
export function avecLeClub(
  programme: readonly SeanceProgramme[],
  soirees: readonly SeanceProgramme[],
  debut: string,
  fin: string,
): SeanceProgramme[] {
  const duClub = soireesEntre(soirees, debut, fin)
  return duClub.length ? ordonnerSeances([...programme, ...duClub]) : [...programme]
}
