/* ============================================================
   La planification de départ, écrite dans Sanity.

   Le 10.12.2026, Eliott a demandé qu'un film ne soit plus sur le site
   s'il n'a pas de séance dans la Planification, et que les huit films
   du mur y restent en attendant le vrai programme. Leurs séances ont été
   tirées au hasard une fois pour toutes : elles sont dans le site
   (PLANIFICATION_DE_DEPART, js/demo/films.js), et ce script écrit les
   mêmes dans Sanity, salle de cinéma, places disponibles.

   Il faut être connecté à Sanity (npx sanity login), avec le droit
   d'écrire dans le projet. Depuis le dossier studio :

     npx sanity exec outils/planification-aleatoire.ts --with-user-token -- --essai
         montre ce qui serait écrit, sans rien écrire ;
     npx sanity exec outils/planification-aleatoire.ts --with-user-token
         écrit les séances (les relancer ne crée rien en double) ;
     npx sanity exec outils/planification-aleatoire.ts --with-user-token -- --retirer
         les retire toutes, quand le vrai programme est là.

   Une case déjà prise dans la Planification (même jour, même heure, même
   salle) n'est pas touchée : la séance tirée au hasard est laissée de côté.
   ============================================================ */
import {getCliClient} from 'sanity/cli'

import {PLANIFICATION_DE_DEPART} from '../../js/demo/films.js'

/** Le film du site → sa fiche dans Sanity. */
const FICHES = {
  'orwell-2-2-5': 'a2ca976f-26a6-4a4f-bbc3-3b81fb73744b',
  'islande-un-jour-sans-femmes': '42f58654-f6b3-4003-901c-c94b71853bf3',
  'enjoy-your-stay': 'a8330ef5-6c6e-433a-96c9-650bc290ced1',
  'mr-nobody-against-putin': 'e30ad9bc-2932-45d6-a47f-b468b5fd7135',
  'nicole-nicole': 'film-nicole-nicole',
  'une-usine-en-catalogne': 'film-une-usine-en-catalogne',
  'mit-einem-tiger-schlafen': 'f7c24456-9aa2-4a46-a45b-f7e40b320f49',
  'entre-les-plantes': '6d70e528-4448-423d-8ca9-d7cd9e2759fa',
}
const PREFIXE = 'seance-aleatoire-'
const SALLE = 'Salle'

const options = process.argv.slice(2)
const essai = options.includes('--essai')
const client = getCliClient({apiVersion: '2024-10-01'})

const identifiant = (seance) => `${PREFIXE}${seance.date}-${seance.heure.replace(':', '')}`
const caseDe = (date, heure, salle) => `${date} ${heure} ${salle}`

async function retirer() {
  const ids = await client.fetch(`*[_id in path($publie) || _id in path($brouillon)]._id`, {
    publie: `${PREFIXE}*`,
    brouillon: `drafts.${PREFIXE}*`,
  })
  console.log(`${ids.length} séance(s) de la planification de départ à retirer.`)
  if (essai || ids.length === 0) return
  const transaction = client.transaction()
  for (const id of ids) transaction.delete(id)
  await transaction.commit()
  console.log('Retirées.')
}

async function ecrire() {
  const fiches = new Set(await client.fetch(`*[_type == "film" && _id in $ids]._id`, {ids: Object.values(FICHES)}))
  const manquantes = Object.entries(FICHES).filter(([, id]) => !fiches.has(id))
  if (manquantes.length > 0) {
    throw new Error(`Fiche de film introuvable dans Sanity : ${manquantes.map(([film]) => film).join(', ')}.`)
  }

  const debut = PLANIFICATION_DE_DEPART.reduce((min, s) => (s.date < min ? s.date : min), '9999-12-31')
  const prises = new Set(
    (
      await client.fetch(
        `*[_type == "screening" && date >= $debut && !(_id in path($publie)) && !(_id in path($brouillon))]{date, time, room}`,
        {debut, publie: `${PREFIXE}*`, brouillon: `drafts.${PREFIXE}*`},
      )
    ).map((s) => caseDe(s.date, s.time, s.room ?? SALLE)),
  )

  const aEcrire = []
  const laissees = []
  for (const seance of PLANIFICATION_DE_DEPART) {
    const film = FICHES[seance.filmId]
    if (!film) throw new Error(`Film sans fiche Sanity connue : ${seance.filmId}.`)
    if (prises.has(caseDe(seance.date, seance.heure, SALLE))) {
      laissees.push(`${seance.date} ${seance.heure} (${seance.filmId})`)
      continue
    }
    aEcrire.push({
      _id: identifiant(seance),
      _type: 'screening',
      film: {_type: 'reference', _ref: film},
      date: seance.date,
      time: seance.heure,
      room: SALLE,
      status: 'disponible',
    })
  }

  console.log(`${aEcrire.length} séance(s) à écrire, du ${aEcrire[0]?.date ?? '—'} au ${aEcrire.at(-1)?.date ?? '—'}.`)
  if (laissees.length > 0) console.log(`Case déjà prise, séance laissée de côté : ${laissees.join(' ; ')}.`)
  if (essai || aEcrire.length === 0) return
  const transaction = client.transaction()
  for (const document of aEcrire) transaction.createOrReplace(document)
  await transaction.commit()
  console.log('Écrites : elles sont dans la Planification et sur le site.')
}

;(options.includes('--retirer') ? retirer() : ecrire()).catch((erreur) => {
  console.error(erreur instanceof Error ? erreur.message : erreur)
  process.exitCode = 1
})
