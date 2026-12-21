// @ts-check
/* Minimum : le vrai programme de la semaine du 2 au 8 décembre 2026,
   repris de cineminimum.ch le 4 décembre (résumés reformulés, liens et
   bandes-annonces tels que publiés). Les affiches sont celles du programme de cineminimum.ch,
   enregistrées avec le site (assets/img/affiches/) : elles s’affichent même
   quand le catalogue (Sanity) ne répond pas. */

/** @typedef {import("../types.js").Film} Film */
/** @typedef {import("../types.js").Seance} Seance */
/** @typedef {import("../types.js").Tarif} Tarif */

/** Les tarifs du cinéma, ceux de la page Infos. L’AG culturel (CHF 0.–)
    ne se vend pas en ligne : il se présente à la buvette.
    @type {Tarif[]} */
export const TARIFS_CINEMA_DEMO = [
  { cle: "ordinaire", libelle: "Ordinaire", detail: null, prix: 16 },
  { cle: "avs", libelle: "AVS, AI, chômeur.euse.s", detail: null, prix: 14 },
  {
    cle: "soutien",
    libelle: "Réduit",
    detail: "Membres de soutien, abonné.e.s au journal Le Courrier, étudiant.e.s, carte Culture Caritas",
    prix: 10,
  },
];

/**
 * Les champs communs à tous les films de la démonstration.
 * @param {Pick<Film, "id" | "titre" | "realisation" | "pays" | "annee" | "duree" | "version" | "age" | "genre" | "resume"> & Partial<Film>} film
 * @returns {Film}
 */
function film(film) {
  return {
    avec: null, mention: null, bandeAnnonce: null, liens: [], aLAffiche: false, prochainement: false, sortie: null, affiche: null,
    titreOriginal: null, presence: null, presenceJour: null, photos: [],
    ...film,
  };
}

