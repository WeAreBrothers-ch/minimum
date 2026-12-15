# Studio Sanity de Minimum

**C'est le Studio de Zinéma**, sur un projet Sanity indépendant : même menu
« Contenu », même onglet « Planification », mêmes fiches, mêmes gestes. La
même personne gère les deux cinémas ; elle ne doit pas avoir à réapprendre.
S'y ajoute ce qui n'existe qu'à Minimum : la Musique et les posts Instagram.

- Studio en ligne : <https://cine-minimum.sanity.studio>
- Projet Sanity : `hvxsup1j` (« minimum »), jeu `production`. Le projet de
  Zinéma (`vle63mzm`) reste à part : ce Studio refuse d'y démarrer
  (`sanity/projet.ts`) et n'y écrit jamais ; il y LIT seulement les films,
  pour les faire arriver ici (voir « Les films partagés »).
- Mode d'emploi : celui de Zinéma (`SANITY.md` du dépôt Cin-Cin-), à ceci
  près — voir « Ce qui diffère de Zinéma ».

## D'où vient le code

`sanity/` est une copie du Studio de Zinéma (dépôt `Mouknardine/Cin-Cin-`,
commit `70bb203`, 18.11.2026), avec les mêmes versions (Sanity 3.99, React 18),
adaptée le moins possible. Ce qui est propre à Minimum est dans
`sanity/minimum/`.

| Dossier | Ce que c'est |
|---|---|
| `sanity/schemaTypes`, `sanity/deskStructure.ts`, `sanity/salles.ts`… | Le Studio de Zinéma, adapté |
| `sanity/plugins/planification` | L'onglet Planification de Zinéma, tel quel ou presque |
| `sanity/minimum/schema` | Soirées, lives de la radio, artistes |
| `sanity/minimum/insta` | Les visuels et les légendes Instagram |
| `sanity/minimum/posts` | L'onglet « Posts » |
| `sanity/minimum/actions` | Post en un clic ; contrôle et remboursement d'un billet |
| `sanity/minimum/banque` | Les films partagés avec Zinéma |

## Ce qui diffère de Zinéma

**En plus**

- **Musique**, dans le menu « Contenu », après l'Agenda : soirées à venir,
  soirées passées, lives de la radio, artistes et DJ.
- **Les films de Zinéma arrivent tout seuls.** Un film créé (et publié) à
  Zinéma apparaît dans « Films » et dans la Planification de Minimum, fiche
  et affiche copiées, sans rien cliquer. L'écran **Films partagés (Zinéma)**,
  juste sous « Films », montre où en est cette arrivée. Voir « Les films
  partagés » plus bas.
- **Posts**, en haut, à côté de « Planification » : tout ce qui peut se poster
  dans les quatre semaines qui viennent (soirées, DJ, lives, films qui ont une
  séance, événements), avec le visuel déjà composé. « Post » ou « Story » :
  l'image est enregistrée et la légende copiée.
- **Onglet « Instagram »** sur une fiche (film, soirée, live, artiste,
  événement), et **« Post Insta en 1 clic »** dans le menu ⋮ à côté de
  Publish : la même chose pour une fiche, avec la légende modifiable et le
  format carré.
- **Billets vendus** : deux boutons sur une commande, « Billet contrôlé » et
  « Marquer comme remboursée » (à Zinéma, une commande ne se touche pas).
- **Réglages du cinéma** : un groupe « Radio & Instagram » (chaîne YouTube,
  compte Instagram, hashtags, phrase des billets). Les « Réseaux sociaux »
  (Instagram, Facebook) sont les carrés de l'accueil : Instagram du violet à l'orange, Facebook bleu.
