# Minimum : cinéma, club et radio

Site de Minimum, à La Case à Chocs, Neuchâtel. Même famille que Zinéma
(`../Zinema/nouveau-site`) : mêmes exploitants, mais **un projet Sanity à part**
(`hvxsup1j`, Studio dans `studio/`) : rien n'est partagé avec celui de Zinéma.
Direction artistique : `DIRECTION-ARTISTIQUE.md`.

## Voir le site

```
npm run servir        # puis ouvrir http://localhost:8000
```

En ouvrant le fichier directement (`file://`), rien ne se charge : il faut passer par ce serveur.

## Après avoir ajouté ou retiré un module JavaScript

```
npm run precharger    # annonce en tête de chaque page les modules dont elle a besoin
```

Chaque page charge son propre code à la demande (`js/main.js`) ; ses modules
sont annoncés dans son HTML pour arriver tous ensemble. Chaque page ne charge
aussi que ses feuilles de style ; en changeant de page, `js/navigation.js`
ajoute celles qui manquent.

En ligne, chaque déploiement ajoute `?v=<commit>` aux adresses des feuilles
de style et des modules (`outils/versionner.mjs`, lancé par
`.github/workflows/deploy.yml` sur la copie envoyée, jamais sur le dépôt) :
un navigateur ne réutilise jamais une copie d'un déploiement précédent.

## L'image d'un lien partagé

Quand on envoie un lien du site (WhatsApp, Facebook, Messages…), l'aperçu
montre `assets/img/apercu-lien.jpg` : la salle, les carrés Cinéma et Musique
et un grand MINIMUM. Le dessin est dans
`outils/apercu/apercu.html` ; `node outils/apercu-lien.mjs` le redessine
(il faut Playwright). Après un changement, renommer le fichier dans les pages
(`og:image`) : WhatsApp et Facebook gardent longtemps l'image d'une adresse.

## Vérifier

```
npm run verifier      # TypeScript relit tout le code (aucune erreur attendue)
node ~/.claude/skills/anti-slop/scripts/scan.mjs .
node ~/.claude/skills/principes/scripts/verifier.mjs tout . --paires paires.txt --css css/jetons.css --convention romand
```

## Comment c'est construit

- HTML, CSS et JavaScript sans étape de construction. Le code est typé par
  TypeScript (`// @ts-check` et annotations JSDoc, `tsconfig.json` en mode strict).
- `js/main.js` lance la page affichée. `js/navigation.js` change de page sans
  recharger. Pas de barre de menu : on circule par les rectangles de l'accueil,
  la case du titre en haut des pages (toute la case ramène à l'accueil,
  le client, 14.12.2026) et les quatre rubriques du pied de
  page (`css/acces.css`). Le pied de page n'a plus que ces quatre cases et
  « Site par WeAreBrothers » (le client, 13.12.2026 : « toutes les autres
  infos sont des doublons »).
- `js/mur.js` : un mur d'affiches par moitié de l'accueil (Musique, Cinéma), fait de
  colonnes qui défilent chacune seule et sans fin (`js/colonne.js`) : 1 colonne
  par mur sur téléphone, 2 sur ordinateur, soit 4 colonnes indépendantes.
- `js/donnees.js` charge le programme une seule fois pour tout le site. Un
  film n'est sur le site (mur de l'accueil, page Cinéma, fiche) que dans
  deux cas (Eliott, 10.12.2026) :
  - il a au moins une séance à venir, non annulée, dans la Planification de
    Minimum : il est « À l'affiche » ;
  - il est coché « Prochainement » dans le Studio de MINIMUM (la case de
    Zinéma ne compte pas) : il est annoncé, même sans séance, avec sa date
    de sortie ou « Date à venir », jusqu'au jour de sa sortie, où il passe
    « À l'affiche » comme dans le Studio. Sans séance, rien ne s'y achète.

  Tout autre film (arrivé de Zinéma, coché « À l'affiche » sans séance,
  sorti sans être programmé) n'apparaît nulle part : rien ne s'achète qui
  ne passe pas à Minimum. C'est la règle du mur de Zinéma, en plus strict :
  chez Zinéma, la page Films montre aussi les films sans séance.
- Événements du Studio (`js/evenements.js`, page `evenement/?id=…`) : sur l'accueil et
  dans l'agenda, jusqu'à leur dernier jour, avec leurs heures de début et de fin.