/** @type {Film[]} */
const FILMS = [
  film({
    id: "orwell-2-2-5", titre: "Orwell 2+2=5", realisation: "Raoul Peck", pays: "États-Unis",
    annee: 2025, duree: 119, version: "VOSTFR", age: "14/16 ans", genre: "Documentaire",
    resume: "À la fin de sa vie, George Orwell achève 1984. Raoul Peck explore les idées de ce roman visionnaire, double discours, novlangue, Big Brother, et montre combien elles résonnent aujourd’hui.",
    bandeAnnonce: "https://www.youtube.com/watch?v=iF05ALukec8",
    liens: [{ genre: "Critique", source: "La Presse", url: "https://www.lapresse.ca/cinema/critiques/2025-10-10/orwell-2-2-5/une-epoque-a-la-derive.php" }],
  }),
  film({
    id: "islande-un-jour-sans-femmes", titre: "Islande, un jour sans femmes",
    realisation: "Pamela Hogan et Hrafnhildur Gunnarsdóttir", pays: "Islande",
    annee: 2024, duree: 77, version: "VOSTFR", age: "10/12 ans", genre: "Documentaire",
    resume: "Un matin d’automne 1975, 90\u00a0% des Islandaises cessent de travailler, de cuisiner et de s’occuper des enfants. Le pays est paralysé, et l’Islande devient « le meilleur endroit au monde pour être une femme ».",
    bandeAnnonce: "https://www.youtube.com/watch?v=E3BLwtd1Z0k",
    liens: [{ genre: "Critique", source: "Télérama", url: "https://www.telerama.fr/television/islande-un-jour-sans-femmes-notre-critique_cri-7041034.php" }],
  }),
  film({
    id: "enjoy-your-stay", titre: "Enjoy Your Stay",
    realisation: "Dominique Locher et Mary Honeylyn Joy Alipo", pays: "Suisse",
    annee: 2026, duree: 99, version: "VOSTFR", age: "16/16 ans", genre: "Fiction",
    resume: "Une femme de ménage philippine sans papiers travaille au noir à Verbier. Pour rentrer à Manille et défendre la garde de sa fille, elle doit réunir d’urgence une grosse somme.",
    bandeAnnonce: "https://www.youtube.com/watch?v=ZVooUpk6XS0",
    liens: [{ genre: "Distribution", source: "Cineworx", url: "https://cineworx.ch/movie/enjoy-your-stay-2/" }],
  }),
  film({
    id: "mr-nobody-against-putin", titre: "Mr. Nobody Against Putin",
    realisation: "David Borenstein et Pavel Ilyich Talankin", pays: "Danemark, Tchéquie, Allemagne",
    annee: 2025, duree: 90, version: "VOSTFR", age: "16/16 ans", genre: "Documentaire",
    mention: "Meilleur documentaire, Oscar 2026",
    resume: "Dans une ville de l’Oural, un enseignant filme en secret, pendant deux ans, l’endoctrinement patriotique et militariste imposé aux écoliers après l’invasion de l’Ukraine. Un acte de résistance qui met sa vie en danger.",
    bandeAnnonce: "https://www.youtube.com/watch?v=qufodzXdabg",
    liens: [{ genre: "Distribution", source: "Let’s Doc", url: "https://letsdoc.ch/fr/pro/films/mr-nobody-against-putin" }],
  }),
  film({
    id: "nicole-nicole", titre: "Nicole Nicole", realisation: "Lauren Dällenbach", pays: "Suisse",
    annee: 2026, duree: 94, version: "VOSTFR", age: "16/16 ans", genre: "Documentaire",
    resume: "Nicole vit depuis plus de cinquante ans avec sa mère, dans la maison familiale. Sa nièce Lauren la filme et accompagne son émancipation.",
    bandeAnnonce: "https://www.youtube.com/watch?v=LTNtRLSrizE",
    liens: [{ genre: "Article", source: "RTS", url: "https://www.rts.ch/info/culture/cinema/2026/article/nicole-nicole-le-film-de-lauren-dallenbach-sur-sa-tante-atypique-29399567.html" }],
  }),
  film({
    id: "une-usine-en-catalogne", titre: "Une usine en Catalogne", realisation: "Helena Dali", pays: "Suisse",
    annee: 2025, duree: 65, version: "VOSTFR", age: "16/16 ans", genre: "Documentaire", prochainement: true, sortie: "2026-12-09",
    presence: "la réalisatrice Helena Dali", presenceJour: "2026-12-10",
    resume: "La vie de César Dubler, émigré suisse devenu entrepreneur à Barcelone, entre révolution, expropriation, guerre civile et franquisme. À partir des souvenirs de famille et des archives, la réalisatrice lutte contre l’oubli.",
    bandeAnnonce: "https://vimeo.com/1185454429",
    liens: [{ genre: "Fiche", source: "Swiss Films", url: "https://www.swissfilms.ch/fr/movie/eine-fabrik-in-katalonien/fa2991584cd846739348ac5ba63e6604" }],
  }),
  film({
    id: "mit-einem-tiger-schlafen", titre: "Mit einem Tiger schlafen", realisation: "Anja Salomonowitz",
    avec: "Birgit Minichmayr", pays: "Autriche",
    annee: 2024, duree: 107, version: "VOSTFR", age: "12/16 ans", genre: "Documentaire", prochainement: true, sortie: "2026-12-16",
    resume: "Portrait poétique de la peintre autrichienne Maria Lassnig, de son enfance difficile à son succès tardif, dans un monde de l’art dominé par les hommes.",
    bandeAnnonce: "https://www.youtube.com/watch?v=G7_Oe-COhZ4",
    liens: [{ genre: "Distribution", source: "Xenix Film", url: "https://www.xenixfilm.ch/de/film_info.php?ID=12100" }],
  }),
  film({
    id: "entre-les-plantes", titre: "Entre les plantes", realisation: "Antshi von Moos", pays: "Suisse",
    annee: 2025, duree: 66, version: "VOSTFR", age: "6/16 ans", genre: "Documentaire", prochainement: true, sortie: "2027-01-06",
    resume: "À Zurich, une équipe de recherche dirigée par une femme tente de percer la chimie secrète qui fait fleurir les plantes. Le film explore les liens entre plantes, insectes et humains dans un monde instable.",
    bandeAnnonce: "https://www.youtube.com/watch?v=sO5hJXRwQmA",
    liens: [{ genre: "Site du film", source: "Unter Pflanzen", url: "https://unterpflanzen.ch/fr/" }],
  }),
];

