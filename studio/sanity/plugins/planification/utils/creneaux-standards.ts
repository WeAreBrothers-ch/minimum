/* ============================================================
   Les créneaux ordinaires du cinéma.

   Une semaine normale se joue en DEUX VAGUES par jour : celle de
   19 h et celle de 21 h, dans la salle de cinéma. Soit deux séances
   par jour, quatorze sur la semaine (à Zinéma, qui a deux salles :
   quatre par jour).

   LE DIMANCHE, tout avance de deux heures : les vagues partent à
   17 h et à 19 h (demande du cinéma, 29 septembre 2026). Les vagues
   gardent leur numéro — 0 la première, 1 la seconde — seule leur
   heure change ; tout ce qui raisonne en vagues (le tirage, les
   échanges de salle) n'a donc pas à savoir quel jour on est.

   CET HIVER, LE DIMANCHE A TROIS VAGUES : 15 h, 17 h et 19 h, du
   20 décembre 2026 au printemps (demande du cinéma, 14 décembre 2026 :
   « des séances le dimanche à 15 h toutes les semaines jusqu'au
   printemps prochain »). Avant, une séance de 15 h tombait dans les
   « Séances particulières ». Les numéros glissent ces dimanches-là :
   0 pour 15 h, 1 pour 17 h, 2 pour 19 h — la séance de 17 h part
   ainsi au plus tôt à la fin du film de 15 h, comme celle de 21 h en
   semaine. Pour prolonger ou arrêter : DIMANCHES_A_15_HEURES.

   « 19 h » et « 21 h » sont des NOMS DE VAGUE, pas des heures fixes.
   La première part bien à 19 h ; la seconde part à 21 h *au plus
   tôt*, et plus tard si le film de 19 h n'est pas fini — un film de
   2 h 20 libère la salle à 21 h 20, et la séance suivante commence au
   quart d'heure suivant, 21 h 30. L'heure réelle de chaque case se
   calcule dans enchainement.ts.

   UNE HEURE CHOISIE À LA MAIN. Si le film d'avant est court, la
   séance suivante peut partir plus tôt que sa vague : Islande finit à
   16 h 17, Orwell peut commencer à 16 h 30 au lieu de 17 h (demande du
   cinéma, 21 décembre 2026 : « une option pour volontairement changer
   l'horaire, sans que cela soit considéré comme une séance spéciale »).
   Par l'heure seule, 16 h 30 tomberait dans la tranche de 15 h, déjà
   prise, et la séance filerait dans les « Séances particulières ». La
   séance garde donc sa case dans « caseHoraire » (l'heure de sa vague,
   « 17:00 ») : voir vagueChoisie, et heure-choisie.ts.

   Le Hall-Bar ne fait pas partie de cette grille : on n'y joue que
   pour un événement particulier, quelques fois par an. Ses séances
   apparaissent sous la grille du jour, mais aucun assistant ne va en
   inventer.
   ============================================================ */
import {heureEnMinutes} from '../../../salles'
import {type NomDeSalle, SALLES} from '../../../salles'
import {DUREE_SEMAINE_JOURS, ajouterJours, estUnDimanche} from './dates'

/** Une vague de la soirée, et l'heure à laquelle elle part AU PLUS TÔT. */
export interface Vague {
  titre: string
  heureAuPlusTot: string
}

/** Du lundi au samedi : 19 h, puis 21 h. */
const VAGUES_EN_SEMAINE: readonly Vague[] = [
  {titre: '19 h', heureAuPlusTot: '19:00'},
  {titre: '21 h', heureAuPlusTot: '21:00'},
]

/** Le dimanche : 17 h, puis 19 h. */
const VAGUES_DU_DIMANCHE: readonly Vague[] = [
  {titre: '17 h', heureAuPlusTot: '17:00'},
  {titre: '19 h', heureAuPlusTot: '19:00'},
]

