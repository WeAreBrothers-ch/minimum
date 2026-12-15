/* ============================================================
   La feuille A4 du programme, vérifiée.

   Le cinéma clique « Imprimer » et affiche la feuille au mur : personne
   ne mesure les lignes avant. On vérifie donc ici que la feuille tient
   TOUJOURS sur une page, d'une semaine creuse à une semaine chargée, et
   qu'elle dit ce qu'elle doit dire.

   Le vrai code du Studio (impression/feuille.ts) est compilé par
   esbuild, puis exécuté : ce n'est pas une seconde version, c'est le même.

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

const {construireFeuille, tientSurUnePage, titreDeLaFeuille} = await chargerModule(
  '../sanity/plugins/planification/impression/feuille.ts',
)
const {mesuresDeLaFeuille, LIGNE_MIN} = await chargerModule(
  '../sanity/plugins/planification/impression/mesures.ts',
)

let echecs = 0
let reussites = 0

function verifier(intitule, condition, detail = '') {
  if (condition) {
    reussites += 1
    return
  }
  echecs += 1
  console.error(`✗ ${intitule}${detail ? `\n    ${detail}` : ''}`)
}

const DEBUT = '2026-09-30'
const FIN = '2026-10-06'
const JOURS = ['2026-09-30', '2026-10-01', '2026-10-02', '2026-10-03', '2026-10-04', '2026-10-05', '2026-10-06']

/** Une semaine ordinaire : quatre séances par jour, le dimanche à 17 h et 19 h. */
function semaine(seancesParJour) {
  return JOURS.flatMap((date) => {
    const dimanche = date === '2026-10-04'
    const heures = dimanche ? ['17:00', '17:00', '19:00', '19:00'] : ['19:00', '19:00', '21:00', '21:15']
    return Array.from({length: seancesParJour}, (_, i) => ({
      date,
      heure: heures[i % 4],
      salle: i % 2 === 0 ? 'Salle 1' : 'Hall-Bar',
      statut: 'disponible',
      filmId: `film-${i}`,
      titre: `Film numéro ${i}`,
      slug: null,
    }))
  })
}

console.log('\nLa feuille A4 du programme')

/* ---- Une seule page, quoi qu'il arrive ---- */
/* Une semaine ordinaire compte quatre séances par jour, cinq avec un
   événement au Hall-Bar ; six par jour laisse de la marge. */
for (const parJour of [1, 2, 4, 5, 6]) {
  const programme = semaine(parJour)
  const lignes = 1 + programme.length + JOURS.length
  const mesures = mesuresDeLaFeuille(lignes)
  verifier(
    `${programme.length} séances tiennent sur une page`,
    tientSurUnePage(programme) && mesures.hauteurTotale <= mesures.place,
    JSON.stringify(mesures),
  )
  verifier(
    `${programme.length} séances restent lisibles (lignes d'au moins ${LIGNE_MIN} mm)`,
    mesures.hauteurLigne >= LIGNE_MIN && mesures.tailleTexte >= 2,
    JSON.stringify(mesures),
  )
}
verifier(
  'Une semaine creuse ne gonfle pas démesurément',
  mesuresDeLaFeuille(8).hauteurLigne <= 9 && mesuresDeLaFeuille(8).tailleTexte <= 3.6,
)
verifier(
  'Une semaine impossible à loger sur une page est signalée',
  !tientSurUnePage(semaine(12)),
)

