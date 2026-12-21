/* ============================================================
   Une heure choisie à la main, sans quitter sa case.

   Demande du cinéma (21 décembre 2026) : Islande finit à 16:17, Orwell
   (case de 17 h) doit pouvoir partir à 16:30, « sans que cela soit
   considéré comme une séance spéciale ». Vérifié ici :

     1. à 16:30 avec sa case gardée, Orwell reste dans la case de 17 h ;
        sans elle, il tomberait dans les « Séances particulières » ;
     2. la semaine qui se recalcule ne le ramène pas à 17:00 ; seul un
        film d'avant qui déborderait le repousse ;
     3. la séance d'après garde son heure (19:00) ;
     4. une séance ordinaire est toujours remise à l'heure, comme avant ;
     5. la fenêtre propose « au plus tôt » 16:30, refuse une heure hors
        de la case ou avant la fin du film d'avant, et prévient si le
        film déborde sur le suivant ;
     6. l'heure habituelle redevient une séance ordinaire ;
     7. dupliquer la semaine telle quelle garde l'heure choisie.

   Pour lancer :  npm test
   ============================================================ */
import {build} from 'esbuild'

async function chargerModule(chemin) {
  const compile = await build({
    entryPoints: [new URL(chemin, import.meta.url).pathname],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    logLevel: 'silent',
  })
  const code = compile.outputFiles[0].text
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)
}

const PLANIF = '../sanity/plugins/planification'
const {vagueDeLaSeance} = await chargerModule(`${PLANIF}/utils/creneaux-standards.ts`)
const {rangerLaJournee} = await chargerModule(`${PLANIF}/utils/rangement-du-jour.ts`)
const {recalagesNecessaires} = await chargerModule(`${PLANIF}/utils/enchainement.ts`)
const {caseDeLaSeance, avisSurLHeure, heureAEnregistrer} = await chargerModule(`${PLANIF}/utils/heure-choisie.ts`)
const {recopier, estOrdinaire} = await chargerModule(`${PLANIF}/utils/duplication.ts`)

let echecs = 0
let reussites = 0
function verifier(intitule, obtenu, attendu) {
  const a = JSON.stringify(obtenu)
  const b = JSON.stringify(attendu)
  if (a === b) {
    reussites += 1
    return
  }
  echecs += 1
  console.error(`✗ ${intitule}\n    obtenu  : ${a}\n    attendu : ${b}`)
}

/* Le dimanche 27 décembre 2026, tel que le cinéma l'a photographié. */
const DIMANCHE = '2026-12-27'
const seance = (id, heure, titre, duree, plus = {}) => ({
  _id: id, date: DIMANCHE, heure, salle: 'Salle', filmId: `film-${id}`, filmTitre: titre, filmDuree: duree, ...plus,
})
const islande = seance('islande', '15:00', 'ISLANDE, UN JOUR SANS FEMMES', 77)
const orwell = seance('orwell', '17:00', 'ORWELL: 2+2 = 5', 119)
const strangers = seance('strangers', '19:00', 'WE ARE ALL STRANGERS', 158)
const orwellChoisi = {...orwell, heure: '16:30', caseHoraire: '17:00'}

/* 1. La case gardée. */
verifier('Orwell à 16:30, case gardée : case de 17 h', vagueDeLaSeance(orwellChoisi), 1)
verifier('Orwell à 16:30 sans case gardée : la tranche de 15 h', vagueDeLaSeance({...orwellChoisi, caseHoraire: null}), 0)
const journee = rangerLaJournee([islande, orwellChoisi, strangers], [])
verifier('Rien dans les « Séances particulières »', journee.horsGrille.map((s) => s._id), [])
verifier('Orwell est bien dans la case de 17 h', journee.seances.get('Salle|1')?._id, 'orwell')
const sansCase = rangerLaJournee([islande, {...orwellChoisi, caseHoraire: null}, strangers], [])
verifier('Sans case gardée, 16:30 filerait dans les séances particulières', sansCase.horsGrille.map((s) => s._id), ['orwell'])
verifier('Une heure retapée hors de la case se range de nouveau par l’heure', vagueDeLaSeance({...orwellChoisi, heure: '19:30'}), 2)
verifier('En semaine, 18:30 choisi pour la case de 19 h y reste', vagueDeLaSeance({date: '2026-12-23', heure: '18:30', salle: 'Salle', caseHoraire: '19:00'}), 0)
verifier('Une case qui n’existe pas ce jour-là ne compte pas (15 h un mercredi)', vagueDeLaSeance({date: '2026-12-23', heure: '14:30', salle: 'Salle', caseHoraire: '15:00'}), -1)
verifier('Au Club, pas de case', vagueDeLaSeance({...orwellChoisi, salle: 'Club'}), -1)