/** Le dimanche d'hiver : 15 h, puis 17 h, puis 19 h. */
const VAGUES_DU_DIMANCHE_D_HIVER: readonly Vague[] = [
  {titre: '15 h', heureAuPlusTot: '15:00'},
  ...VAGUES_DU_DIMANCHE,
]

/** Les dimanches qui ont une séance de 15 h (dates comprises). Le
    printemps commence le samedi 20 mars 2027. */
export const DIMANCHES_A_15_HEURES = {du: '2026-12-20', au: '2027-03-20'} as const

/** Le plus grand nombre de vagues d'une journée (trois les dimanches
    d'hiver, deux sinon) : les boucles vont jusque-là, et un jour qui
    en a moins n'a simplement rien sur les dernières. */
export const NOMBRE_DE_VAGUES = VAGUES_DU_DIMANCHE_D_HIVER.length

/** Les vagues de ce jour-là, dans l'ordre de la soirée. */
export function vaguesDuJour(date: string): readonly Vague[] {
  if (!estUnDimanche(date)) return VAGUES_EN_SEMAINE
  const hiver = date >= DIMANCHES_A_15_HEURES.du && date <= DIMANCHES_A_15_HEURES.au
  return hiver ? VAGUES_DU_DIMANCHE_D_HIVER : VAGUES_DU_DIMANCHE
}

/** Cette vague existe-t-elle ce jour-là ? (La troisième n'existe que
    les dimanches d'hiver.) */
export function vagueExiste(vague: number, date: string): boolean {
  return vague >= 0 && vague < vaguesDuJour(date).length
}

/** L'heure à laquelle cette vague part au plus tôt, ce jour-là. */
export function heureDeLaVague(vague: number, date: string): string {
  const vagues = vaguesDuJour(date)
  return (vagues[vague] ?? vagues[0]).heureAuPlusTot
}

/* Typées NomDeSalle : si une salle était renommée dans salles.ts, la
   vérification de types s'arrêterait ici plutôt que de laisser la
   grille se vider en silence. */
export const SALLES_STANDARD: readonly NomDeSalle[] = ['Salle']

/** La salle des séances particulières, affichée à part dans la grille. */
export const SALLE_EVENEMENT: NomDeSalle = 'Club'

/** Une case de la grille : un jour, une salle, une vague — pas encore une heure. */
export interface CreneauOrdinaire {
  date: string
  salle: string
  /** 0 pour la première vague (19 h, 17 h le dimanche — 15 h l'hiver), 1 pour la seconde, 2 pour la troisième des dimanches d'hiver. */
  vague: number
}

/** Une place précise, telle qu'elle sera enregistrée : jour, heure, salle. */
export interface CreneauDate {
  date: string
  heure: string
  salle: string
}

/** Nombre de séances d'une semaine ordinaire entièrement remplie (deux
    vagues par jour ; une de plus quand le dimanche a sa séance de 15 h). */
export const CRENEAUX_PAR_SEMAINE = DUREE_SEMAINE_JOURS * VAGUES_EN_SEMAINE.length * SALLES_STANDARD.length

/** Une séance hors de la grille ordinaire : ni première, ni seconde vague. */
export const HORS_GRILLE = -1

/** Ce qu'il faut savoir d'une séance pour la ranger dans sa case. */
export interface SeanceARanger {
  date: string
  heure: string
  salle: string
  /** La case gardée par une heure choisie à la main : l'heure de sa vague (« 17:00 »). */
  caseHoraire?: string | null
}

/**
 * Les heures entre lesquelles une séance peut partir sans quitter la case
 * de cette vague, en minutes, bornes EXCLUES : après le départ de la vague
 * d'avant, avant celui de la vague d'après. Une séance de la case de 17 h,
 * un dimanche d'hiver, part entre 15:01 et 18:59.
 */
export function plageDeLaVague(vague: number, date: string): {apres: number; avant: number} {
  const vagues = vaguesDuJour(date)
  const precedente = vague > 0 ? heureEnMinutes(vagues[vague - 1]?.heureAuPlusTot ?? '') : null
  const suivante = heureEnMinutes(vagues[vague + 1]?.heureAuPlusTot ?? '')
  return {apres: precedente ?? -1, avant: suivante ?? 24 * 60}
}