/** Largeur et hauteur de chaque affiche, en pixels.
    @type {Record<string, [number, number]>} */
const TAILLES_AFFICHES = {
  "orwell-2-2-5": [607, 864],
  "islande-un-jour-sans-femmes": [605, 863],
  "enjoy-your-stay": [720, 900],
  "mr-nobody-against-putin": [603, 905],
  "nicole-nicole": [400, 570],
  "une-usine-en-catalogne": [606, 866],
  "mit-einem-tiger-schlafen": [606, 864],
  "entre-les-plantes": [605, 853],
};

/** @type {Film[]} */
export const FILMS_DEMO = FILMS.map((f) => {
  const taille = TAILLES_AFFICHES[f.id];
  if (!taille) return f;
  return {
    ...f,
    affiche: { url: `assets/img/affiches/${f.id}.jpg`, alt: `Affiche du film ${f.titre}`, largeur: taille[0], hauteur: taille[1] },
  };
});

/**
 * @param {string} filmId
 * @param {string} date
 * @param {string} heure
 * @returns {Seance}
 */
function seance(filmId, date, heure) {
  return { id: `${filmId}-${date}-${heure.replace(":", "")}`, filmId, date, heure };
}

/** La planification de départ, tirée au hasard (graine fixe) le 10.12.2026
    à la demande d'Eliott : un film n'est plus sur le site s'il n'a pas de
    séance dans la Planification (js/donnees.js), et les huit films du mur
    devaient y rester. Du mercredi 9 décembre 2026 au dimanche 10 janvier
    2027, 19 h et 21 h (17 h et 19 h le dimanche), salle de cinéma ; un film
    ne joue pas avant sa sortie ; Une usine en Catalogne joue le 10.12 à
    19 h, le soir où la réalisatrice est là. Les mêmes séances sont dans
    Sanity (identifiants « seance-aleatoire-… », écrites par
    studio/outils/planification-aleatoire.ts, qui les lit ici) : à
    remplacer par le vrai programme.
    @type {Seance[]} */