/* ---- Ce que la feuille dit ---- */
const html = construireFeuille(
  {debutSemaine: DEBUT, finSemaine: FIN, programme: semaine(4)},
  'https://studio.exemple/logo.png',
)
verifier(
  'Le titre annonce la semaine et son numéro',
  titreDeLaFeuille(DEBUT, FIN) === 'Programme du mercredi 30 septembre au mardi 6 octobre 2026 (40)',
  titreDeLaFeuille(DEBUT, FIN),
)
verifier('Le logo est en tête', /<img class="logo" src="https:\/\/studio\.exemple\/logo\.png"/.test(html))
verifier('Le format de page est A4', html.includes('size: A4 portrait'))
verifier('Les salles sont en majuscules', /td\.salle \{[^}]*text-transform: uppercase;/.test(html))
verifier(
  'Sont en gras : la semaine, les jours, la mention des séances spéciales et les jours fermés',
  (html.match(/font-weight: bold/g) ?? []).length === 4 &&
    /tr\.ferme td \{[^}]*font-weight: bold;/.test(html) &&
    /\.mention \{[^}]*font-weight: bold;/.test(html) &&
    /\.titre-semaine \{[^}]*font-weight: bold;/.test(html) &&
    /tr\.jour td \{[^}]*font-weight: bold;/.test(html),
)
verifier(
  'Le titre de la semaine a la même taille que le reste',
  (html.match(/font-size: [\d.]+mm/g) ?? []).every((taille, _, toutes) => taille === toutes[0]),
  String(html.match(/font-size: [\d.]+mm/g)),
)
verifier('Le logo occupe toute la largeur, comme dans la newsletter', /\.logo \{[^}]*width: 100%;/.test(html))
verifier('Les titres sont en majuscules', /td\.titre \{ text-transform: uppercase; \}/.test(html))
verifier('Chaque jour a son bandeau', (html.match(/<tr class="jour">/g) ?? []).length === 7)
verifier('Le dimanche est bien annoncé', html.includes('dimanche 4 octobre'))
verifier('Les 28 séances y sont', (html.match(/<tr class="seance">/g) ?? []).length === 28)
verifier('Les couleurs sortent à l’impression', html.includes('print-color-adjust: exact'))

const piege = construireFeuille(
  {
    debutSemaine: DEBUT,
    finSemaine: FIN,
    programme: [
      {date: DEBUT, heure: '19:00', salle: 'Salle 1', statut: 'complet', filmId: 'x', titre: '<script>Tom & Jerry</script>', slug: null},
    ],
  },
  'logo.png',
)
verifier('Un titre venu de Sanity est échappé', piege.includes('&lt;script&gt;Tom &amp; Jerry&lt;/script&gt;') && !piege.includes('<script>'))
verifier('Une séance complète le dit', piege.includes('· Complet'))

const vide = construireFeuille({debutSemaine: DEBUT, finSemaine: FIN, programme: []}, 'logo.png')
verifier('Une semaine sans séance le dit', vide.includes('Aucune séance cette semaine.'))

/* ---- Le lundi et le mardi en grisé, demandés le 5 octobre 2026 ---- */
/* « Pour faire apparaître les projections des lundis et mardis de la
   semaine précédente en grisé en haut de la newsletter et du programme à
   imprimer, c'est OK ? » */
