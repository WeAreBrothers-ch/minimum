/* ============================================================
   Les jours de fermeture : le Studio et le site disent la même chose.

   Le Studio tient les genres de cases sans film (sanity/casesSansFilm.ts) ;
   ceux qui prennent toute la journée — « Vacances », « Fermé pour
   travaux » — ferment le cinéma, et l'agenda du site les annonce
   (« Cinéma fermé »). Le site garde sa propre liste
   (js/programme-sanity.js, LIBELLES_FERMETURE) : on vérifie ici que les
   deux s'accordent, pour qu'un genre ajouté d'un côté ne manque pas
   de l'autre.

   Pour lancer :  npm test
   ============================================================ */
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'

const compile = await build({
  entryPoints: [new URL('../sanity/casesSansFilm.ts', import.meta.url).pathname],
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
})
const {GENRES_SANS_FILM} = await import(
  `data:text/javascript;base64,${Buffer.from(compile.outputFiles[0].text).toString('base64')}`
)

let reussites = 0
let echecs = 0
function verifier(nom, ok, detail = '') {
  if (ok) reussites += 1
  else {
    echecs += 1
    console.error(`✗ ${nom}${detail ? ` — ${detail}` : ''}`)
  }
}

const site = await readFile(new URL('../../js/programme-sanity.js', import.meta.url), 'utf8')
const trouve = site.match(/export const LIBELLES_FERMETURE = (\[[^\]]*\]);/)
verifier('Le site déclare ses libellés de fermeture', Boolean(trouve))
const duSite = trouve ? JSON.parse(trouve[1]) : []
const duStudio = GENRES_SANS_FILM.filter((genre) => genre.toutLeJour).map((genre) => genre.libelle)

verifier(
  'Le site annonce les mêmes fermetures que le Studio',
  JSON.stringify([...duSite].sort()) === JSON.stringify([...duStudio].sort()),
  `site : ${duSite.join(', ')} ; Studio : ${duStudio.join(', ')}`,
)
verifier('« Fermé pour travaux » ferme la journée', duStudio.includes('Fermé pour travaux'))
verifier('« Projection privée » ne ferme pas la journée', !duStudio.includes('Projection privée'))

console.log(`${reussites} vérification(s) réussie(s), ${echecs} échec(s).`)
process.exit(echecs > 0 ? 1 : 0)