export const PLANIFICATION_DE_DEPART = [
  seance("une-usine-en-catalogne", "2026-12-09", "19:00"),
  seance("enjoy-your-stay", "2026-12-09", "21:00"),
  seance("une-usine-en-catalogne", "2026-12-10", "19:00"),
  seance("orwell-2-2-5", "2026-12-10", "21:00"),
  seance("une-usine-en-catalogne", "2026-12-11", "19:00"),
  seance("nicole-nicole", "2026-12-11", "21:00"),
  seance("mr-nobody-against-putin", "2026-12-12", "19:00"),
  seance("islande-un-jour-sans-femmes", "2026-12-12", "21:00"),
  seance("une-usine-en-catalogne", "2026-12-13", "17:00"),
  seance("orwell-2-2-5", "2026-12-13", "19:00"),
  seance("islande-un-jour-sans-femmes", "2026-12-14", "19:00"),
  seance("une-usine-en-catalogne", "2026-12-14", "21:00"),
  seance("mr-nobody-against-putin", "2026-12-15", "19:00"),
  seance("nicole-nicole", "2026-12-15", "21:00"),
  seance("mit-einem-tiger-schlafen", "2026-12-16", "19:00"),
  seance("islande-un-jour-sans-femmes", "2026-12-16", "21:00"),
  seance("mit-einem-tiger-schlafen", "2026-12-17", "19:00"),
  seance("enjoy-your-stay", "2026-12-17", "21:00"),
  seance("mit-einem-tiger-schlafen", "2026-12-18", "19:00"),
  seance("une-usine-en-catalogne", "2026-12-18", "21:00"),
  seance("mit-einem-tiger-schlafen", "2026-12-19", "19:00"),
  seance("enjoy-your-stay", "2026-12-19", "21:00"),
  seance("mit-einem-tiger-schlafen", "2026-12-20", "17:00"),
  seance("enjoy-your-stay", "2026-12-20", "19:00"),
  seance("nicole-nicole", "2026-12-21", "19:00"),
  seance("mit-einem-tiger-schlafen", "2026-12-21", "21:00"),
  seance("mit-einem-tiger-schlafen", "2026-12-22", "19:00"),
  seance("mr-nobody-against-putin", "2026-12-22", "21:00"),
  seance("mit-einem-tiger-schlafen", "2026-12-23", "19:00"),
  seance("orwell-2-2-5", "2026-12-23", "21:00"),
  seance("enjoy-your-stay", "2026-12-24", "19:00"),
  seance("mit-einem-tiger-schlafen", "2026-12-24", "21:00"),
  seance("mit-einem-tiger-schlafen", "2026-12-25", "19:00"),
  seance("nicole-nicole", "2026-12-25", "21:00"),
  seance("orwell-2-2-5", "2026-12-26", "19:00"),
  seance("islande-un-jour-sans-femmes", "2026-12-26", "21:00"),
  seance("enjoy-your-stay", "2026-12-27", "17:00"),
  seance("mr-nobody-against-putin", "2026-12-27", "19:00"),
  seance("nicole-nicole", "2026-12-28", "19:00"),
  seance("islande-un-jour-sans-femmes", "2026-12-28", "21:00"),
  seance("mr-nobody-against-putin", "2026-12-29", "19:00"),
  seance("orwell-2-2-5", "2026-12-29", "21:00"),
  seance("nicole-nicole", "2026-12-30", "19:00"),
  seance("mr-nobody-against-putin", "2026-12-30", "21:00"),
  seance("islande-un-jour-sans-femmes", "2026-12-31", "19:00"),
  seance("mr-nobody-against-putin", "2026-12-31", "21:00"),
  seance("orwell-2-2-5", "2027-01-01", "19:00"),
  seance("enjoy-your-stay", "2027-01-01", "21:00"),
  seance("orwell-2-2-5", "2027-01-02", "19:00"),
  seance("nicole-nicole", "2027-01-02", "21:00"),
  seance("islande-un-jour-sans-femmes", "2027-01-03", "17:00"),
  seance("mr-nobody-against-putin", "2027-01-03", "19:00"),
  seance("une-usine-en-catalogne", "2027-01-04", "19:00"),
  seance("nicole-nicole", "2027-01-04", "21:00"),
  seance("une-usine-en-catalogne", "2027-01-05", "19:00"),
  seance("orwell-2-2-5", "2027-01-05", "21:00"),
  seance("entre-les-plantes", "2027-01-06", "19:00"),
  seance("nicole-nicole", "2027-01-06", "21:00"),
  seance("entre-les-plantes", "2027-01-07", "19:00"),
  seance("orwell-2-2-5", "2027-01-07", "21:00"),
  seance("entre-les-plantes", "2027-01-08", "19:00"),
  seance("une-usine-en-catalogne", "2027-01-08", "21:00"),
  seance("entre-les-plantes", "2027-01-09", "19:00"),
  seance("mr-nobody-against-putin", "2027-01-09", "21:00"),
  seance("entre-les-plantes", "2027-01-10", "17:00"),
  seance("enjoy-your-stay", "2027-01-10", "19:00"),
];

/** La semaine 49, telle que publiée (le « dimanche 6 novembre » du
    programme est le dimanche 6 décembre), puis la planification de départ.
    @type {Seance[]} */
export const SEANCES_DEMO = [
  seance("orwell-2-2-5", "2026-12-02", "19:00"),
  seance("nicole-nicole", "2026-12-02", "21:00"),
  seance("mr-nobody-against-putin", "2026-12-03", "19:00"),
  seance("orwell-2-2-5", "2026-12-03", "21:00"),
  seance("enjoy-your-stay", "2026-12-04", "19:00"),
  seance("islande-un-jour-sans-femmes", "2026-12-04", "21:00"),
  seance("islande-un-jour-sans-femmes", "2026-12-05", "19:00"),
  seance("nicole-nicole", "2026-12-05", "21:00"),
  seance("enjoy-your-stay", "2026-12-06", "17:00"),
  seance("mr-nobody-against-putin", "2026-12-06", "19:00"),
  seance("orwell-2-2-5", "2026-12-07", "19:00"),
  seance("islande-un-jour-sans-femmes", "2026-12-07", "21:00"),
  seance("nicole-nicole", "2026-12-08", "19:00"),
  seance("orwell-2-2-5", "2026-12-08", "21:00"),
  ...PLANIFICATION_DE_DEPART,
];
