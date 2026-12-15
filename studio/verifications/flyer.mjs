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
    /* Le post Instagram charge la police du site (insta/rendu.ts). */
    loader: {'.woff2': 'dataurl'},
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
verifier('sans choix (le vert acide) : rien dans l’adresse', soiree.searchParams.has('fond'), false)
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

/* ---- Au hasard (le client, 15.12.2026 : « de manière aléatoire à chaque flyer ») ---- */
const hasard = new URL(adresseDuFlyer('soiree', {_id: 'drafts.abc-123', title: 'X', couleurDuFlyer: 'hasard'}))
verifier('au hasard : dit dans l’adresse', hasard.searchParams.get('fond'), 'hasard')
verifier('au hasard : l’identifiant, sans « drafts. »', hasard.searchParams.get('id'), 'abc-123')
verifier('le jaune fluo', new URL(adresseDuFlyer('emission', {couleurDuFlyer: 'jaune'})).searchParams.get('fond'), 'jaune')

const couleursStudio = await chargerModule('../sanity/minimum/flyer/couleurs.ts')
const couleursSite = await chargerModule('../../js/flyer-couleurs.js')
verifier('les mêmes couleurs, dans le même ordre', couleursStudio.COULEURS_FLYER.map((c) => c.value), [...couleursSite.COULEURS_FLYER])
const ids = ['soiree-2026-12-18-south-garden', '25a06734-969b-48e7-b2c5-69612d5a61e0', 'drafts.x', 'versions.r1.x', 'x', '', 'émission-été']
for (let i = 0; i < 60; i += 1) ids.push(`fiche-${i}-${(i * 7919).toString(36)}`)
verifier(
  'au hasard : le Studio tire la même couleur que le site',
  ids.map((id) => couleursStudio.couleurAuHasard(id)),
  ids.map((id) => couleursSite.couleurAuHasard(id)),
)
verifier('au hasard : le brouillon a la couleur de la fiche', couleursSite.couleurAuHasard('drafts.x'), couleursSite.couleurAuHasard('x'))
verifier(
  'au hasard : toutes les couleurs sortent',
  new Set(ids.map((id) => couleursSite.couleurAuHasard(id))).size,
  couleursSite.COULEURS_FLYER.length,
)
verifier('sans choix : le vert acide', [couleursSite.couleurDuFlyer(undefined, 'x'), couleursStudio.couleurDuFlyer(null, 'x')], ['vert', 'vert'])
verifier('le fond au hasard, en hexadécimal', couleursStudio.fondDuFlyer('hasard', 'x'), couleursStudio.COULEURS_FLYER.find((c) => c.value === couleursSite.couleurAuHasard('x')).hex)

/* ---- Le recadrage et le point d'intérêt (« c'est important que je puisse croper l'image manuellement ») ---- */
const {recadrageDe} = await chargerModule('../sanity/minimum/flyer/adresse.ts')
const {lireImage} = await chargerModule('../../js/sanity.js')
const {cadreDeLaPhoto} = await chargerModule('../../js/flyer-forme.js')
/* Borat, le 15.12.2026 : un carré recadré en bas, le cercle ajusté par le Studio au recadrage. */
const borat = {
  crop: {top: 0, bottom: 0.13728501347079955, left: 0, right: 0},
  hotspot: {x: 0.5, y: 0.4266535372713775, width: 1, height: 0.853307074542755},
}
verifier('Borat : le recadrage, en pixels', recadrageDe(borat, 447, 447), {cadre: [0, 0, 447, 386], point: null})
const boratSite = lireImage({url: 'https://cdn.sanity.io/images/p/d/a-447x447.jpg', alt: '', largeur: 447, hauteur: 447, ...borat})
verifier('Borat : le site lit le même recadrage', [boratSite.cadre, boratSite.point ?? null, boratSite.largeur, boratSite.hauteur], [{x: 0, y: 0, largeur: 447, hauteur: 386}, null, 447, 386])
verifier('Borat : sur le flyer, le haut en 4:3', cadreDeLaPhoto(boratSite), {x: 0, y: 0, largeur: 447, hauteur: 335})
const point = {hotspot: {x: 0.3, y: 0.7, width: 0.2, height: 0.2}}
verifier('un point d’intérêt, en pixels', recadrageDe(point, 1000, 2000), {cadre: null, point: [300, 1400]})
const enHauteur = lireImage({url: 'u', alt: '', largeur: 1000, hauteur: 2000, ...point})
verifier('le site lit le même point', enHauteur.point, {x: 300, y: 1400})
verifier('une photo en hauteur : 4:3 autour du point', cadreDeLaPhoto(enHauteur), {x: 0, y: 1025, largeur: 1000, hauteur: 750})
verifier('une photo en hauteur sans point : le haut', cadreDeLaPhoto({url: 'u', alt: '', largeur: 1000, hauteur: 2000}), {x: 0, y: 0, largeur: 1000, hauteur: 750})
verifier('une photo en largeur sans point : le milieu', cadreDeLaPhoto({url: 'u', alt: '', largeur: 1920, hauteur: 1080}), {x: 240, y: 0, largeur: 1440, hauteur: 1080})
verifier('une photo en 4:3 : entière', cadreDeLaPhoto({url: 'u', alt: '', largeur: 2000, hauteur: 1500}), {x: 0, y: 0, largeur: 2000, hauteur: 1500})
verifier('sans mesures : pas de cadre', cadreDeLaPhoto({url: 'u', alt: ''}), null)
verifier('le cercle de départ : pas de point', recadrageDe({hotspot: {x: 0.5, y: 0.5, width: 1, height: 1}}, 100, 100).point, null)
const recadree = new URL(
  adresseDuFlyer('soiree', {_id: 'b', title: 'Borat', couleurDuFlyer: 'hasard', affiche: {asset: {_ref: 'image-abc-447x447-jpg'}, crop: borat.crop, hotspot: {x: 0.2, y: 0.3, width: 0.1, height: 0.1}}}),
)
verifier('l’onglet donne le recadrage et le point', [recadree.searchParams.get('cadre'), recadree.searchParams.get('point')], ['0,0,447,386', '89,134'])