- Fiches détaillées : `film/?id=…` et `soiree/?id=…` (une seule page chacune,
  remplie selon l'adresse), en cases jointes d'un trait, sur le modèle de la
  fiche Zinéma : le titre et la case Billets verte ; l'affiche et
  ses repères ; les séances (une case chacune) ; le texte. Deux colonnes sur
  téléphone ; sur ordinateur, quatre colonnes alignées sur la barre du haut,
  l'affiche, les repères et le texte sur une rangée, les séances dessous. Un clic sur
  Billets ou sur une séance ouvre la caisse, une fenêtre par-dessus la page
  (`<dialog>`) ; l'adresse `…#billets` l'ouvre dès l'arrivée. La grille est
  dans `css/detail-grille.css`, le contenu des cases dans `css/detail.css`,
  la caisse dans `css/achat.css` et `css/achat-paiement.css`.
  Le billet : `billet/`.
- Fiche film : toutes les infos de la fiche Zinéma (année, pays, durée, genre,
  version, âge, synopsis, bande-annonce, liens, séances), puis les images du
  film. Le catalogue commun (`js/catalogue.js`) apporte l'affiche,
  le titre original, les images du film et l'article de presse ; jamais l'invité·e
  d'une séance de Zinéma. « En présence de… » et les séances complètes ou annulées
  sont prêts, à remplir quand les séances de Minimum seront dans Sanity.
- Billetterie : la liste des séances et la caisse sont dans `js/billetterie/`
  (`panneau-html.js` pour le dessin, `panneau.js` pour la marche), le serveur dans
  `api/` (PHP). Mode d'emploi et liste avant ouverture : `BILLETTERIE.md`.
- Page Musique : soirées du club et lives YouTube sur une seule page
  (`js/pages/musique.js`, `css/musique.css`, `css/programme.css`) : soirées et lives à venir en
  flyers, puis les lives à revoir, qui s'ouvrent dans
  un lecteur en haut de la page. Le direct n'est dit nulle part sur le site
  (la case rouge YouTube de l'accueil, retirée le 11.12.2026, revient le
  13.12.2026 comme simple lien vers la chaîne). Chaque live a son nom d'artiste
  (`titre`), son portrait (`visuel`) et son adresse YouTube (`video`).
  `radio/` renvoie vers `musique/`.
- Machine à flyers : `js/flyer.js` compose le flyer d'un live (image, nom ou
  accroche, présentation, « @MINIMUM », jour, formule, heures, entrée) et
  celui d'une soirée, pour le mur de l'accueil et la page Musique. Revue
  avec le client du 13 au 15.12.2026 :
  la photo en haut, la bande de couleur dessous
  avec tout le texte, en noir : le nom de bout en bout (le client,
  14.12.2026 : « SOUTH GARDEN doit prendre toute la largeur » ; Eliott :
  « encore plus gros et en noir, faut qu'il remplisse de bout en bout »),
  coupé en haut par le bord de la photo comme un titre du Temps, puis le
  reste. Le flyer
  est toujours en 2:3, de la taille des affiches de film (le client,
  13.12.2026 au soir). Depuis le soir du 15.12.2026, tous les flyers ont
  la mise en page de celui de South Garden (le client, après trois essais
  sur des photos de Borat : « je pense que le plus simple est de juste
  garder strictement le layout du flyer de South Garden pour tous les
  flyers suivants ») : la photo de toute la largeur, recadrée en 4:3
  (`PHOTO`, `cadreDeLaPhoto` dans `js/flyer-forme.js`), d'après le
  recadrage et le point d'intérêt choisis dans Sanity (le crayon sur
  l'image ; le client : « c'est important que je puisse croper l'image
  manuellement au cas où la machine à flyer sort automatiquement un truc
  mal foutu »), sinon le haut de la photo, au milieu. Le site lit `crop` et
  `hotspot` (`lireImage`, `js/sanity.js`) et demande à la CDN la partie
  gardée (`rect=`). Plus de texte écrit sur la photo (« ça redonne des
  stickers »), jamais de bord de couleur à côté d'elle (Eliott,
  15.12.2026). Le texte s'arrête toujours à la même hauteur, au-dessus du
  même pied de couleur que sur le flyer de South Garden (`PIED`,
  `js/flyer-forme.js` ; le client, 15.12.2026 : « quelle que soit l'image
  merci de faire en sorte que le pied de page soit bloqué à 25mm ») :
  avec plus de lignes, il rapetisse ; avec moins, il grandit (le nom
  jusqu'à aller de bout en bout, au plus). Du 13 au 15.12.2026, la photo
  était entière (« il ne faut pas croper les photos ») et sa forme
  décidait du flyer ; le 15.12.2026 l'après-midi, le texte s'écrivait sur
  une photo en hauteur (`flyer--dessus`, retiré le soir même).
  La couleur (« Couleur du flyer », sur une soirée et un live) : « Au
  hasard », le choix de départ d'une fiche nouvelle (le client : « en
  changeant juste de manière aléatoire à chaque flyer le bandeau de
  couleur ») : le site tire une des cinq couleurs d'après l'identifiant de
  la fiche, toujours la même pour elle (`couleurAuHasard`,
  `js/flyer-couleurs.js`, la même dans `studio/sanity/minimum/flyer/couleurs.ts`).
  Ou au choix : vert acide, jaune fluo (« qu'on aie toute la gamme des
  stabiloboss », 15.12.2026), rose, orange ou bleu fluo. Une fiche
  d'avant, sans choix, reste vert acide (South Garden). Une soirée
  annulée (« État de la vente ») garde son flyer, avec « ANNULÉ » en blanc,
  de bout en bout, sur le bas de la photo, collé au-dessus du nom (le
  client, 15.12.2026 : `.flyer__annule`, `css/flyer.css`) dans l'onglet
  Flyer du Studio ; sur le site, une soirée annulée n'apparaît plus du
  tout (Eliott, 15.12.2026 : « c'est mieux qu'elle disparaisse »,
  `js/programme-sanity.js`). Les classes
  `flyer--jaune`, `flyer--rose`,
  `flyer--orange`, `flyer--bleu`. Tout en capitales, tout à la même taille, les lignes
  collées les unes aux autres (le client, 14.12.2026 au soir) : celle
  où le nom va de bout en bout (trop long, il passe sur deux lignes),
  sans passer le pied. `js/flyer-forme.js` calcule cette
  taille (avec la largeur exacte de chaque lettre d'Archivo) ;
  `js/flyer.js` l'écrit sur le flyer en
  attributs, un chiffre chacun (`data-taille-u`, `data-taille-d`,
  `data-taille-c`), que `css/flyer.css` applique.
  Les jours et les heures s'écrivent dans `js/flyer-heures.js`
  (`css/flyer.css`, demandes du client des 09, 10 et 11.12.2026).
- Le flyer en JPEG, pour les réseaux (le client, 14.12.2026) :
  `js/flyer-jpeg.js` pose le flyer hors de l'écran à 540 px, relève où la
  page a mis la photo et chaque lettre, et redessine tout sur une toile de
  1080 × 1620. Le bouton est sur la fiche d'une soirée (toute une case,
  sans le flyer en petit : Eliott et le client, 14.12.2026), sous l'essai de la machine à flyers et
  dans l'onglet « Flyer » du Studio. Sur téléphone, il ouvre le partage
  (Instagram, WhatsApp, enregistrer l'image) ; ailleurs, il télécharge
  `nom-minimum.jpg`. La photo est relue depuis la CDN de Sanity, qui
  répond avec l'en-tête CORS de l'origine qui la demande (vérifié le
  14.12.2026 pour cineminimum.ch, www et GitHub Pages) ; si une photo ne
  se laisse pas relire, le bouton disparaît de la fiche.
- La page « La machine à flyers » (`machine/`, `js/pages/machine.js`, hors
  du menu, pas indexée) montre la machine : le même texte sur quatre photos
  (en hauteur, carrée, en 4:3, en largeur), chacune recadrée en 4:3 et
  d'une couleur tirée au hasard, un essai avec une photo de son
  ordinateur (elle ne quitte pas le navigateur), et les cases de Sanity.
  Avec `?apercu` dans l'adresse, elle ne montre que le flyer qu'elle décrit :
  c'est l'onglet « Flyer » d'une fiche dans le Studio.
- Boutons de l'accueil : les quatre rubriques, Instagram (« cineminimum »)
  et Facebook (« Cinéma Minimum Neuchâtel », facebook.com/cineminimum.ch),
  en carrés de couleur, sans rien d'écrit dessus (le client, 14.12.2026 :
  « j'aimerais que les gens découvrent par eux-mêmes la fonction cachée de
  ces carrés » ; leur nom n'est lu qu'aux lecteurs d'écran). Instagram et Facebook sont de simples liens (`RESEAUX` dans `js/config.js`, et dans
  Sanity : Réglages, « Réseaux sociaux » et « Compte Instagram »). Un carré
  rouge YouTube, dans la colonne de gauche, mène à la chaîne @MinimumNeuch
  (le client, 13 et 14.12.2026 ; `CHAINE_YOUTUBE` dans `js/config.js`).
  La case Budgette (la location de la salle, le client, 13.12.2026), dans
  les deux murs, mène à « Location de la salle » sur la page Infos :
  `carteLocation` dans `js/carte-boutons.js`, l'image dans
  `assets/img/location/budgette-bande-*.webp` (360 et 720 px, le logo du
  client en bande, sans blanc autour : format `bande` du mur, 14.12.2026).
  L'affiche de Noël pour les étudiant·e·s (10.– la place, le client,
  14.12.2026), la jaune des trois couleurs envoyées : première affiche du
  mur Cinéma, sous l'onglet Cinéma, elle mène à la page Cinéma
  (`carteNoel` dans `js/carte-boutons.js`, l'image dans
  `assets/img/promo/noel-etudiants-*.webp`, 360 et 720 px, en 2:3). Pour
  la retirer après les fêtes : enlever `noel` dans `js/accueil.js`.
