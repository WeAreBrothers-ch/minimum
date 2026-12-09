// @ts-check
/* Minimum : les formes de données partagées par tout le site.
   Vérifiées par TypeScript (npm run verifier), sans étape de construction. */

/**
 * @typedef {Object} Image
 * @property {string} url    Adresse de l’image (Sanity, ou chemin du site), sans paramètres.
 * @property {string} alt    Description en une phrase.
 * @property {number} [largeur]  Dimensions réelles, pour réserver la place avant le chargement.
 * @property {number} [hauteur]
 */

/**
 * Un lien vers un texte ou une fiche hors du site.
 * @typedef {Object} Lien
 * @property {string} genre    « Critique », « Article », « Distribution »…
 * @property {string} source   « Le Polyester », « RTS »…
 * @property {string} url
 */

/**
 * @typedef {Object} Film
 * @property {string} id
 * @property {string} titre
 * @property {string} realisation
 * @property {string | null} avec        Distribution principale, si le programme la cite.
 * @property {string} pays
 * @property {number} annee
 * @property {number} duree       En minutes.
 * @property {string} version     « VOSTFR », « VF »…
 * @property {string} age         « 16/16 ans »…
 * @property {string} genre       « Documentaire », « Fiction »…
 * @property {string} resume
 * @property {string | null} mention      « Meilleur documentaire, Oscar 2026 »…
 * @property {string | null} bandeAnnonce Adresse YouTube ou Vimeo.
 * @property {Lien[]} liens
 * @property {string | null} sortie   Date de sortie AAAA-MM-JJ, si le film est annoncé.
 * @property {Image | null} affiche
 * @property {string | null} titreOriginal  Seulement s’il diffère du titre.
 * @property {string | null} presence       L’invité·e, écrit pour suivre « En présence de » :
 *                                          « la réalisatrice Jeanne Dupont ».
 * @property {string | null} presenceJour   AAAA-MM-JJ. null : présent·e à toutes les séances.
 * @property {Image[]} photos               Images tirées du film.
 */

/**
 * @typedef {Object} Seance
 * @property {string} id
 * @property {string} filmId
 * @property {string} date   AAAA-MM-JJ
 * @property {string} heure  HH:MM
 * @property {"complet" | "annule"} [etat]  Absent : il reste des places.
 */

/**
 * Un tarif en vente en ligne. Le prix affiché n’engage que l’affichage :
 * le serveur recalcule toujours le montant à partir de ses propres tarifs.
 * @typedef {Object} Tarif
 * @property {string} cle       Identifiant stable : « ordinaire », « avs »…
 * @property {string} libelle
 * @property {string | null} detail   À qui il s’adresse.
 * @property {number} prix      En francs.
 */

/**
 * Un passage dans la nuit : qui joue, à quelle heure.
 * @typedef {Object} Passage
 * @property {string} debut  HH:MM
 * @property {string} nom
 * @property {string} precision  « DJ set », « Live »…
 */

/**
 * @typedef {Object} Soiree
 * @property {string} id
 * @property {string} titre
 * @property {string} date   AAAA-MM-JJ
 * @property {string} heure  HH:MM, ouverture des portes.
 * @property {string | null} fin   HH:MM, fermeture.
 * @property {string | null} description
 * @property {Passage[]} lineUp
 * @property {string | null} age
 * @property {Tarif[]} tarifs
 * @property {Image | null} affiche
 */

