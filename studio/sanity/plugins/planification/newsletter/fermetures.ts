/**
 * Les jours de fermeture dans la newsletter et sur la feuille à imprimer
 * (le client, 14.12.2026 : « faudrait juste rajouter la fonction qui
 * rajoute que c'est fermé lundi mardi mercredi jeudi pour travaux dans le
 * programme à imprimer : que ça s'affiche sur la newsletter aussi »).
 *
 * Une fermeture, c'est une case sans film qui prend toute la journée
 * (« Fermé pour travaux », « Vacances » : voir sanity/casesSansFilm.ts),
 * cochée « L'annoncer dans la newsletter et sur le programme à imprimer »
 * (cochée d'office ; une case posée depuis la grille, qui n'a pas encore
 * la coche, compte comme cochée). Le jour prend sa barre dans le
 * programme, comme un jour de séances, et une seule ligne dessous :
 * « FERMÉ POUR TRAVAUX ».
 *
 * Ce fichier ne fait que trier : il se vérifie hors du Studio
 * (verifications/impression.mjs).
 */
import {GENRES_SANS_FILM, prendToutLeJour} from '../../../casesSansFilm'
import type {SeanceProgramme} from './types'

/** Un jour où le cinéma est fermé, et pourquoi. */
export interface FermetureNewsletter {
  date: string
  libelle: string
}

/** Une case sans film telle que la requête la lit. */
export interface CaseSansFilmLue {
  _id: string
  date: string | null
  libelle: string | null
  /** L'heure et la salle : seule une projection privée s'en sert (privees.ts). */
  heure?: string | null
  salle?: string | null
  annoncer: boolean
}

/** Les cases sans film du lundi de l'envoi au mardi qui clôt la semaine :
    les fermetures, et les projections privées (privees.ts). Attend $envoi et $fin. */
export const REQUETE_FERMETURES = `*[_type == "sansFilm" && date >= $envoi && date <= $fin]{
    _id,
    date,
    libelle,
    "heure": time,
    "salle": room,
    "annoncer": annoncer != false
  }`

const idPublie = (id: string): string => id.replace(/^drafts\./, '')

/**
 * Les jours fermés à annoncer, un par jour, dans l'ordre. Le Studio lit
 * aussi les brouillons : une case modifiée mais pas encore publiée compte
 * dans sa version brouillon, comme pour les événements. Une fermeture posée
 * dans deux salles le même jour ne s'écrit qu'une fois.
 */
export function fermeturesAnnoncees(cases: readonly CaseSansFilmLue[]): FermetureNewsletter[] {
  const brouillons = new Set(cases.filter((c) => c._id.startsWith('drafts.')).map((c) => idPublie(c._id)))
  const parJour = new Map<string, string>()
  const rang = (libelle: string): number => GENRES_SANS_FILM.findIndex((genre) => genre.libelle === libelle)
  for (const lue of cases) {
    if (!lue._id.startsWith('drafts.') && brouillons.has(lue._id)) continue
    if (!lue.date || !lue.libelle || !lue.annoncer || !prendToutLeJour(lue.libelle)) continue
    const deja = parJour.get(lue.date)
    /* Deux genres le même jour (« Vacances » et « Travaux ») : on garde
       le dernier de la liste, le plus précis. */
    if (!deja || rang(lue.libelle) > rang(deja)) parJour.set(lue.date, lue.libelle)
  }
  return [...parJour]
    .map(([date, libelle]) => ({date, libelle}))
    .sort((a, b) => a.date.localeCompare(b.date))
}

/** Les fermetures entre deux jours, bornes comprises. */
export function fermeturesEntre(
  fermetures: readonly FermetureNewsletter[] | undefined,
  debut: string,
  fin: string,
): FermetureNewsletter[] {
  return (fermetures ?? []).filter((fermeture) => fermeture.date >= debut && fermeture.date <= fin)
}

/** Un jour du programme : ses séances, et sa fermeture s'il en a une. */
export interface JourDuProgramme {
  date: string
  fermeture: string | null
  seances: SeanceProgramme[]
}

/**
 * Les jours du programme, dans l'ordre : ceux qui ont des séances, et ceux
 * qui sont fermés. Les séances gardent l'ordre du programme.
 */
export function joursDuProgramme(
  programme: readonly SeanceProgramme[],
  fermetures: readonly FermetureNewsletter[] = [],
): JourDuProgramme[] {
  const jours = new Map<string, JourDuProgramme>()
  const jour = (date: string): JourDuProgramme => {
    let trouve = jours.get(date)
    if (!trouve) {
      trouve = {date, fermeture: null, seances: []}
      jours.set(date, trouve)
    }
    return trouve
  }
  for (const seance of programme) jour(seance.date).seances.push(seance)
  for (const fermeture of fermetures) jour(fermeture.date).fermeture = fermeture.libelle
  return [...jours.values()].sort((a, b) => a.date.localeCompare(b.date))
}
