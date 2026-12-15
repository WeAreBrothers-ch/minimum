/* ============================================================
   L'onglet « Flyer » d'un live ou d'une soirée, vérifié.

   L'onglet ne dessine rien : il donne la fiche, dans une adresse, à la
   page « La machine à flyers » du site (machine/), qui compose le flyer
   avec le vrai code du site. On vérifie ici que l'adresse dit bien ce que
   dit la fiche, et que la page du site lit chacun des réglages que
   l'onglet lui donne (le jour où l'un change de nom d'un seul côté, le
   flyer perdrait une ligne sans prévenir).

   Le vrai code du Studio (minimum/flyer/adresse.ts) est compilé par
   esbuild, puis exécuté.

   Pour lancer :  npm test
   ============================================================ */
import {readFileSync} from 'node:fs'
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

const {adresseDuFlyer, heureDeFin, imageDeSanity, SITE} = await chargerModule('../sanity/minimum/flyer/adresse.ts')

let echecs = 0
let reussites = 0

function verifier(intitule, obtenu, attendu) {
  if (JSON.stringify(obtenu) === JSON.stringify(attendu)) {
    reussites += 1
    return
  }
  echecs += 1
  console.error(`✗ ${intitule}\n    attendu : ${JSON.stringify(attendu)}\n    obtenu  : ${JSON.stringify(obtenu)}`)
}

console.log("\nL'onglet « Flyer »")

/* ---- L'image : adresse et mesures, lues dans sa référence ---- */
verifier(
  "l'image d'un live",
  imageDeSanity({asset: {_ref: 'image-97e9588e772300e9b9549791863d21e044b614a6-578x388-jpg'}}),
  {
    url: 'https://cdn.sanity.io/images/hvxsup1j/production/97e9588e772300e9b9549791863d21e044b614a6-578x388.jpg',
    largeur: 578,
    hauteur: 388,
  },
)
verifier('pas encore de photo', imageDeSanity(undefined), null)
verifier('une photo en cours d’envoi', imageDeSanity({_upload: {}}), null)

/* ---- L'heure de fin d'un live : début plus durée ---- */
verifier('18:00 pendant 3 heures', heureDeFin('18:00', 180), '21:00')
verifier('passé minuit', heureDeFin('23:30', 60), '00:30')
verifier('sans durée', heureDeFin('18:00', undefined), null)
verifier('heure mal écrite', heureDeFin('18h', 60), null)

/* ---- L'adresse d'un live : South Garden, comme le client l'a donné ---- */
const live = new URL(
  adresseDuFlyer('emission', {
    title: ' South Garden ',
    accroche: '#southgardenlovesyou',
    presentation: ['DJ collective', '', 'Neuchâtel'],
    visuel: {asset: {_ref: 'image-97e9588e772300e9b9549791863d21e044b614a6-578x388-jpg'}},
    couleur: true,
    date: '2026-12-18',
    heure: '18:00',
    duree: 180,
    formule: 'Set+stream',
    entree: 'Entrée libre',
    couleurDuFlyer: 'bleu',
  }),
)
verifier('la page de la machine, sur le site', live.origin + live.pathname, `${SITE}machine/`)
verifier('en aperçu', live.searchParams.has('apercu'), true)
verifier('un live', live.searchParams.get('type'), 'live')
verifier('le nom, nettoyé', live.searchParams.get('titre'), 'South Garden')
verifier('les lignes, sans la vide', live.searchParams.getAll('ligne'), ['DJ collective', 'Neuchâtel'])
verifier('la formule, intacte (le + aussi)', live.searchParams.get('formule'), 'Set+stream')
verifier('les heures', [live.searchParams.get('heure'), live.searchParams.get('fin')], ['18:00', '21:00'])
verifier('les couleurs gardées', live.searchParams.get('couleur'), '1')
verifier('la couleur du flyer', live.searchParams.get('fond'), 'bleu')
verifier('les mesures de la photo', [live.searchParams.get('largeur'), live.searchParams.get('hauteur')], ['578', '388'])

/* ---- L'adresse d'une soirée : ouverture et fermeture, son affiche, le
   même texte qu'un live (South Garden, au club le 18.12.2026) ---- */
const soiree = new URL(
  adresseDuFlyer('soiree', {
    title: 'South Garden',
    accroche: '#southgardenlovesyou',
    presentation: ['DJ collective', 'Neuchâtel'],
    entree: 'Entrée libre',
    affiche: {asset: {_ref: 'image-19f7c1cdf5b45e70336e9d29c3986297079555de-2000x1500-jpg'}},
    date: '2026-12-18',
    ouverture: '18:00',
    fin: '21:00',
  }),
)
verifier('une soirée', soiree.searchParams.get('type'), 'soiree')
verifier('ses heures', [soiree.searchParams.get('heure'), soiree.searchParams.get('fin')], ['18:00', '21:00'])
verifier('son affiche', soiree.searchParams.get('largeur'), '2000')
verifier('son accroche', soiree.searchParams.get('accroche'), '#southgardenlovesyou')
verifier('ses lignes', soiree.searchParams.getAll('ligne'), ['DJ collective', 'Neuchâtel'])
verifier('son prix', soiree.searchParams.get('entree'), 'Entrée libre')
verifier('pas de formule pour une soirée', soiree.searchParams.has('formule'), false)
verifier('le vert, la couleur de départ : rien dans l’adresse', soiree.searchParams.has('fond'), false)
verifier(
  'une couleur inconnue : rien dans l’adresse',
  new URL(adresseDuFlyer('soiree', {title: 'X', couleurDuFlyer: 'violet'})).searchParams.has('fond'),
  false,
)
verifier(
  'une soirée rose',
  new URL(adresseDuFlyer('soiree', {title: 'X', couleurDuFlyer: 'rose'})).searchParams.get('fond'),
  'rose',
)

/* ---- Une fiche toute neuve : une adresse quand même ---- */
verifier('une fiche vide', new URL(adresseDuFlyer('emission', undefined)).searchParams.get('titre'), '')

/* ---- La page du site lit chacun des réglages de l'onglet ---- */
const page = readFileSync(new URL('../../js/pages/machine.js', import.meta.url), 'utf8')
const reglages = new Set([...live.searchParams.keys(), ...soiree.searchParams.keys()])
for (const nom of reglages) {
  const lu = page.includes(`"${nom}"`)
  verifier(`la page du site lit « ${nom} »`, lu, true)
}
verifier(
  'la page du site existe',
  readFileSync(new URL('../../machine/index.html', import.meta.url), 'utf8').includes('data-page="machine"'),
  true,
)

console.log(echecs === 0 ? `  ✓ ${reussites} vérifications passées.` : `  ✗ ${echecs} échec(s), ${reussites} réussite(s).`)
process.exit(echecs === 0 ? 0 : 1)