/* 2 et 3. La semaine qui se recalcule. */
verifier('Orwell à 16:30 n’est pas ramené à 17:00, et 19:00 ne bouge pas', recalagesNecessaires([islande, orwellChoisi, strangers]), [])
const islandeLongue = {...islande, filmDuree: 100}
verifier(
  'Un film d’avant qui déborde repousse l’heure choisie au quart d’heure suivant',
  recalagesNecessaires([islandeLongue, orwellChoisi, strangers]).map((r) => [r.id, r.de, r.vers]),
  [['orwell', '16:30', '16:45']],
)
const orwellLong = {...orwellChoisi, filmDuree: 170}
verifier(
  'Un film choisi qui déborde repousse toujours la séance d’après',
  recalagesNecessaires([islande, orwellLong, strangers]).map((r) => [r.id, r.vers]),
  [['strangers', '19:30']],
)

/* 4. Une séance ordinaire, comme avant. */
verifier(
  'Une séance ordinaire à 17:30 est remise à 17:00',
  recalagesNecessaires([islande, {...orwell, heure: '17:30'}, strangers]).filter((r) => r.id === 'orwell').map((r) => r.vers),
  ['17:00'],
)

/* 5. La fenêtre « Changer l'heure… ». */
const laCase = caseDeLaSeance(orwell, [islande, orwell, strangers])
verifier('La case de 17 h, entre 15:00 et 19:00, habituellement 17:00', [laCase.titre, laCase.caseHoraire, laCase.apres, laCase.avant, laCase.habituelle], ['17 h', '17:00', '15:00', '19:00', '17:00'])
verifier('Avant : Islande ; après : We are all strangers', [laCase.precedente?._id, laCase.suivante?._id], ['islande', 'strangers'])
verifier('Au plus tôt : 16:30, le quart d’heure après la fin d’Islande (16:17)', laCase.auPlusTot, '16:30')
verifier('16:30 est possible, sans avertissement', avisSurLHeure('16:30', orwell, laCase), {possible: true, avertissement: null})
verifier('16:10 est refusé : Islande n’est pas finie', avisSurLHeure('16:10', orwell, laCase).possible, false)
verifier('15:00 est refusé : ce serait la case de 15 h', avisSurLHeure('15:00', orwell, laCase).possible, false)
verifier('19:00 est refusé : ce serait la case de 19 h', avisSurLHeure('19:00', orwell, laCase).possible, false)
verifier('Une heure mal écrite est refusée', avisSurLHeure('16h30', orwell, laCase).possible, false)
const tard = avisSurLHeure('18:00', orwell, laCase)
verifier('18:00 est possible, mais Orwell finirait après 19:00 : avertissement', [tard.possible, Boolean(tard.avertissement)], [true, true])
const premiere = caseDeLaSeance(islande, [islande, orwell, strangers])
verifier('La première case n’a pas de film d’avant ni de « au plus tôt »', [premiere.apres, premiere.avant, premiere.auPlusTot], [null, '17:00', null])
verifier('Une séance particulière n’a pas de case', caseDeLaSeance({...orwell, heure: '16:30'}, [islande, orwell, strangers]), null)

/* 6. Ce qu'on enregistre. */
verifier('16:30 : l’heure, et la case de 17 h', heureAEnregistrer('16:30', laCase), {heure: '16:30', caseHoraire: '17:00'})
verifier('17:00, l’heure habituelle : séance ordinaire', heureAEnregistrer('17:00', laCase), {heure: '17:00', caseHoraire: null})

/* 7. Dupliquer la semaine telle quelle. */
const copie = recopier(orwellChoisi, 1)
verifier('La copie garde 16:30 et sa case', [copie.date, copie.heure, copie.caseHoraire], ['2027-01-03', '16:30', '17:00'])
verifier('La semaine d’après, elle est dans la case de 17 h', vagueDeLaSeance({...copie, salle: 'Salle'}), 1)
verifier('Une séance ordinaire recopiée n’a pas de case gardée', 'caseHoraire' in recopier(orwell, 1), false)
verifier('Pour « rebattre les cartes », l’heure choisie est une séance ordinaire', estOrdinaire(orwellChoisi), true)

console.log(`${reussites} vérification(s) réussie(s), ${echecs} échec(s).`)
process.exit(echecs > 0 ? 1 : 0)