/**
 * Un live de la radio, sur YouTube.
 * @typedef {Object} Emission
 * @property {string} id
 * @property {string} titre  Le nom de l’artiste (« DJ … »).
 * @property {string} date   AAAA-MM-JJ
 * @property {string} heure  HH:MM
 * @property {boolean} enDirect
 * @property {string | null} video   Adresse YouTube du live (youtube.com/live/…, watch?v=…) ; null si pas encore en ligne.
 * @property {Image | null} visuel  Le portrait de l’artiste : le site en fait le flyer du live.
 * @property {boolean} [couleur]     Le visuel garde ses couleurs (une image de l’artiste, pas un portrait).
 * @property {string} [accroche]     Ce que le flyer écrit en grand, si ce n’est pas le nom (« #southgardenlovesyou »).
 * @property {string[]} [presentation]  Les lignes sous le nom (« DJ collective », « Neuchâtel »).
 * @property {string} [formule]      Ce qu’on vient voir, si ce n’est pas un simple live YouTube (« Set+stream »).
 * @property {string} [fin]          HH:MM, la fin.
 * @property {string} [entree]       Le prix, s’il est dit : « Entrée libre ».
 */

/**
 * Une pub permanente (demande du client, 09.12.2026) : une affiche sans
 * date, qui reste sur le mur de l’accueil tant qu’on ne la retire pas. Une
 * pub passée par les événements gardait le jour de sa publication.
 * @typedef {Object} Pub
 * @property {string} id
 * @property {string} titre         Écrit en grand sur le flyer.
 * @property {string[]} lignes      Les lignes dessous.
 * @property {Image | null} image   Portrait, carrée ou paysage : le flyer s’y adapte (flyer.js).
 * @property {"musique" | "cinema"} mur  Le mur où elle est accrochée.
 * @property {string | null} lien   Où elle mène, relatif à la racine du site ou complet (https://…).
 */

/**
 * @typedef {Object} Programme
 * @property {Film[]} films
 * @property {Seance[]} seances
 * @property {Tarif[]} tarifsCinema
 * @property {Soiree[]} soirees
 * @property {Emission[]} emissions
 * @property {Pub[]} pubs
 * @property {string} aujourdhui   La date de référence (AAAA-MM-JJ).
 */

/**
 * La place d’une case dans une colonne du mur, en proportion (hauteur sur
 * largeur) : un carré, 4:5, 3:4, ou 2:3 (une affiche). colonne.js en tire
 * des hauteurs en pixels entiers.
 * @typedef {"carre" | "45" | "34" | "23"} FormatCase
 */

/**
 * Un réseau du lieu, dans le mur de l’accueil (demande du client,
 * 09.12.2026) : YouTube (la fenêtre du live), Instagram et Facebook.
 * @typedef {"youtube" | "instagram" | "facebook"} Reseau
 */

/**
 * Ce qu’on peut acheter : une séance de cinéma ou une soirée.
 * @typedef {Object} Evenement
 * @property {"seance" | "soiree"} genre
 * @property {string} id
 * @property {string} titre
 * @property {string} date
 * @property {string} heure
 */

/**
 * Une case du mur d’accueil : une affiche, un flyer, une rubrique du site
 * ou un réseau.
 * @typedef {Object} Carte
 * @property {"film" | "soiree" | "emission" | "pub" | "rubrique" | "reseau"} genre
 * @property {string} id
 * @property {string} titre
 * @property {string} lien        Adresse relative à la racine du site (ou complète, pour un réseau ou une pub).
 * @property {Image | null} image
 * @property {string} ligne       Une ligne d’information (date, réalisation…).
 * @property {string} etat        « À l’affiche », « En direct », « Soirée »…
 * @property {FormatCase} format  Sa place dans la colonne.
 * @property {"cinema" | "musique" | "radio" | "agenda" | "infos"} [teinte]  Une rubrique : sa couleur.
 * @property {Emission} [live]    Un live : de quoi composer son flyer (la case YouTube : le live en cours, ou le prochain).
 * @property {Soiree} [soiree]    Une soirée : de quoi composer son flyer.
 * @property {Pub} [pub]          Une pub permanente : de quoi composer son flyer.
 * @property {Reseau} [reseau]    Un réseau : lequel.
 * @property {string | null} [lecteur]  La case YouTube : l’adresse du lecteur du live en cours, s’il y en a un.
 */

export {};
