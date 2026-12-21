/**
 * Types partagés de l'outil « Planification ».
 */

/** Version d'API Sanity utilisée par l'outil. */
export const API_VERSION = '2025-02-19'

/* Les salles du cinéma viennent de sanity/salles.ts, la source unique :
   les redéclarer ici les avait déjà fait diverger — l'outil ne
   proposait que deux salles quand le schéma en acceptait trois, et
   le Hall-Bar était donc impossible à programmer d'ici. */
export {SALLES, ordonnerSeances, rangDeSalle} from '../../salles'

export type {CreneauDate} from './utils/creneaux-standards'

/** Un film tel que chargé pour la planification. */
export interface FilmPlanning {
  _id: string
  titre: string
  duree: number | null
  /* « a-laffiche », « cycle », « passe »… — voir schemaTypes/film.ts.
     Sert à proposer d'emblée les bons films quand on demande à
     l'outil de remplir une semaine tout seul. */
  statut: string | null
}

/** Une séance existante, enrichie des infos de son film. */
export interface SeancePlanning {
  _id: string
  date: string
  heure: string
  salle: string
  filmId: string
  filmTitre: string
  filmDuree: number | null
  /* « avant-premiere », « premiere » ou « projection-extraordinaire »
     quand la séance est tenue par la fiche du film (voir utils/projection-de-la-fiche.ts), sinon absent. */
  evenement?: string | null
  /** L'heure a été choisie à la main, pour la case de cette vague (« 17:00 ») : voir utils/heure-choisie.ts. */
  caseHoraire?: string | null
}

/**
 * Une case sans film — « Projection privée », « Vacances », « Fermé pour travaux » — posée dans
 * la grille à la place d'un film. Voir sanity/casesSansFilm.ts.
 */
export interface CaseSansFilm {
  _id: string
  date: string
  heure: string
  salle: string
  libelle: string
}

/**
 * Une soirée du Club (South Garden…), telle que la grille la montre : on
 * ne la programme pas ici — elle a sa propre fiche, « Soirée » — mais on
 * la voit à son jour, à côté des films (demande du cinéma, 14 décembre
 * 2026 : « je n'arrive pas à inscrire South Garden dans la
 * planification »).
 */
export interface SoireeDuClub {
  _id: string
  date: string
  titre: string
  /** HH:MM, ouverture des portes ; vide si la fiche ne le dit pas. */
  ouverture: string
  /** HH:MM, fermeture ; vide si la fiche ne le dit pas. */
  fin: string
}

/** Une séance à créer (pas encore enregistrée). */
export interface NouvelleSeance {
  filmId: string
  date: string
  heure: string
  salle: string
  /** Recopiée d'une séance à l'heure choisie à la main (« Dupliquer la semaine »). */
  caseHoraire?: string | null
}

/** Une séance candidate à la création, avec les infos du film pour vérifier les conflits. */
export interface SeanceCandidate extends NouvelleSeance {
  titre: string
  duree: number | null
}

/**
 * Un créneau hebdomadaire : jour, heure de début et salle.
 *
 * « jour » compte les jours depuis le mercredi qui ouvre la semaine de cinéma.
 * Mercredi vaut donc 0, jeudi 1… et mardi 6.
 */
export interface Creneau {
  jour: number
  heure: string
  salle: string
}

/** Bilan d'une création en masse, affiché à l'utilisateur. */
export interface RapportCreation {
  creees: number
  doublons: number
  conflits: string[]
}

/* ------------------------------------------------------------------
   Ce que la grille sait faire, et comment on y glisse une séance.

   Ces deux objets voyagent de l'outil jusqu'aux cases de la grille.
   Les regrouper évite de faire descendre une dizaine de fonctions une
   par une à travers trois composants.
   ------------------------------------------------------------------ */

/** Les actions proposées sur une séance ou sur une case vide. */
import type {CreneauDate} from './utils/creneaux-standards'

export interface ActionsPlanning {
  onSupprimer: (seance: SeancePlanning) => void
  onChangerFilm: (seance: SeancePlanning) => void
  /** Ouvre le choix de l'heure de cette séance, sans qu'elle quitte sa case. */
  onChangerHeure: (seance: SeancePlanning) => void
  /** Fait passer le film de cette séance dans l'autre salle, pour toute la semaine. */
  onChangerDeSalle: (seance: SeancePlanning) => void
  onAjouter: (creneau: CreneauDate) => void
  /** Retire une case sans film : la case redevient libre. */
  onRetirerCaseSansFilm: (caseSansFilm: CaseSansFilm) => void
  /** La couleur d'un film dans la grille et dans le compteur. */
  couleurDe: (filmId: string) => string
}

/**
 * L'état du glisser-déposer, partagé par toute la grille.
 *
 * `onDeposer` reçoit la case visée et, si elle est déjà occupée, la
 * séance qui s'y trouve : c'est ce qui distingue un déplacement d'un
 * échange.
 */
export interface GlisserDeposer {
  seanceGlissee: SeancePlanning | null
  onDebut: (seance: SeancePlanning) => void
  onFin: () => void
  onDeposer: (creneau: CreneauDate, occupant: SeancePlanning | null) => void
}
