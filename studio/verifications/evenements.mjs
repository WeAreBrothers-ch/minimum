/* Les événements du lieu, avec leurs heures (le cinéma, 22 décembre 2026,
   pour HOLD UP : de 14h00 à 05h00). Vérifié ici, sur le site et dans la
   newsletter : une nuit s'écrit à une seule date ; plusieurs jours, en
   période ; un événement fini quitte le site ; avec une heure de début, il
   prend sa ligne dans le programme de la newsletter.
   Pour lancer :  npm test */
import {build} from 'esbuild'

async function chargerModule(chemin) {
  const compile = await build({
    entryPoints: [new URL(chemin, import.meta.url).pathname],
    bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'silent',
  })
  return import(`data:text/javascript;base64,${Buffer.from(compile.outputFiles[0].text).toString('base64')}`)
}

const site = await chargerModule('../../js/evenements.js')
const N = '../sanity/plugins/planification/newsletter'
const {soireesEntre} = await chargerModule(`${N}/evenements.ts`)
const {periodeEnClair, adresseDeLEvenement} = await chargerModule(`${N}/rendez-vous.ts`)

let echecs = 0
let reussites = 0
function verifier(intitule, obtenu, attendu) {
  const [a, b] = [obtenu, attendu].map((v) => JSON.stringify(v).replaceAll('\u00a0', ' ').replaceAll('\u2060', ''))
  if (a === b) return void (reussites += 1)
  echecs += 1
  console.error(`✗ ${intitule}\n    obtenu  : ${a}\n    attendu : ${b}`)
}

const nuit = {
  id: 'hold-up', titre: 'HOLD UP', dateDebut: '2027-01-30', dateFin: '2027-01-31',
  heureDebut: '14:00', heureFin: '05:00', dates: [], films: [],
}
const marche = {...nuit, dateDebut: '2026-12-19', dateFin: '2026-12-20', heureDebut: null, heureFin: null}
const club = {...nuit, dateDebut: '2026-11-12', dateFin: '2027-06-17', dates: [{date: '2027-01-14', heure: '19:00', lieu: 'Club'}]}

verifier('une nuit : une seule date', site.joursDeLEvenement(nuit), 'Samedi 30 janvier 2027')
verifier('une nuit : ses heures', site.heuresDeLEvenement(nuit), '14h00 – 5h00')
verifier('même jour noté deux fois', site.joursDeLEvenement({...nuit, dateFin: '2027-01-30'}), 'Samedi 30 janvier 2027')
verifier('deux jours : une période', site.joursDeLEvenement(marche), 'Du samedi 19 décembre au dimanche 20 décembre 2026')
verifier('sans heures : rien', site.heuresDeLEvenement(marche), '')
verifier('agenda : la nuit à son heure', site.datesDansLAgenda(nuit, '2026-12-22'), [{date: '2027-01-30', heure: '14:00', lieu: null}])
verifier('agenda : en cours, aujourd’hui', site.datesDansLAgenda(marche, '2026-12-20')[0].date, '2026-12-20')
verifier('agenda : chaque soir noté', site.datesDansLAgenda(club, '2026-12-22').length, 1)
const visibles = (jour) => site.evenementsVisibles({evenements: [marche, nuit], aujourdhui: jour}).length
verifier('visible jusqu’au dernier jour', [visibles('2026-12-20'), visibles('2026-12-21'), visibles('2027-02-01')], [2, 1, 0])

const lettre = {_id: 'x', titre: 'HOLD UP', slug: 'x', typeNom: null, ancienType: null, ...nuit, rendezVous: null}
verifier('newsletter : la période', periodeEnClair(lettre, '2027-01-25'), 'samedi 30 janvier · 14:00 – 05:00')
verifier('newsletter : sa ligne du programme', soireesEntre([lettre], '2027-01-25', '2027-02-02').map((s) => [s.date, s.heure]), [['2027-01-30', '14:00']])
verifier('newsletter : son adresse', adresseDeLEvenement('x')?.endsWith('/evenement/?id=x'), true)

if (echecs > 0) {
  console.error(`\n${echecs} vérification(s) en échec.`)
  process.exit(1)
}
console.log(`✓ Événements : ${reussites} vérifications passées.`)