/**
 * La vague que la séance a gardée en choisissant son heure à la main, ou
 * null. « caseHoraire » ne compte que si cette vague existe ce jour-là et
 * que l'heure de la séance reste dans sa plage : une heure retapée plus
 * tard dans la fiche, hors de la plage, se range de nouveau par l'heure.
 */
export function vagueChoisie(seance: SeanceARanger): number | null {
  if (!seance.caseHoraire || !SALLES_STANDARD.includes(seance.salle as NomDeSalle)) return null
  const vague = vaguesDuJour(seance.date).findIndex((v) => v.heureAuPlusTot === seance.caseHoraire)
  const minutes = heureEnMinutes(seance.heure)
  if (vague === -1 || minutes === null) return null
  const {apres, avant} = plageDeLaVague(vague, seance.date)
  return minutes > apres && minutes < avant ? vague : null
}

/**
 * À quelle vague appartient une séance ?
 *
 * On ne compare pas à l'heure pile : une séance de seconde vague peut
 * partir à 21:15 parce que le film précédent était long, et elle n'en
 * reste pas moins la séance « de 21 h ». Ce qui compte, c'est la
 * tranche : à partir de 19 h la première, à partir de 21 h la seconde
 * (17 h et 19 h le dimanche). Avant la première — une avant-première à
 * 18 h en semaine — on est hors grille.
 *
 * Sauf une séance dont l'heure a été choisie à la main : elle reste dans
 * la case qu'elle a gardée (vagueChoisie), même partie avant sa vague.
 */
export function vagueDeLaSeance(seance: SeanceARanger): number {
  if (!SALLES_STANDARD.includes(seance.salle as NomDeSalle)) return HORS_GRILLE
  const choisie = vagueChoisie(seance)
  if (choisie !== null) return choisie
  const minutes = heureEnMinutes(seance.heure)
  if (minutes === null) return HORS_GRILLE
  const vagues = vaguesDuJour(seance.date)
  for (let vague = vagues.length - 1; vague >= 0; vague -= 1) {
    const depart = heureEnMinutes(vagues[vague].heureAuPlusTot)
    if (depart !== null && minutes >= depart) return vague
  }
  return HORS_GRILLE
}

/** Les cases ordinaires d'une journée, vague après vague. */
function creneauxOrdinairesDuJour(date: string): CreneauOrdinaire[] {
  return vaguesDuJour(date).flatMap((_, vague) => SALLES_STANDARD.map((salle) => ({date, salle, vague})))
}

/** Les cases ordinaires d'une semaine, du mercredi au mardi. */
export function creneauxOrdinairesDeLaSemaine(debutSemaine: string): CreneauOrdinaire[] {
  return Array.from({length: DUREE_SEMAINE_JOURS}, (_, index) =>
    ajouterJours(debutSemaine, index),
  ).flatMap(creneauxOrdinairesDuJour)
}

/** L'identité d'une case, en une chaîne comparable. */
export function clefCreneau(creneau: CreneauOrdinaire): string {
  return `${creneau.date}|${creneau.salle}|${creneau.vague}`
}

/** La case sur laquelle tombe une séance existante. */
export function creneauDeLaSeance(seance: SeanceARanger): CreneauOrdinaire {
  return {date: seance.date, salle: seance.salle, vague: vagueDeLaSeance(seance)}
}

/* Garde-fou : la liste des salles ordinaires doit rester un
   sous-ensemble des salles du cinéma. Un nom qui n'existe plus
   rendrait la grille inutilisable — autant s'en apercevoir au
   chargement du Studio. */
for (const salle of [...SALLES_STANDARD, SALLE_EVENEMENT]) {
  if (!(SALLES as readonly string[]).includes(salle)) {
    throw new Error(`Salle inconnue dans les créneaux ordinaires : « ${salle} ».`)
  }
}