- **La machine à flyers** (demande du client, 09–10.12.2026) : sur un live
  ou une soirée, on met une photo et le texte (nom, accroche, présentation,
  entrée, et la formule d'un live), et le site fait le flyer tout seul.
  Aujourd'hui (le soir du 15.12.2026, le client : « garder strictement le
  layout du flyer de South Garden pour tous les flyers suivants ») :
  toujours en 2:3, la photo de toute la largeur, recadrée en 4:3, le texte
  sur la bande de couleur dessous, au-dessus du même pied que sur le flyer
  de South Garden (voir LISEZ-MOI.md à la racine). Ce qu'on garde de la
  photo se choisit avec le crayon sur l'image : « Recadrer » et le point
  d'intérêt (le cercle) ; sans rien choisir, le site en garde le haut, au
  milieu (`recadrageDe`, `minimum/flyer/adresse.ts`, la même règle que
  `cadreDeLaPhoto` sur le site). La couleur : la case « Couleur du flyer »
  (`minimum/flyer/couleurs.ts`, `champCouleurFlyer` dans
  `minimum/schema/commun.ts`), « Au hasard » au départ d'une fiche
  nouvelle (une des cinq couleurs, tirée d'après l'identifiant de la
  fiche, toujours la même pour elle), ou vert acide, jaune fluo, rose,
  orange ou bleu fluo ; sans choix (les fiches d'avant), vert acide.
  L'onglet « Flyer » et le visuel Instagram
  la reprennent. Du 13 au 15.12.2026, la photo restait entière et sa
  forme décidait du flyer (en hauteur, le texte écrit dessus ; carrée ou
  en largeur, sur la bande dessous). Avant :
  selon le format de la photo, lu tout seul : en hauteur, un flyer en 2:3,
  la forme d'une affiche de film, la photo le remplit et tout le texte
  s'écrit dessus, en bas ; carrée ou en largeur, un flyer carré, la photo
  entière en haut, et en bas la bande verte avec tout le texte en noir,
  qui complète le carré sous une photo en largeur et se pose sur le bas
  d'une photo carrée (13.12.2026, comme le client l'a écrit ; du 12 au
  13.12.2026, tous les flyers étaient en 2:3 ; le cadre dessiné du
  09.12.2026 est retiré depuis le 11.12.2026). Le Studio en ligne a été
  redéployé le 15.12.2026 dans l'après-midi (demandé par Eliott) ; « Au
  hasard », le jaune, les aides et le recadrage dans l'onglet « Flyer »
  sont en ligne depuis le redéploiement de 17 h 15 UTC le même jour ;
  le visuel Instagram en flyer, « ANNULÉ » dans l'onglet « Flyer » et
  l'aide d'« État de la vente » attendent le suivant. Les champs l'expliquent
  (« Photo du flyer » sur un live, « Affiche » sur une soirée), et
  l'**onglet « Flyer »** d'une fiche montre le flyer pendant qu'on la
  remplit, même avant de publier, et à côté, en clair, pourquoi il a
  cette tête : noir et blanc parce que « Garder les couleurs » n'est pas
  coché, le nom de l'artiste en grand parce que « Accroche » est vide…
  (10.12.2026). Le Studio ne le redessine pas : il passe la fiche, dans
  l'adresse, à la page « La machine à flyers » du site (`machine/`), qui le
  compose avec le code du site (`minimum/flyer/adresse.ts`, vérifié par
  `npm test`). Le visuel Instagram (`insta/rendu.ts`) est le flyer du site,
  à la forme du post (Eliott, 15.12.2026 au soir : « Mets la version insta
  comme le flyers ») : la photo en haut, recadrée d'après Sanity, la bande
  dessous avec le texte à la taille du flyer, le pied ; le post prend sur
  la photo (40 % de la hauteur au moins, sinon le texte rapetisse), la
  story en donne plus. L'état (« ANNULÉ », « COMPLET », « À REVOIR ») en
  blanc, de bout en bout, sur le bas de la photo, comme « ANNULÉ » sur le
  site. Du 10 au 15.12.2026 : l'aplat de couleur en haut, juste haut comme
  son texte, puis la photo, le texte continuant dessus. Le post d'une soirée prend son
  accroche, ses lignes et son prix comme le site (10.12.2026).

**Adapté**