const LUNDI = '2026-09-28'
const MARDI = '2026-09-29'
const avant = [LUNDI, LUNDI, MARDI, MARDI].map((date, i) => ({
  date, heure: i % 2 ? '21:00' : '19:00', salle: i % 2 ? 'Salle 2' : 'Salle 1', statut: 'disponible',
  filmId: `avant-${i}`, titre: `Film d'avant ${i}`, slug: null,
}))
{
  const feuille = construireFeuille(
    {debutSemaine: DEBUT, finSemaine: FIN, programme: semaine(4), lundiEtMardi: avant},
    'logo.png',
  )
  const [dessus, dessous] = feuille.split('<div class="titre-semaine">')
  verifier(
    'Le lundi et le mardi passent au-dessus du bandeau noir',
    dessus.includes('lundi 28 septembre') && dessus.includes('mardi 29 septembre') &&
      (dessus.match(/<tr class="seance">/g) ?? []).length === 4,
  )
  verifier(
    'La semaine, sous le bandeau, commence toujours le mercredi',
    !dessous.includes('lundi 28 septembre') &&
      dessous.indexOf('mercredi 30 septembre') < dessous.indexOf('jeudi 1 octobre') &&
      (dessous.match(/<tr class="seance">/g) ?? []).length === 28,
  )
  verifier(
    'Ils sont en grisé : leur tableau, et seulement le leur',
    /<table class="grise"/.test(dessus) && !/class="grise"/.test(dessous) &&
      /table\.grise td \{ color: #807d76; \}/.test(feuille) &&
      /table\.grise tr\.jour td \{ background: #ebeae6; color: #807d76; \}/.test(feuille),
  )
  verifier(
    'À la même taille de caractère que le reste',
    new Set(feuille.match(/font-size: [\d.]+mm/g)).size === 1,
    String(feuille.match(/font-size: [\d.]+mm/g)),
  )
  /* Les deux tableaux se partagent la hauteur au prorata de leurs lignes :
     6 lignes grisées (2 jours, 4 séances), 35 pour la semaine. */
  const hauteurs = [...feuille.matchAll(/<table[^>]*style="height: ([\d.]+)mm;"/g)].map((m) => Number(m[1]))
  const mesures = mesuresDeLaFeuille(6 + 1 + 35)
  verifier(
    'Les lignes grisées ont la même hauteur que celles de la semaine',
    hauteurs.length === 2 && Math.abs(hauteurs[0] / 6 - hauteurs[1] / 35) < 0.02,
    hauteurs.join(' | '),
  )
  verifier(
    'Les deux tableaux et le bandeau ensemble ne dépassent pas la place du tableau',
    hauteurs[0] + hauteurs[1] + mesures.hauteurBandeau <= mesures.hauteurTableau,
    `${hauteurs[0] + hauteurs[1] + mesures.hauteurBandeau} > ${mesures.hauteurTableau}`,
  )
  /* « Si tu arrives à rétrécir cette barre mahouse, c'est bien : qu'elle
     ait la même taille que les autres » (demande du cinéma, 7 octobre 2026). */
  verifier(
    'Le bandeau de la semaine a la hauteur d’une ligne, pas plus',
    /\.titre-semaine \{[^}]*height: ([\d.]+)mm;/.test(feuille) &&
      Math.abs(Number(/\.titre-semaine \{[^}]*height: ([\d.]+)mm;/.exec(feuille)[1]) - hauteurs[1] / 35) < 0.02,
    `${/\.titre-semaine \{[^}]*height: ([\d.]+)mm;/.exec(feuille)?.[1]} / ${hauteurs[1] / 35}`,
  )
}
/* L'hiver : 15 h, 17 h, 19 h et 21 h dans les deux salles le samedi et le
   dimanche, deux vagues les autres jours, et le lundi-mardi au-dessus. */
{
  const hiver = JOURS.flatMap((date) => {
    const weekEnd = date === '2026-10-03' || date === '2026-10-04'
    return (weekEnd ? ['15:00', '17:00', '19:00', '21:00'] : ['19:00', '21:00']).flatMap((heure) =>
      ['Salle 1', 'Hall-Bar'].map((salle) => ({
        date, heure, salle, statut: 'disponible', filmId: 'f', titre: 'Un film d’hiver', slug: null,
      })),
    )
  })
  verifier(
    `Une semaine d'hiver (${hiver.length} séances) et le lundi-mardi tiennent sur une page`,
    tientSurUnePage(hiver, avant),
  )
}
for (const parJour of [4, 5, 6]) {
  verifier(
    `${parJour * 7} séances et le lundi-mardi tiennent encore sur une page`,
    tientSurUnePage(semaine(parJour), avant),
  )
}
/* 42 séances font 49 lignes ; le lundi-mardi en ajoute 6 (55, la limite
   d'une page), ou 10 quand il est chargé (59, une de trop). */
/* ---- Le bandeau de la semaine et les jours, demandés le 5 octobre 2026 ---- */
/* « Ça serait bien de mieux distinguer graphiquement les deux couleurs du
   programme et des jours qui suivent : là ça fait comme une grosse barre
   noire au milieu du programme. » Les contrastes sont mesurés comme pour
   l'écran (WCAG) : une imprimante noir et blanc ne garde que la clarté. */
{
  const feuille = construireFeuille(
    {debutSemaine: DEBUT, finSemaine: FIN, programme: semaine(4), lundiEtMardi: avant},
    'logo.png',
  )
  const fond = (regle) => new RegExp(`${regle} \\{[^}]*background: (#[0-9a-f]{6});`).exec(feuille)?.[1]
  const semaineFond = fond('\\.titre-semaine')
  const jourFond = fond('tr\\.jour td')
  const avantFond = /table\.grise tr\.jour td \{ background: (#[0-9a-f]{6});/.exec(feuille)?.[1]
  const clarte = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const contraste = (a, b) => {
    const [x, y] = [clarte(a), clarte(b)].sort((m, n) => n - m)
    return (x + 0.05) / (y + 0.05)
  }
  verifier(
    'Le bandeau de la semaine et les jours ne font plus une seule barre noire',
    semaineFond && jourFond && contraste(semaineFond, jourFond) >= 7,
    `${semaineFond} / ${jourFond} : ${semaineFond && jourFond ? contraste(semaineFond, jourFond).toFixed(1) : '?'}:1`,
  )
  verifier(
    'Les jours se détachent encore des lignes des séances, sur fond blanc',
    jourFond && contraste(jourFond, '#ffffff') >= 1.5,
    jourFond,
  )
  verifier(
    'Le nom des jours se lit en noir sur leur gris',
    /tr\.jour td \{[^}]*color: #100f0c;/.test(feuille),
  )
  verifier(
    'Le lundi et le mardi restent plus pâles que les jours de la semaine',
    avantFond && jourFond && clarte(avantFond) > clarte(jourFond),
    `${avantFond} / ${jourFond}`,
  )
}

verifier(
  'Le lundi et le mardi comptent dans le calcul de la page',
  tientSurUnePage(semaine(6)) && tientSurUnePage(semaine(6), avant) &&
    !tientSurUnePage(semaine(6), [...avant, ...avant]),
)
{
  const sans = construireFeuille({debutSemaine: DEBUT, finSemaine: FIN, programme: semaine(4), lundiEtMardi: []}, 'logo.png')
  verifier(
    "Sans séance le lundi ni le mardi, rien ne s'ajoute au-dessus du bandeau",
    !sans.includes('class="grise"') && sans.split('<div class="titre-semaine">')[0].indexOf('<table') === -1,
  )
}

/* ---- Les jours fermés, demandés le 14 décembre 2026 ---- */
/* « Faudrait juste rajouter la fonction qui rajoute que c'est fermé lundi
   mardi mercredi jeudi pour travaux dans le programme à imprimer : que ça
   s'affiche sur la newsletter aussi. » */
{
  const {fermeturesAnnoncees, joursDuProgramme} = await chargerModule(
    '../sanity/plugins/planification/newsletter/fermetures.ts',
  )
  const {lignesDuProgramme} = await chargerModule('../sanity/plugins/planification/newsletter/programme.ts')
  const cases = [
    {_id: 'a', date: '2026-09-28', libelle: 'Fermé pour travaux', annoncer: true},
    {_id: 'b', date: '2026-09-29', libelle: 'Fermé pour travaux', annoncer: true},
    {_id: 'c', date: '2026-09-30', libelle: 'Fermé pour travaux', annoncer: true},
    {_id: 'c2', date: '2026-09-30', libelle: 'Fermé pour travaux', annoncer: true},
    {_id: 'd', date: '2026-10-01', libelle: 'Fermé pour travaux', annoncer: true},
    {_id: 'drafts.d', date: '2026-10-01', libelle: 'Fermé pour travaux', annoncer: true},
    {_id: 'e', date: '2026-10-02', libelle: 'Projection privée', annoncer: true},
    {_id: 'f', date: '2026-10-03', libelle: 'Vacances', annoncer: false},
    {_id: 'g', date: '2026-10-04', libelle: 'Vacances', annoncer: true},
    {_id: 'drafts.g', date: '2026-10-04', libelle: 'Vacances', annoncer: false},
  ]
  const fermetures = fermeturesAnnoncees(cases)
  verifier(
    "Les jours fermés s'annoncent une fois par jour ; ni les projections privées, ni les cases décochées",
    JSON.stringify(fermetures.map((f) => f.date)) === JSON.stringify(['2026-09-28', '2026-09-29', '2026-09-30', '2026-10-01']),
    JSON.stringify(fermetures),
  )
  const programme = semaine(4).filter((s) => s.date >= '2026-10-02')
  const jours = joursDuProgramme(programme, fermetures.filter((f) => f.date >= DEBUT))
  verifier(
    'Les jours fermés prennent leur place dans le programme, dans l’ordre',
    jours.map((j) => j.date).join() === JOURS.join() && jours[0].fermeture === 'Fermé pour travaux' && jours[0].seances.length === 0,
    jours.map((j) => j.date).join(),
  )
  const lundiEtMardi = []
  const feuille = construireFeuille(
    {debutSemaine: DEBUT, finSemaine: FIN, programme, lundiEtMardi, fermetures},
    'logo.png',
  )
  const [avant, apres] = feuille.split('<div class="titre-semaine">')
  verifier(
    'La feuille écrit « Fermé pour travaux » le lundi et le mardi, en grisé',
    avant.includes('class="grise"') && (avant.match(/class="seance ferme"/g) ?? []).length === 2,
  )
  verifier(
    'La feuille écrit « Fermé pour travaux » le mercredi et le jeudi de la semaine',
    (apres.match(/<tr class="seance ferme"><td colspan="3">Fermé pour travaux<\/td><\/tr>/g) ?? []).length === 2 &&
      !apres.includes('Aucune séance'),
  )
  const seulementFerme = construireFeuille(
    {debutSemaine: DEBUT, finSemaine: FIN, programme: [], lundiEtMardi: [], fermetures},
    'logo.png',
  )
  verifier(
    'Une semaine fermée ne dit pas « Aucune séance »',
    !seulementFerme.includes('Aucune séance') && seulementFerme.includes('Fermé pour travaux'),
  )
  const ligne = lignesDuProgramme(programme, false, fermetures.filter((f) => f.date >= DEBUT))
  verifier(
    'La newsletter écrit « FERMÉ POUR TRAVAUX » sous la barre du mercredi et du jeudi',
    (ligne.match(/FERMÉ POUR TRAVAUX/g) ?? []).length === 2 &&
      ligne.indexOf('MERCREDI 30 SEPTEMBRE') < ligne.indexOf('FERMÉ POUR TRAVAUX') &&
      ligne.indexOf('FERMÉ POUR TRAVAUX') < ligne.indexOf('JEUDI 1'),
  )
  verifier(
    'Sans fermeture, la newsletter ne change pas',
    lignesDuProgramme(programme) === lignesDuProgramme(programme, false, []) && !lignesDuProgramme(programme).includes('FERMÉ'),
  )
}

/* ---- Les soirées du club, demandées le 14 décembre 2026 ---- */
{
  const {soireesAnnoncees, avecLeClub} = await chargerModule('../sanity/plugins/planification/newsletter/soirees.ts')
  const {lignesDuProgramme} = await chargerModule('../sanity/plugins/planification/newsletter/programme.ts')
  const lues = [
    {_id: 'sg', date: '2026-10-02', titre: 'South Garden', ouverture: '18:00', genre: 'House', statut: 'disponible', annoncer: true},
    {_id: 'drafts.sg', date: '2026-10-02', titre: 'South Garden', ouverture: '18:00', genre: 'House', statut: 'disponible', annoncer: true},
    {_id: 'x', date: '2026-10-03', titre: 'Décochée', ouverture: '23:00', genre: null, statut: 'disponible', annoncer: false},
    {_id: 'y', date: '2026-10-03', titre: 'Annulée', ouverture: '23:00', genre: null, statut: 'annule', annoncer: true},
    {_id: 'z', date: '2026-10-03', titre: 'Pleine', ouverture: '23:00', genre: null, statut: 'complet', annoncer: true},
  ]
  const club = soireesAnnoncees(lues)
  verifier(
    "Les soirées cochées s'annoncent une fois ; ni les décochées, ni les annulées",
    club.map((s) => s.titre).join() === 'South Garden,Pleine' && club[0].salle === 'Club' && club[1].statut === 'complet',
    club.map((s) => s.titre).join(),
  )
  verifier(
    'Une soirée mène à sa page sur le site',
    club[0].lien === 'https://www.cineminimum.ch/soiree/?id=sg',
    club[0].lien,
  )
  const programme = avecLeClub(semaine(2), club, DEBUT, FIN)
  const vendredi = programme.filter((s) => s.date === '2026-10-02')
  verifier(
    'La soirée prend sa ligne dans son jour, à son heure',
    vendredi.map((s) => s.heure).join() === '18:00,19:00,19:00' && vendredi[0].titre === 'South Garden',
    vendredi.map((s) => `${s.heure} ${s.titre}`).join(' | '),
  )
  const ligne = lignesDuProgramme(programme)
  verifier(
    'La newsletter écrit la soirée, son style et « CLUB »',
    /SOUTH GARDEN<\/a>, HOUSE/.test(ligne) && ligne.includes('>CLUB<'),
  )
  const feuille = construireFeuille({debutSemaine: DEBUT, finSemaine: FIN, programme, lundiEtMardi: []}, 'logo.png')
  verifier('La feuille écrit la soirée et le Club', feuille.includes('South Garden, ') && feuille.includes('>Club<'))
}

/* ---- Les projections privées, demandées le 15 décembre 2026 ---- */
{
  const {projectionsPriveesAnnoncees} = await chargerModule('../sanity/plugins/planification/newsletter/privees.ts')
  const {fermeturesAnnoncees} = await chargerModule('../sanity/plugins/planification/newsletter/fermetures.ts')
  const {avecLeClub} = await chargerModule('../sanity/plugins/planification/newsletter/soirees.ts')
  const {lignesDuProgramme} = await chargerModule('../sanity/plugins/planification/newsletter/programme.ts')
  const cases = [
    {_id: 'pp', date: '2026-10-04', libelle: 'Projection privée', heure: '17:00', salle: 'Salle', annoncer: true},
    {_id: 'drafts.pp', date: '2026-10-04', libelle: 'Projection privée', heure: '18:00', salle: 'Salle', annoncer: true},
    {_id: 'non', date: '2026-10-03', libelle: 'Projection privée', heure: '17:00', salle: 'Salle', annoncer: false},
    {_id: 'club', date: '2026-10-05', libelle: 'Projection privée', heure: '20:00', salle: 'Club', annoncer: true},
    {_id: 'travaux', date: '2026-10-01', libelle: 'Fermé pour travaux', heure: '19:00', salle: 'Salle', annoncer: true},
  ]
  const privees = projectionsPriveesAnnoncees(cases)
  verifier(
    "Les projections privées cochées s'annoncent, dans leur version brouillon ; ni les décochées, ni les fermetures",
    privees.map((p) => `${p.date} ${p.heure} ${p.salle}`).join() === '2026-10-04 18:00 Salle,2026-10-05 20:00 Club' &&
      privees.every((p) => p.titre === 'Projection privée' && p.lien === null && p.filmId === null),
    JSON.stringify(privees),
  )
  verifier(
    "Une projection privée ne ferme pas la journée",
    fermeturesAnnoncees(cases).map((f) => f.date).join() === '2026-10-01',
  )
  const programme = avecLeClub(semaine(2), privees, DEBUT, FIN)
  const dimanche = programme.filter((s) => s.date === '2026-10-04')
  verifier(
    'La projection privée prend sa ligne dans son jour, à son heure',
    dimanche.map((s) => s.heure).join() === '17:00,17:00,18:00' && dimanche.at(-1).titre === 'Projection privée',
    dimanche.map((s) => `${s.heure} ${s.titre}`).join(' | '),
  )
  const ligne = lignesDuProgramme(programme)
  verifier(
    'La newsletter écrit « PROJECTION PRIVÉE », sans lien',
    ligne.includes('>PROJECTION PRIVÉE<') && !/<a [^>]*>PROJECTION PRIVÉE/.test(ligne),
  )
  const feuille = construireFeuille({debutSemaine: DEBUT, finSemaine: FIN, programme, lundiEtMardi: []}, 'logo.png')
  verifier(
    'La feuille écrit la projection privée à son heure',
    /<td class="heure">18:00<\/td><td class="titre">Projection privée<\/td>/.test(feuille),
  )
}

console.log(
  `\n${reussites} vérification${reussites > 1 ? 's' : ''} passée${reussites > 1 ? 's' : ''}` +
    (echecs ? `, ${echecs} en échec.\n` : '.\n'),
)

if (echecs > 0) {
  console.error("La feuille à imprimer ne dit plus ce qu'elle devrait.\n")
  process.exit(1)
}