- Design : celui de Zinéma, déguisé (tableau de cases, `css/cases.css`,
  `css/acces.css`) ; voir `DIRECTION-ARTISTIQUE.md`.
- Toutes les valeurs de style sont dans `css/jetons.css`.

## État : le site lit Sanity (depuis le 12.12.2026)

`js/config.js`, `DEMONSTRATION = false` (demande d'Eliott, 12.12.2026) : le
site lit le programme publié dans le projet Sanity de Minimum
(`js/programme-sanity.js`), au jour réel, en une seule requête :

| Sur le site | Dans Sanity |
|---|---|
| Séances | la Planification (`screening`) : film, jour, heure ; « Complet » et « Annulée » |
| Films | ceux d'une séance de la Planification, et ceux cochés « Prochainement » ; affiche, photos, presse, invité·e |
| Tarifs du cinéma | Réglages, `tarifsCinema` |
| Soirées | `soiree` : ouverture, fin, line-up (fiches d'artiste, dont l'Instagram et « Où l'écouter » : une case par compte sur la fiche, « Instagram » écrit en grand), tarifs, affiche, texte du flyer, état de la vente |
| Jours de fermeture | `sansFilm` « Vacances » ou « Fermé pour travaux » posé dans la Planification : l'agenda écrit « Cinéma fermé » ce jour-là, sans heure ni lien ; la newsletter et le programme à imprimer écrivent « Fermé pour travaux » sous la barre du jour (coche « L'annoncer », cochée d'office) |
| Projections privées | `sansFilm` « Projection privée » posé dans la Planification : l'agenda l'écrit à son heure, en gris, sans lien ; la newsletter et le programme à imprimer lui donnent sa ligne dans le jour, « PROJECTION PRIVÉE » (même coche « L'annoncer ») |
| Lives | `emission` : heure, durée (la fin du flyer), vidéo, visuel, texte du flyer ; « En direct » pendant sa durée |

Les identifiants sont ceux de Sanity : la caisse (`api/`) retrouve par eux la
séance ou la soirée vendue. Le passé n'est lu que sur 60 jours (les lives
avec vidéo, tous). Un film reste sur le site selon la règle d'Eliott du
10.12.2026 (`filmsVisibles`, `js/donnees.js`).

Ce que Sanity contient au 12.12.2026, et donc ce que le site montre :

- **Cinéma** : aucune séance à venir. Seuls les films « Prochainement »
  (Mit einem Tiger schlafen, Entre les plantes) sont visibles. La
  planification de départ (9.12.2026 – 10.1.2027, `PLANIFICATION_DE_DEPART`
  dans `js/demo/films.js`) s'écrit dans Sanity avec
  `studio/outils/planification-aleatoire.ts`, lancé par Eliott avec son
  compte (voir `studio/LISEZ-MOI.md`) ; l'outil Sanity de la session de
  Claude refuse le champ « Salle ».
- **South Garden** (vernissage du club, 18.12.2026, 18 h – 21 h) : la soirée
  `soiree-2026-12-18-south-garden`, avec la photo du collectif. Son Prix
  « Entrée libre » (la 3e ligne du titre de la fiche et la dernière du
  flyer, le client, 14.12.2026) est encore vide dans Sanity : il se tape
  dans le Studio, l'outil de la session de Claude refuse ce champ. Pas
  d'Accroche : elle remplacerait SOUTH GARDEN, que le client veut sur
  toute la largeur du flyer (14.12.2026).
- **Un exemple par forme de photo** : la « Soirée club » du 19.12.2026
  (photo en hauteur), le live « DJ Exemple 3 » du 24.12.2026 (en largeur)
  et la « Soirée club » du 26.12.2026 (carrée), avec les 3 artistes « DJ
  Exemple » de leur line-up ; les deux soirées sont en vente (prévente
  15 CHF). Supprimés le matin du 12.12.2026, les exemples ont été remis
  l'après-midi pour que la page Musique ne montre pas que South Garden,
  puis réduits le soir à un de chaque forme (Eliott : « t'en as inventé
  trop, fais juste un de chaque type, mêle-les dans la hero »). Ils
  tournent avec South Garden entre les carrés de couleur de l'accueil.
  Les soirées d'exemple sont dépubliées le 13.12.2026, le live « DJ
  Exemple 3 » le 14.12.2026 (le client : « virer le flyer exemple, on doit
  communiquer aujourd'hui ») : ils restent en brouillon dans Sanity.
  Leurs images viennent du Bureau d'Eliott, pas de Minimum (droits
  d'auteur) : **à supprimer ou remplacer avant la mise en ligne**.

`DEMONSTRATION = true` remet le programme de démonstration de `js/demo/`
(la semaine du 2 au 8 décembre 2026, South Garden, les essais), comme au
2 décembre.

## Reste à faire

1. **Sanity de Minimum, indépendant de Zinéma** (décision d'Eliott,
   26.11.2026 : rien n'est partagé avec le projet de Zinéma, qui ne doit pas
   être modifié). Le Studio est dans `studio/` (voir `studio/LISEZ-MOI.md`).
   Fait le 26.11.2026 : projet `hvxsup1j` créé, les 27 films de Zinéma copiés
   une fois (marqués « Terminé »), le site et la caisse lisent ce projet. Le
   Studio est en ligne (https://cine-minimum.sanity.studio) : c'est celui de
   Zinéma (même Planification, même menu), avec la Musique et les posts
   Instagram en plus.
2. Fait le 12.12.2026 : le site lit Sanity (voir plus haut ce qui y manque).
3. Billetterie : construite et essayée. Le compte SumUp de Minimum est
   branché et essayé, les jauges sont à 50 places (12.12.2026). Le site est
   en ligne sur Infomaniak (https://cineminimum.ch, 13.12.2026) et la caisse
   y est `"ouverte"` (demande d'Eliott), avec son `config.php` posé dans
   `/sites/` sur le serveur (13.12.2026, vérifié). Reste un vrai achat
   remboursé pour essayer SumUp de bout en bout. Soirées d'exemple
   et séance d'essai dépubliées le 13.12.2026 (la séance d'essai, republiée
   ce jour-là, est supprimée le 14.12.2026). Reste aussi l'e-mail de
   confirmation. Tout est listé dans `BILLETTERIE.md`.
4. Chaîne YouTube de la radio : @MinimumNeuch, `CHAINE_YOUTUBE` dans
   `config.js` (donnée par le client le 14.12.2026 : « radio minimum
   n'existe pas » ; aussi dans Sanity, Réglages, avec le nom de la radio
   pour les posts Instagram). Reste l'adresse YouTube
   de chaque live, pour « À revoir ».
   Instagram et Facebook sont faits ; l'adresse Facebook
   (facebook.com/cineminimum.ch) est confirmée par Eliott (10.12.2026).
5. Le Studio en ligne a été redéployé le 10.12.2026 (à la demande
   d'Eliott) : il a les champs du flyer d'un live et l'onglet « Flyer ».
   Une soirée a depuis les mêmes champs (Accroche, Qui d'où, Prix), en
   ligne depuis le redéploiement suivant (10.12.2026, demandé par Eliott).
   Redéployé encore le 12.12.2026 (demandé par Eliott) : aides de la
   machine à flyers par forme de photo, posts Instagram à aplat vert. Et
   le 13.12.2026 (demandé par Eliott) : photo carrée ou en largeur, flyer
   carré.
   À taper sur la soirée South Garden : Prix « Entrée libre » (sans
   Accroche, voir plus haut). L'outil d'édition de Sanity utilisé ici lit
   encore l'ancienne copie du schéma et refuse ces champs : ils se tapent
   dans le Studio. Les aides du Studio sur le flyer (le nom de bout en
   bout, 14.12.2026) sont à jour dans `studio/`, pas encore en ligne.
6. Les vraies affiches des soirées : plus tard, quand le client les aura.
7. Paiement par carte : compte SumUp et clé faits (12.12.2026) ; reste
   l'hébergement, à faire par Eliott (voir `BILLETTERIE.md`).
8. Matière à fournir par le client : voir `DIRECTION-ARTISTIQUE.md`.
9. Avant la mise en ligne : ajouter l'adresse définitive aux origines autorisées
   (CORS) du projet Sanity, sinon le contenu ne se charge pas ; favicon à partir
   du logo vectoriel.