- **Une salle au lieu de deux.** La grille de la Planification tient la
  « Salle » (19 h et 21 h, 17 h et 19 h le dimanche : quatorze cases par
  semaine). Du 20 décembre 2026 au printemps (20 mars 2027), le dimanche a
  une case de plus, 15 h (demande du cinéma, 14.12.2026) :
  `DIMANCHES_A_15_HEURES` dans `utils/creneaux-standards.ts` pour prolonger.
  Le « Club » joue le rôle du Hall-Bar : ses séances s'affichent
  sous la grille et aucun assistant n'en invente. Le menu « Passer ce film en
  Salle 2 » n'existe donc pas.
- **Les soirées dans la grille.** Les soirées du Club (fiches « Soirée »)
  s'affichent en bas de leur jour, sous « Club » ; un clic ouvre la fiche.
  Elles ne se programment pas depuis la grille (14.12.2026 : South Garden
  n'y apparaissait pas).
- **Fermé pour travaux.** Une case « Pas de film » de plus, à côté de
  « Vacances » : elle ferme la journée, et l'agenda du site annonce
  « Cinéma fermé — Fermé pour travaux » (14.12.2026). Le site garde la liste
  des genres qui ferment la journée (`LIBELLES_FERMETURE`,
  `js/programme-sanity.js`) ; `verifications/cases-sans-film.mjs` vérifie
  qu'elle s'accorde avec `sanity/casesSansFilm.ts`.
  La newsletter et le programme à imprimer l'annoncent aussi : le jour
  prend sa barre et une ligne « FERMÉ POUR TRAVAUX » (en grisé le lundi et
  le mardi de l'envoi). La fiche de la case a une coche « L'annoncer dans
  la newsletter et sur le programme à imprimer », cochée d'office ; une
  case sans la coche compte comme cochée
  (`plugins/planification/newsletter/fermetures.ts`, vérifié par
  `verifications/impression.mjs`).
- **Les soirées du club dans la newsletter et sur le programme à
  imprimer** (14.12.2026). Une soirée prend sa ligne dans le programme de
  son jour : l'heure d'ouverture, le nom (lien vers sa page), le style
  musical, « CLUB ». Coche « L'annoncer dans la newsletter et sur le
  programme à imprimer » sur la fiche, cochée d'office ; une soirée sans la
  coche compte comme cochée ; une soirée annulée n'y entre pas
  (`plugins/planification/newsletter/soirees.ts`).
- **Les projections privées dans la newsletter, sur le programme à
  imprimer et sur l'agenda du site** (15.12.2026). Une case « Projection
  privée » prend sa ligne dans le programme de son jour, à son heure :
  « PROJECTION PRIVÉE », sans lien, la salle (« CLUB » si c'est le Club).
  Même coche « L'annoncer… » que les fermetures, cochée d'office, et
  désormais visible pour la projection privée aussi
  (`plugins/planification/newsletter/privees.ts`, vérifié par
  `verifications/impression.mjs`). L'agenda du site l'écrit à son heure,
  en gris, sans lien (`js/pages/agenda.js`).
- **Tarifs** : une liste (Ordinaire, AVS, Réduit) au lieu de plein tarif et
  tarif réduit, et deux nombres (places de la salle, jauge du club). Ce sont
  les champs que lit la caisse du site (`api/_evenement.php`). La fiche des
  réglages a l'identifiant `reglagesMinimum`.
- **Commandes** : les champs qu'écrit la caisse de Minimum (une séance ou une
  soirée, des lignes de billets par tarif).

- **Newsletter** et **Piqûre de rappel** : les mêmes qu'à Zinéma, mises au
  nom de Minimum — son logo, ses couleurs (rouge du cinéma, jaune, grenat,
  vert de l'argent avec un texte noir), ses liens vers cineminimum.ch, ses
  tarifs, son pied. Une seule salle : le programme n'écrit plus « SALLE » au
  bout de chaque ligne, seulement « CLUB » quand c'en est une. Elles ne
  parlent que du cinéma et des événements, comme à Zinéma : les soirées et les
  lives n'y sont pas. En tête, trois logos alignés, « full Portugal » :
  vert, vert et rouge, rouge (le client, 14.12.2026 ; le matin, noir,
  bicolore et négatif ; `newsletter/cadre.ts`, images sur le CDN
  de Sanity, originaux dans `assets/img/logos/` du site).
- **Imprimer le programme** : « INIMUM » seul, en bandeau sur toute la
  largeur, sans le grand M (le client, 14.12.2026 : « comme s'il manquait
  une lettre : ça sera plus joli que de le dilater ») ;
  `minimum/inimum.png`, jamais déformé.

**Retiré**

- **Prix particulier** et **lien SumUp** d'un film ou d'une séance : la caisse
  de Minimum ne les lit pas ; les laisser aurait fait croire à un réglage qui
  ne règle rien.
- Le lien d'un événement, dans la newsletter, mène à l'agenda : le site de
  Minimum n'a pas de page par événement.

## Les films partagés

Les deux cinémas ont les mêmes exploitants et passent souvent les mêmes
films. Chacun garde son projet Sanity, mais la liste des films doit être la
même des deux côtés : un film créé dans un cinéma est disponible dans l'autre
sans rien retaper (demande d'Eliott, 26.11.2026).

**Comment ça marche.** Dès que le Studio de Minimum est ouvert, puis toutes
les cinq minutes, il lit les films publiés de Zinéma et crée ici ceux qui
manquent (`sanity/minimum/banque`). Un mot l'annonce : « « Titre » est arrivé
de Zinéma ».

- **Ce qui est copié** : ce qui décrit le film (titre, réalisation, durée,
  année, pays, version, âge, type, synopsis, bande-annonce, presse, affiche,
  photos). **Ce qui ne l'est pas** : ce qui tient à un cinéma (où en est le
  film là-bas, ses séances, sa date de sortie, son invité).
- **Le film arrive PAS à l'affiche** : un film créé à Zinéma ne doit pas se
  montrer au public de Minimum sans qu'on l'ait décidé. Il est dans « Films »
  (« Pas à l'affiche (fiche de Zinéma) ») et la Planification le propose ; sa
  fiche le dit en une phrase. Pour le montrer, on le programme, ou on
  l'annonce : le site de Minimum ne montre un film que s'il a au moins une
  séance à venir dans la Planification, ou si « Prochainement » est coché
  ici, à Minimum (Eliott, 10.12.2026). Annoncé, il est sur le site sans
  billets jusqu'à sa date de sortie. Sinon, quelles que soient ses autres
  cases, il n'est nulle part sur le site, et rien ne s'achète.
- **Le même film a le même identifiant des deux côtés** : il ne peut pas être
  créé deux fois. Un film saisi à la main dans les deux cinémas est reconnu
  par son titre.
- **Les corrections suivent** (demande d'Eliott, 27.11.2026). Une fiche
  corrigée à Zinéma (titre, synopsis, affiche…) est corrigée ici toute seule,
  et un mot l'annonce. Seule la DESCRIPTION du film est reprise ; ce qui tient
  à Minimum (à l'affiche ou non, séances, date de sortie, invité, adresse de
  la page) ne bouge pas. Un brouillon ouvert reçoit la même correction.
- **Une fiche modifiée ici n'est jamais écrasée toute seule.** Chaque fiche
  liée garde un repère (`banqueEmpreinte`) : où en étaient la fiche de Zinéma
  et celle d'ici la dernière fois. On sait ainsi laquelle a changé. Si c'est
  celle de Zinéma, on reprend ; si c'est celle d'ici, on n'y touche pas ; si
  ce sont les deux, l'écran « Films partagés » écrit « Fiche différente » et
  propose « Reprendre la fiche de Zinéma » (avec une question avant).
- **Rien n'est jamais supprimé** par le partage, et rien n'est écrit à Zinéma.
- **Un film supprimé ici ne revient pas tout seul** : le Studio tient un
  carnet des films déjà venus (fiche `banque.zinema`, dans aucun menu). Sur
  l'écran « Films partagés », il est marqué « Retiré de Minimum », avec un
  bouton « Remettre ».
- **Seul un film publié arrive** : un brouillon de Zinéma reste à Zinéma.
- **Les films recopiés le 26.11.2026**, avant le partage : 21 disent la même
  chose des deux côtés et ont reçu leur repère ; 6 avaient été réécrits ici
  d'après le programme du site (Dentro, Enjoy Your Stay, Ingeborg Bachmann,
  Mr. Nobody Against Putin, Mit einem Tiger schlafen, Ni vue, ni connue) :
  ils sont marqués « Fiche différente » et laissés tels quels.
- **Zinéma est lu sans jeton ni identifiants**, par son API publique, comme
  le fait son site : rien ne peut y être écrit d'ici. Le seul réglage fait
  chez Zinéma : l'adresse `https://cine-minimum.sanity.studio` est autorisée
  à le LIRE (CORS, sans identifiants), avec l'accord d'Eliott.
- Pour couper l'arrivée automatique : `ARRIVEE_AUTOMATIQUE = false` dans
  `sanity/minimum/banque/reglages.ts` (l'écran garde alors ses boutons).

**Dans l'autre sens, c'est prêt mais pas en place, et c'est voulu.** Un film
créé à Minimum n'arrive PAS à Zinéma. Décision d'Eliott (27.11.2026) : ne pas
l'installer pour l'instant, pour pouvoir continuer à tout essayer sur Minimum
sans que Zinéma en soit touché. À ne mettre en place que quand il le demande.

Le changement est préparé et vérifié dans `studio/pour-zinema/films-partages.patch`
(27.11.2026), à appliquer sur le dépôt `Mouknardine/Cin-Cin-` (commit
`70bb203`) : le même dossier, rangé dans `sanity/partage`, avec « ici » et
« l'autre » échangés. Sur une copie du dépôt de Zinéma, il se compile, le
Studio se construit, et toutes les vérifications de Zinéma passent, plus les
67 du partage. Rien n'a été envoyé à ce dépôt.

Ce que sa mise en place change à Zinéma, à dire avant de la faire :
- fusionner dans `main` republie le Studio de Zinéma tout seul (workflow
  `deploy-studio.yml`) ;
- le menu reçoit une ligne « Films partagés (Minimum) » sous « Films » ;
- au premier passage, chaque fiche de film de Zinéma reçoit un repère
  invisible (`banqueEmpreinte`), et un carnet `banque.minimum` est créé ;
- les films saisis seulement à Minimum y arrivent, pas à l'affiche
  (aujourd'hui : Garance, Nicole Nicole, Une usine en Catalogne) ;
- les 6 fiches réécrites à Minimum y sont marquées « Fiche différente ».
Il faut aussi autoriser `https://cincin-zinema.sanity.studio` à LIRE le projet
de Minimum (CORS, sans identifiants) : pas encore fait.

## Les exemples (26.11.2026)

Pour voir le rendu, le projet contient ce que le site montre aujourd'hui en
démonstration, avec ses images :

- **8 films** du programme du site (6 à l'affiche, 2 « Prochainement »), avec
  les affiches du site ; 5 étaient déjà dans le catalogue copié de Zinéma et
  ont reçu l'affiche du site.
- **28 séances** : les semaines du 25 novembre et du 2 décembre, 19 h et 21 h
  (17 h et 19 h le dimanche), comme le programme du site.
- **3 artistes** « DJ Exemple 1, 2, 3 », **7 soirées** « Soirée club » (du 27
  novembre au 18 décembre) et **4 lives**, avec les images d'exemple du site.
  Depuis le 12.12.2026, il n'en reste qu'un par forme de photo (Eliott :
  « t'en as inventé trop, fais juste un de chaque type ») : la soirée du
  19.12 (photo en hauteur), le live « DJ Exemple 3 » du 24.12 (en largeur)
  et la soirée du 26.12 (carrée), avec les 3 artistes de leur line-up.
  Ces images ne viennent pas de Minimum (voir `LISEZ-MOI.md` à la racine) :
  **à remplacer avant toute mise en ligne**.

Mise à jour du 4 décembre 2026, avec le vrai programme :

- La semaine du 2 au 8 décembre : les 14 séances sont celles du programme
  (Orwell: 2+2 = 5, Islande, un jour sans femmes, Enjoy Your Stay, Mr. Nobody
  Against Putin, Nicole Nicole). Garance, Dentro et Ingeborg Bachmann sont
  « Terminé » ; Entre les plantes est « Prochainement » (sortie le 6 janvier
  2027) ; Une usine en Catalogne a sa séance en présence de la réalisatrice
  le 10 décembre.
- **South Garden** (artiste, collectif de Neuchâtel) et sa **soirée du
  vendredi 18 décembre**, 18 h – 21 h, entrée libre : le vernissage du
  Minimum Club. Ce n'est pas un live (ils jouent sur place, sans stream :
  Eliott, 10.12.2026), l'ancien live du 18.12 est supprimé. L'affiche de la
  soirée et la photo de l'artiste sont le fichier d'origine de la photo du
  collectif (2000 × 1500, reçu le 10.12.2026). Les lignes du flyer
  (Accroche « #southgardenlovesyou », Qui d'où « DJ collective » et
  « Neuchâtel », Prix « Entrée libre ») sont des champs nouveaux de la
  soirée, dans le Studio en ligne depuis son redéploiement du 10.12.2026 :
  ils se remplissent à la main (l'outil d'édition de Sanity utilisé ici lit
  encore l'ancienne copie du schéma et les refuse).
- **Réglages du cinéma** et **Membership** : ce ne sont pas des exemples, mais
  les vraies infos de la page Infos du site (adresse, téléphones, e-mail,
  tarifs, remerciements, carte de membre, IBAN). Le nombre de places et la
  jauge du club : 50 chacun (chiffre du client, 12.12.2026).

Depuis le 12.12.2026, le site lit ces fiches. Le même jour, à la demande
d'Eliott, les 7 soirées, les 4 lives et les 3 artistes « DJ Exemple » ont été
supprimés le matin, puis remis l'après-midi (« remets les faux trucs de la
musique ») : mêmes identifiants, mêmes textes, mêmes images, repris de
l'historique de Sanity. Cinq soirées et un live sont ensuite avancés aux
semaines suivantes (19, 26 et 31.12.2026, 2 et 9.1.2027 ; le live au
30.12.2026), pour qu'on voie sur la page Musique un flyer de chaque forme de
photo. À supprimer (ou à remplacer par le vrai programme) avant la mise en
ligne.

## Lancer

```
cd studio
npm ci
npm run dev         # Studio local sur http://localhost:3333
npm run typecheck   # vérifie les schémas
npm test            # vérifie la Planification à une salle, la projection
                    # d'une avant-première, l'historique, l'impression
npm run deploy      # met en ligne https://cine-minimum.sanity.studio
```

`npm run deploy` demande un compte qui a les droits sur le projet
(`npx sanity login`), ou un jeton « Deploy Studio » dans `SANITY_AUTH_TOKEN`.

### La planification de départ

Les huit films du mur ont des séances tirées au hasard du 9 décembre 2026
au 10 janvier 2027 (`PLANIFICATION_DE_DEPART` dans `js/demo/films.js`),
pour rester sur le site en attendant le vrai programme. Pour les écrire
dans Sanity (salle de cinéma, places disponibles), connecté avec un compte
qui peut écrire dans le projet :

```
cd studio
npx sanity exec outils/planification-aleatoire.ts --with-user-token -- --essai     # montre, n'écrit rien
npx sanity exec outils/planification-aleatoire.ts --with-user-token                # écrit
npx sanity exec outils/planification-aleatoire.ts --with-user-token -- --retirer   # les retire toutes
```

Les relancer ne crée rien en double (identifiants « seance-aleatoire-… »),
et une case déjà prise dans la Planification n'est pas touchée. L'outil
d'édition de Sanity de la session de Claude ne peut pas les écrire : il
refuse le champ « Salle » (même ancienne copie du schéma que pour les
champs du flyer), et sans salle, une séance tombe hors de la grille.

## Ce qui a été essayé, et ce qui ne l'a pas été

Essayé dans le Studio, dans un navigateur, le 26.11.2026, sur les exemples :

- le menu « Contenu » et chacune de ses listes ;
- la Planification : la grille à une salle remplie de ses 14 séances, le
  changement de semaine, et l'ouverture de chaque assistant (Programmer un
  film, Remplir au hasard, Dupliquer la semaine, Vider la semaine) ;
- la Newsletter et la Piqûre de rappel : générées sur le programme d'exemple,
  relues (aucune mention de Zinéma, liens vers cineminimum.ch, tarifs des
  réglages) et affichées ;
- la feuille à imprimer : le logo de Minimum, pas de « Salle » répété ;
- les films partagés : les 27 films de Zinéma listés avec leurs affiches,
  tous reconnus comme déjà dans Minimum (« À jour ») ; avec un film de plus
  dans la réponse de Zinéma et des écritures simulées, le film arrive tout
  seul (fiche complète, pas à l'affiche, affiche copiée, carnet tenu) et le
  mot s'affiche ; avec des écritures refusées, rien ne casse et l'écran
  propose « Faire venir ». Zinéma n'est lu que sans identifiants. Les
  corrections (écritures simulées) : une fiche corrigée à Zinéma est reprise
  toute seule et annoncée ; « Reprendre la fiche de Zinéma » n'écrit que la
  description du film. Le carnet, lui, a été écrit pour de vrai par le
  Studio en ligne le 26.11.2026 (27 films notés) ;
- l'onglet Posts : 34 posts composés, « Post » et « Story » (image
  enregistrée, légende copiée).

Vérifié par `npm test` : 6814 vérifications de la Planification à une salle
(semaine remplie, aucun chevauchement, 21 h après la fin du film de 19 h,
dimanche à 17 h, 15 h les dimanches d'hiver, rien d'écrasé, rien au Club),
4 sur les jours de fermeture, 17 sur la séance d'une
avant-première, 67 sur les films partagés, et celles de Zinéma sur l'historique, la feuille à imprimer
et les actions du Studio.

**Pas essayé.** Le compte disponible pour ces essais ne pouvait que lire, et
cette version du Studio n'ouvre pas une fiche sans connexion en direct :

- ouvrir, remplir et publier une fiche, et l'onglet « Instagram » d'une fiche
  (son code est celui de l'onglet Posts, essayé) ;
- tout ce qui écrit depuis la Planification : glisser une séance, programmer
  un film, remplir au hasard, dupliquer, vider, annuler ;
- les deux boutons d'une commande ;
- une vraie arrivée de film écrite dans le projet (les écritures ont été
  simulées dans le navigateur) et la phrase affichée dans la fiche d'un film
  arrivé.

À essayer avec un vrai compte avant de s'y fier.

## À savoir

- Les films recopiés de Zinéma qui ne sont pas au programme du site restent
  marqués « Terminé » : cocher « À l'affiche » pour en programmer un. Leurs
  affiches ne font souvent que 250 px de large : leurs posts sortiront flous
  tant qu'elles ne sont pas remplacées.
- Les vérifications de la newsletter écrites pour Zinéma (elles comparent
  avec le site de Zinéma) ne sont pas reprises : la newsletter de Minimum a
  été relue à la main sur le programme d'exemple, pas vérifiée
  automatiquement.
- Avant d'ouvrir la caisse : remplir et publier « Réglages du cinéma »
  (tarifs, places, jauge).
- Le site (`js/config.js`) lit ce projet : séances, films, soirées, lives et
  tarifs saisis ici (depuis le 12.12.2026, `js/programme-sanity.js`).