/* ---- Une soirée annulée : « ANNULÉ » sur la photo (le client, 15.12.2026) ---- */
const annulee = new URL(adresseDuFlyer('soiree', {_id: 'b', title: 'Borat', status: 'annule', date: '2027-04-01'}))
verifier('l’onglet dit qu’une soirée est annulée', annulee.searchParams.get('etat'), 'annule')
verifier('des places disponibles : rien', new URL(adresseDuFlyer('soiree', {title: 'B', status: 'disponible'})).searchParams.has('etat'), false)
verifier('un live n’a pas d’état', new URL(adresseDuFlyer('emission', {title: 'L', status: 'annule'})).searchParams.has('etat'), false)
const flyerSite = await chargerModule('../../js/flyer.js')
const soireeAnnulee = {id: 'b', titre: 'Borat', date: '2027-04-01', heure: '22:00', fin: '02:00', description: null, lineUp: [], age: null, tarifs: [], affiche: {url: 'https://cdn.sanity.io/images/hvxsup1j/production/abc-447x447.jpg', alt: '', largeur: 447, hauteur: 447}, etat: 'annule'}
const htmlAnnule = flyerSite.flyerSoireeHTML(soireeAnnulee, '../', {lien: '#'})
verifier('le flyer du site écrit « Annulé » dans la photo', /<span class="flyer__photo">.*<span class="flyer__etat flyer__etat--annule" aria-hidden="true">Annulé<\/span><\/span>/.test(htmlAnnule), true)
verifier('… et le dit aux lecteurs d’écran', htmlAnnule.includes('aria-label="Annulé : Borat'), true)
verifier('une soirée ouverte : pas de « Annulé »', flyerSite.flyerSoireeHTML({...soireeAnnulee, etat: undefined}, '../', {lien: '#'}).includes('flyer__etat'), false)
verifier('sans photo : « Annulé » en haut de la bande', flyerSite.flyerSoireeHTML({...soireeAnnulee, affiche: null}, '../', {lien: '#'}).includes('<span class="flyer__bande" aria-hidden="true"><span class="flyer__etat flyer__etat--annule"'), true)
const htmlComplet = flyerSite.flyerSoireeHTML({...soireeAnnulee, etat: 'complet'}, '../', {lien: '#'})
verifier('une soirée complète : « Complet » dans la photo', htmlComplet.includes('<span class="flyer__etat flyer__etat--complet" aria-hidden="true">Complet</span></span>'), true)
verifier('… et le dit aux lecteurs d’écran', htmlComplet.includes('aria-label="Complet : Borat'), true)
verifier('l’onglet dit qu’une soirée est complète', new URL(adresseDuFlyer('soiree', {_id: 'b', title: 'Borat', status: 'complet', date: '2027-04-01'})).searchParams.get('etat'), 'complet')

/* ---- Le post Instagram : le flyer, avec le recadrage, l'état et le jour comme sur le site ---- */
const insta = await chargerModule('../sanity/minimum/insta/propositions.ts')
const [postBorat] = insta.propositionsSoiree(
  {_id: 'b', title: 'Borat', date: '2027-04-01', ouverture: '22:00', fin: '02:00', status: 'annule', entree: 'Entrée libre',
    affiche: {url: 'https://cdn.sanity.io/images/x.jpg', largeur: 447, hauteur: 447, crop: borat.crop, hotspot: borat.hotspot}},
  {},
)
verifier('le post d’une soirée annulée écrit « Annulé »', postBorat.visuel.etiquette?.texte, 'Annulé')
verifier('le post garde le recadrage de Sanity', [postBorat.visuel.image?.cadre, postBorat.visuel.image?.point ?? null, postBorat.visuel.image?.largeur], [[0, 0, 447, 386], null, 447])
verifier('le post écrit « jeudi 1er », comme le site', postBorat.visuel.blocs?.quand.slice(0, 3), ['jeudi 1er', 'avril', '2027'])
verifier('sans mesures, pas de recadrage', insta.propositionsSoiree({title: 'S', affiche: {url: 'https://cdn.sanity.io/images/y.jpg', crop: borat.crop}}, {})[0].visuel.image?.cadre, undefined)

/* ---- Une fiche toute neuve : une adresse quand même ---- */
verifier('une fiche vide', new URL(adresseDuFlyer('emission', undefined)).searchParams.get('titre'), '')

/* ---- La page du site lit chacun des réglages de l'onglet ---- */
const page = readFileSync(new URL('../../js/pages/machine.js', import.meta.url), 'utf8')
const reglages = new Set([...live.searchParams.keys(), ...soiree.searchParams.keys(), ...recadree.searchParams.keys(), ...annulee.searchParams.keys()])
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
