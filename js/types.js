// @ts-check
/* Minimum : les formes de données partagées par tout le site.
   Vérifiées par TypeScript (npm run verifier), sans étape de construction. */

/**
 * @typedef {Object} Image
 * @property {string} url    Adresse de l’image (Sanity, ou chemin du site), sans paramètres.
 * @property {string} alt    Description en une phrase.
 * @property {number} [largeur]  Dimensions réelles (celles du recadrage, s’il y en a un), pour réserver la place avant le chargement.
 * @property {number} [hauteur]
 * @property {Cadre} [cadre]    Le recadrage choisi dans Sanity, en pixels de l’image d’origine.
 * @property {{ x: number, y: number }} [point]  Le point d’intérêt choisi dans Sanity, en pixels de l’image d’origine.
 */

/**
 * Un rectangle d’une image, en pixels de l’image d’origine.
 * @typedef {{ x: number, y: number, largeur: number, hauteur: number }} Cadre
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
 * @property {boolean} aLAffiche  La case « À l’affiche » cochée dans le Studio de MINIMUM (celle de Zinéma ne
 *   compte pas : un film arrivé de Zinéma arrive « pas à l’affiche »). Un film coché se montre, même sans
 *   séance à venir (voir estALAffiche, js/donnees.js).
 * @property {boolean} prochainement  La case « Prochainement » cochée dans le Studio de MINIMUM (pas celle de
 *   Zinéma) et pas « Terminé ». Un film annoncé se montre sans séance (voir estAnnonce, js/donnees.js).
 * @property {string | null} sortie   Date de sortie AAAA-MM-JJ (« releaseDate »), lue seulement si
 *   « Prochainement » est coché ; null sinon, ou si la date n’est pas encore connue.
 * @property {Image | null} affiche
 * @property {string | null} titreOriginal  Seulement s’il diffère du titre.
 * @property {string | null} presence       L’invité·e, écrit pour suivre « En présence de » :
 *                                          « la réalisatrice Jeanne Dupont ».
 * @property {string | null} presenceJour   AAAA-MM-JJ. null : présent·e à toutes les séances.
 * @property {Image[]} photos               Images tirées du film.
 * @property {Projection | null} [projection]  Une avant-première, une première ou une projection
 *   extraordinaire cochée dans la fiche, avec son jour et son heure.
 */

/**
 * @typedef {Object} Projection
 * @property {string} nom     « Première », « Avant-première », « Projection extraordinaire ».
 * @property {string | null} date   AAAA-MM-JJ
 * @property {string | null} heure  HH:MM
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
 * @property {Lien[]} [reseaux]      Les comptes du line-up (Instagram, où l’écouter), pour la case Réseaux sociaux.
 * @property {string} [accroche]     Ce que le flyer écrit en grand, si ce n’est pas le nom (« #southgardenlovesyou »).
 * @property {string[]} [presentation]  Les lignes sous le nom (« DJ collective », « Neuchâtel »).
 * @property {string} [entree]       Le prix, s’il est dit : « Entrée libre ».
 * @property {ChoixCouleurFlyer} [couleurDuFlyer]  Le fond du flyer : une couleur, ou « hasard » ; absent : le vert acide.
 * @property {"complet" | "annule"} [etat]  Absent : la vente reste ouverte.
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
 * @property {ChoixCouleurFlyer} [couleurDuFlyer]  Le fond du flyer : une couleur, ou « hasard » ; absent : le vert acide.
 */

/**
 * La couleur d’un flyer (js/flyer-couleurs.js) : le vert acide, ou un
 * jaune, un rose, un orange ou un bleu fluo.
 * @typedef {"vert" | "jaune" | "rose" | "orange" | "bleu"} CouleurFlyer
 */

/**
 * La couleur d’un flyer choisie dans Sanity : une couleur, ou « hasard »
 * (tirée de l’identifiant de la fiche, toujours la même pour elle).
 * @typedef {CouleurFlyer | "hasard"} ChoixCouleurFlyer
 */

