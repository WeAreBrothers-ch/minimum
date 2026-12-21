/* ============================================================
   Changer l'heure d'une séance sans qu'elle quitte sa case.

   Demande du cinéma (21 décembre 2026) : « on aimerait bien avoir la
   possibilité de programmer un film plus tôt que prévu si celui d'avant
   n'est pas très long. Par exemple ISLANDE, UN JOUR SANS FEMMES termine
   à 16:20, on pourrait jouer le suivant à 16:30 », avec « une option à
   côté des cases horaires pour volontairement changer l'horaire, sans
   que cela soit considéré comme une séance spéciale ».

   Le menu ⋮ d'une séance propose donc « Changer l'heure… ». L'heure
   choisie s'enregistre avec la case qu'elle garde (« caseHoraire » :
   l'heure de sa vague, « 17:00 ») :

     - la séance reste dans sa case de la grille, même partie avant sa
       vague (creneaux-standards.ts, vagueChoisie) ;
     - elle n'est pas ramenée à l'heure de sa vague quand la semaine se
       remet d'aplomb ; seul un film d'avant qui déborderait sur elle la
       repousse (enchainement.ts) ;
     - la séance d'après part toujours à l'heure de SA vague, ou à la fin
       de celle-ci si elle déborde.

   L'heure reste entre le départ de la vague d'avant et celui de la vague
   d'après : au-delà, ce serait une autre case. Et pas avant la fin du
   film d'avant, qui occupe encore la salle.

   Ce fichier ne fait que des calculs : il se vérifie hors du Studio
   (verifications/heure-choisie.mjs).
   ============================================================ */
import {heureEnMinutes} from '../../../salles'
import {DUREE_PAR_DEFAUT_MIN, heureDeFin} from './conflits'
import {HORS_GRILLE, plageDeLaVague, vagueDeLaSeance, vaguesDuJour} from './creneaux-standards'
import {heureApres, heureDeDepart, heureDepuisMinutes} from './enchainement'
import {estTenueParLaFiche} from './projection-de-la-fiche'

/** Ce qu'il faut savoir d'une séance pour choisir son heure. */
export interface SeanceDuJour {
  _id: string
  date: string
  heure: string
  salle: string
  filmTitre: string
  filmDuree: number | null
  evenement?: string | null
  caseHoraire?: string | null
}

/** La case d'une séance, et ce qui l'entoure dans la salle ce jour-là. */
export interface CaseDeLaSeance {
  vague: number
  /** L'heure de la vague, « 17:00 » : c'est ce qu'on enregistre. */
  caseHoraire: string
  /** Son nom dans la grille : « 17 h ». */
  titre: string
  /** La séance part APRÈS cette heure (le départ de la vague d'avant), ou null. */
  apres: string | null
  /** La séance part AVANT cette heure (le départ de la vague d'après), ou null. */
  avant: string | null
  /** L'heure que la grille lui donnerait d'elle-même. */
  habituelle: string
  /** Le film d'avant dans la salle, s'il y en a un. */
  precedente: SeanceDuJour | null
  /** Le film d'après dans la salle, s'il y en a un. */
  suivante: SeanceDuJour | null
  /** Le plus tôt possible : le quart d'heure qui suit la fin du film d'avant. */
  auPlusTot: string | null
}

/** La première séance posée sur cette vague, dans la salle, ce jour-là. */
function occupantDeLaVague(
  autres: readonly SeanceDuJour[],
  vague: number,
): SeanceDuJour | null {
  return (
    [...autres]
      .filter((seance) => vagueDeLaSeance(seance) === vague)
      .sort((a, b) => a.heure.localeCompare(b.heure))[0] ?? null
  )
}

/**
 * La case de cette séance dans la grille, ou null si elle n'en a pas (une
 * séance particulière : au Club, hors des vagues, ou seconde séance d'une
 * case déjà prise, comme la range rangement-du-jour.ts) : son heure se
 * change alors dans sa fiche.
 */
