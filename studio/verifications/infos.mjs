/* ============================================================
   La page Infos et le Studio disent la même chose.

   Tant qu'une case des Réglages est vide, le site garde le texte de
   infos/index.html ; le bouton « Reprendre le texte du site » du
   Studio recopie celui de sanity/minimum/infos/textes-du-site.ts.
   On vérifie ici que les deux sont identiques, pour que le bouton
   recopie bien ce que la page affiche.

   Pour lancer :  npm test
   ============================================================ */
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'

const compile = await build({
  entryPoints: [new URL('../sanity/minimum/infos/textes-du-site.ts', import.meta.url).pathname],
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
})
const {TEXTES_DU_SITE} = await import(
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

/* Le texte de la page, sans balises, les espaces et traits insécables
   ramenés à l'ordinaire. */
const html = await readFile(new URL('../../infos/index.html', import.meta.url), 'utf8')
const page = html
  .replace(/<[^>]+>/g, ' ')
  .replaceAll('&nbsp;', ' ')
  .replaceAll('&#8209;', '-')
  .replaceAll('&#8217;', '’')
  .replaceAll('&amp;', '&')
  .replace(/\s+/g, ' ')

const textes = [
  TEXTES_DU_SITE.adresseDetail,
  TEXTES_DU_SITE.billets,
  TEXTES_DU_SITE.projectionPrivee.detail,
  TEXTES_DU_SITE.locationSalle.texte,
  TEXTES_DU_SITE.locationSalle.contact,
  ...TEXTES_DU_SITE.credits.flatMap((c) => [c.titre, c.texte]),
  ...TEXTES_DU_SITE.autresTarifs.map((t) => t.libelle),
]
for (const texte of textes) verifier(`La page Infos écrit « ${texte} »`, page.includes(texte))
verifier('La projection privée coûte ce que la page dit', page.includes(TEXTES_DU_SITE.projectionPrivee.prix))

/* Les crochets que le site remplit d'après Sanity (js/pages/infos.js). */
for (const cle of ['adresse', 'adresse-detail', 'carte', 'bureau', 'cinema', 'email', 'tarifs', 'billets', 'membre', 'privee', 'iban', 'location', 'merci', 'credits']) {
  verifier(`La page Infos a la case « ${cle} »`, html.includes(`data-infos="${cle}"`))
}

console.log(`${reussites} vérification(s) réussie(s), ${echecs} échec(s).`)
process.exit(echecs > 0 ? 1 : 0)