/**
 * @typedef {Object} Programme
 * @property {Film[]} films
 * @property {Seance[]} seances
 * @property {Tarif[]} tarifsCinema
 * @property {Soiree[]} soirees
 * @property {Emission[]} emissions
 * @property {Fermeture[]} fermetures  Les jours où le cinéma est fermé.
 * @property {ProjectionPrivee[]} privees  Les projections privées : la salle est prise.
 * @property {EvenementDuLieu[]} evenements  Les événements saisis dans le Studio, par date.
 * @property {string} aujourdhui   La date de référence (AAAA-MM-JJ).
 */

/**
 * Un événement du lieu (festival, fête, rencontre), saisi dans
 * « Événements » du Studio. Rien ne s’y vend sur le site.
 * @typedef {Object} EvenementDuLieu
 * @property {string} id
 * @property {string} titre
 * @property {string | null} genre       « Festival », « Première »… écrit par le cinéma.
 * @property {string} dateDebut          AAAA-MM-JJ.
 * @property {string | null} dateFin     Vide : reste en ligne jusqu’à ce qu’on le supprime.
 * @property {string | null} heureDebut  HH:MM.
 * @property {string | null} heureFin    HH:MM ; plus petite que le début : le lendemain matin.
 * @property {DateDEvenement[]} dates    Un événement en plusieurs soirs.
 * @property {string | null} resume
 * @property {string[]} texte            Les paragraphes du texte complet.
 * @property {string[]} films            Les identifiants des films reliés.
 * @property {Lien | null} lien
 * @property {Image | null} visuel       Sur sa page.
 * @property {Image | null} affiche      Sur l’accueil : le visuel vertical, sinon le visuel.
 */

/**
 * @typedef {Object} DateDEvenement
 * @property {string} date           AAAA-MM-JJ.
 * @property {string | null} heure   HH:MM.
 * @property {string | null} lieu
 */

/**
 * Un jour où le cinéma est fermé : une case « Vacances » ou « Fermé pour
 * travaux » posée dans la grille de la Planification.
 * @typedef {Object} Fermeture
 * @property {string} date      AAAA-MM-JJ.
 * @property {string} libelle   « Fermé pour travaux », « Vacances ».
 */

/**
 * Une projection privée : une case « Projection privée » posée dans la
 * grille de la Planification. Elle tient sa salle, à son heure, comme un
 * film, mais rien ne s’y voit ni ne s’y achète (le client, 15.12.2026).
 * @typedef {Object} ProjectionPrivee
 * @property {string} date      AAAA-MM-JJ.
 * @property {string} heure     HH:MM.
 * @property {string} libelle   « Projection privée ».
 * @property {string} salle     « Salle » ou « Club ».
 */

/**
 * La place d’une case dans une colonne du mur : un carré (un onglet,
 * Instagram, Facebook), 2:3 (une affiche, un flyer) ou une bande en
 * largeur (la case Budgette, son logo sans blanc autour, 14.12.2026).
 * colonne.js en tire des hauteurs en pixels entiers.
 * « 34 » : l’affiche d’un événement, souvent un flyer Instagram en 3:4.
 * @typedef {"carre" | "23" | "34" | "bande"} FormatCase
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
 * Une case du mur d’accueil : une affiche, un flyer, une rubrique du site,
 * un réseau ou la case Budgette (la location de la salle).
 * @typedef {Object} Carte
 * @property {"film" | "soiree" | "emission" | "evenement" | "rubrique" | "reseau" | "location" | "promo"} genre
 * @property {string} id
 * @property {string} titre
 * @property {string} lien        Adresse relative à la racine du site (ou complète, pour un réseau).
 * @property {Image | null} image
 * @property {string} ligne       Une ligne d’information (date, réalisation…).
 * @property {string} etat        « À l’affiche », « En direct », « Soirée »…
 * @property {FormatCase} format  Sa place dans la colonne.
 * @property {Emission} [live]    Un live : de quoi composer son flyer.
 * @property {Soiree} [soiree]    Une soirée : de quoi composer son flyer.
 */

export {};