export function caseDeLaSeance(
  seance: SeanceDuJour,
  seances: readonly SeanceDuJour[],
): CaseDeLaSeance | null {
  const vague = vagueDeLaSeance(seance)
  if (vague === HORS_GRILLE) return null
  const infos = vaguesDuJour(seance.date)[vague]
  if (!infos) return null
  const autres = seances.filter(
    (autre) => autre._id !== seance._id && autre.date === seance.date && autre.salle === seance.salle,
  )
  if (occupantDeLaVague([...autres, seance], vague)?._id !== seance._id) return null
  const precedente = vague > 0 ? occupantDeLaVague(autres, vague - 1) : null
  const suivante = occupantDeLaVague(autres, vague + 1)
  const {apres, avant} = plageDeLaVague(vague, seance.date)
  return {
    vague,
    caseHoraire: infos.heureAuPlusTot,
    titre: infos.titre,
    apres: apres >= 0 ? heureDepuisMinutes(apres) : null,
    avant: heureDepuisMinutes(avant),
    habituelle: heureDeDepart(vague, seance.date, precedente),
    precedente,
    suivante,
    auPlusTot: precedente ? heureApres(precedente) : null,
  }
}

/** Ce que l'on peut dire d'une heure tapée. */
export type AvisSurLHeure =
  | {possible: false; raison: string}
  | {possible: true; avertissement: string | null}

const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/

/** L'heure tapée garde-t-elle la séance dans sa case, sans chevaucher le film d'avant ? */
export function avisSurLHeure(
  heure: string,
  seance: SeanceDuJour,
  laCase: CaseDeLaSeance,
): AvisSurLHeure {
  const minutes = HEURE.test(heure) ? heureEnMinutes(heure) : null
  if (minutes === null) return {possible: false, raison: "Écrivez l'heure sous la forme 16:30."}

  const apres = heureEnMinutes(laCase.apres)
  const avant = heureEnMinutes(laCase.avant)
  if ((apres !== null && minutes <= apres) || (avant !== null && minutes >= avant)) {
    const bornes = [apres !== null ? `après ${laCase.apres}` : '', avant !== null ? `avant ${laCase.avant}` : '']
      .filter(Boolean)
      .join(' et ')
    return {
      possible: false,
      raison: `Pour rester dans la case de ${laCase.titre}, la séance part ${bornes}. Une autre heure en ferait une séance particulière : elle se règle alors dans la fiche de la séance.`,
    }
  }

  const finAvant = laCase.precedente ? heureDeFin(laCase.precedente.heure, laCase.precedente.filmDuree) : null
  const finAvantMinutes = finAvant && !finAvant.lendemain ? heureEnMinutes(finAvant.heure) : null
  if (laCase.precedente && finAvantMinutes !== null && minutes < finAvantMinutes) {
    return {
      possible: false,
      raison: `« ${laCase.precedente.filmTitre} » ne finit qu'à ${finAvant?.heure} : la salle est encore occupée.`,
    }
  }

  const suivante = laCase.suivante
  const fin = heureDeFin(heure, seance.filmDuree)
  const debutSuivante = suivante ? heureEnMinutes(suivante.heure) : null
  if (suivante && fin && debutSuivante !== null && minutes + (seance.filmDuree ?? DUREE_PAR_DEFAUT_MIN) > debutSuivante) {
    const suite = estTenueParLaFiche(suivante)
      ? 'les deux séances s\'afficheront en rouge (son heure se règle dans la fiche du film).'
      : `elle sera repoussée au quart d'heure qui suit.`
    return {
      possible: true,
      avertissement: `« ${seance.filmTitre} » finirait à ${fin.heure}, après le début de « ${suivante.filmTitre} » (${suivante.heure}) : ${suite}`,
    }
  }
  return {possible: true, avertissement: null}
}

/**
 * Ce qu'il faut enregistrer pour cette heure : l'heure, et la case gardée.
 * L'heure que la grille aurait donnée d'elle-même n'a rien de choisi : la
 * séance redevient ordinaire (caseHoraire null).
 */
export function heureAEnregistrer(
  heure: string,
  laCase: CaseDeLaSeance,
): {heure: string; caseHoraire: string | null} {
  return {heure, caseHoraire: heure === laCase.habituelle ? null : laCase.caseHoraire}
}
