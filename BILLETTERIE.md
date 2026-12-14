# Billetterie en ligne de Minimum

La caisse vend les billets des séances de cinéma et des soirées. Elle reprend
celle de Zinéma (SumUp, page de paiement hébergée), avec les mêmes garde-fous.
Ce document dit comment l'ouvrir, et ce qui doit exister avant.

## Le parcours d’un achat

| Étape | Ce qui se passe | Où |
|---|---|---|
| 1 | Le visiteur choisit la date, les billets par tarif, et donne son e-mail | Fiche du film ou de la soirée |
| 2 | Le serveur relit l'événement, les tarifs et la jauge, et **calcule le prix** | `api/creer-paiement.php` |
| 3 | La commande est enregistrée « en attente » ; elle retient ses places 30 minutes | Sanity |
| 4 | Le serveur demande une page de paiement à SumUp et y envoie le visiteur | SumUp |
| 5 | Le visiteur paie par carte, chez SumUp : aucune donnée bancaire ne passe par le site | SumUp |
| 6 | SumUp le renvoie sur `/billet/?ref=MIN-XXXXXX` | Site |
| 7 | Le serveur **redemande à SumUp** si c'est payé, et vérifie le montant encaissé | `api/statut-paiement.php` |
| 8 | Le billet s'affiche, avec sa référence à montrer à l'entrée | Site |

Le navigateur n'a jamais la clé SumUp et ne décide jamais du prix. Ouvrir une
adresse de billet à la main ne fabrique pas de billet.

## Les trois états de la caisse

Dans `js/config.js`, la ligne `BILLETTERIE` :

- `"demonstration"` : le panneau d'achat fonctionne, et « Payer »
  mène directement au billet (référence MIN-000000), sans paiement. Rien n'est
  envoyé au serveur.
- `"ouverte"` (depuis le 13.12.2026, demande d'Eliott : « je veux que la caisse
  fonctionne ») : la vraie vente. Tant que `config.php` n'est pas sur le
  serveur, celui-ci refuse de vendre (« La billetterie n'est pas encore
  configurée. ») : aucun billet, vrai ou faux, ne sort.
- `"fermee"` : plus de panneau d'achat, seulement les infos de vente à la buvette.

## Avant d'ouvrir : la liste

### 1. Un compte SumUp au nom de Minimum : fait (12.12.2026)

Pas celui de Zinéma : l'argent doit arriver sur le compte de Minimum.

- Compte : **ASSOCIATION CINEMA MINIMUM**, code marchand **`MH4TJYGC`**
  (Suisse, CHF).
- Clé API secrète (`sup_sk_…`) créée par Eliott le 12.12.2026 dans
  me.sumup.com → Paramètres → Développeurs → Clés API. Il la garde ; elle
  n'est ni dans le dépôt ni dans ce document. Ne pas prendre la « clé
  publique » (`sup_pk_…`) affichée sur la même page.
- Essayée le 12.12.2026 avec la requête même de `api/_sumup.php` : SumUp
  accepte de créer la page de paiement (1 CHF), la relit « en attente »,
  puis l'annule. Rien n'a été encaissé.
- Moyens de paiement en ligne ouverts sur ce compte : carte, Apple Pay,
  Google Pay. Pas TWINT (à demander à SumUp si Minimum le veut en ligne).
- En tête de la page de paiement, SumUp écrit le nom du profil :
  aujourd'hui « ASSOCIATION CINEMA MINIMUM », là où Zinéma affiche
  « Zinema ». Il se change dans me.sumup.com → Paramètres → Fiche
  d'établissement (l'API ne le permet pas). Le logo, facultatif (Zinéma n'en
  a pas), se met dans Paramètres → Valorisation de la marque.
- La ligne sous ce nom est la description envoyée par `api/creer-paiement.php`,
  au même format qu'à Zinéma : « 1 billet — TITRE, samedi 12 décembre à 19:00 ».

### 2. Sanity (projet de Minimum, `hvxsup1j`)

Minimum a son propre projet Sanity, indépendant de celui de Zinéma (décision
d'Eliott, 26.11.2026) : la caisse n'y lit et n'y écrit que du contenu de
Minimum. Ces types existent dans le Studio (`studio/`) :

| Type | Ce que la caisse y lit ou y écrit |
|---|---|
| `screening` (séance) | `film`, `date`, `time`, `status` |
| `soiree` | `title`, `date`, `ouverture` (HH:MM), `fin`, `status` (« disponible » pour vendre), `tarifs` (liste : `cle`, `libelle`, `detail`, `prix`), `capacite`, line-up, affiche, description, âge |
| `reglagesMinimum` (document unique, identifiant `reglagesMinimum`) | `tarifsCinema` (même forme que les tarifs des soirées), `placesCinema`, `placesClub` (jauge par défaut des soirées) |
| `commande` | les champs écrits par la caisse : `genre`, `evenement` (référence), `evenementTitre`, `evenementDate`, `evenementHeure`, `billets` (lignes), `nombreBillets`, `montant`, `email`, `statut`, `creeLe`, `payeeLe`, `sumupCheckoutId`, `reference` |

Les clés des tarifs de cinéma doivent rester `ordinaire`, `avs` et `soutien` :
la page et le serveur s'en servent pour reconnaître le tarif.

Sans tarif ou sans jauge, le serveur refuse de vendre : mieux vaut une caisse
fermée qu'une salle vendue deux fois.

État dans Sanity au 12.12.2026 :

- Tarifs du cinéma remplis (Ordinaire 16, AVS/AI 14, Réduit 10).
- Places de la salle de cinéma : 50 ; jauge du club : 50 (chiffre du client,
  transmis par Eliott, 12.12.2026 ; Studio → Réglages du cinéma → Tarifs &
  salles). La caisse ne compte que les billets vendus en ligne : pour garder
  des places à la buvette, baisser ces chiffres.
- **Dépubliées le 13.12.2026** (Eliott : « fais tout toi-même ») : les deux
  « Soirée club » d'exemple (19 et 26.12.2026, « DJ Exemple », prévente
  15 CHF) et la séance d'essai Nicole Nicole du 15.12.2026
  (`seance-essai-2026-12-15-nicole-nicole`). Caisse ouverte, on aurait pu
  payer un billet pour un événement qui n'existe pas. Elles restent en
  brouillon dans le Studio : « Publier » les remet. La séance d'essai a
  pourtant été republiée le même jour (14 h 45), avec une commande d'essai
  jamais payée (2 billets, 32 CHF, « en attente » ; SumUp : PENDING, sans
  transaction). Le 14.12.2026, le client ne pouvait pas la supprimer dans
  le planning (« La suppression a échoué ») : la commande la référençait.
  Sa référence est devenue faible (`_weak`, la commande garde titre, date
  et heure) et la séance est supprimée pour de bon. Une séance qui a des
  commandes ne se supprime pas depuis le planning tant qu'elles la
  référencent. South Garden est sans
  tarif : entrée libre, rien à vendre. Le live « DJ Exemple 3 » (24.12.2026,
  rien à vendre) est encore publié, avec son image d'exemple.
- L'argent des ventes : SumUp le verse tout seul sur le compte bancaire
  du compte SumUp (un compte PostFinance, vérifié chez SumUp le
  12.12.2026), au rythme de versement choisi dans me.sumup.com ; rien à
  retirer à la main. Les versements se suivent dans me.sumup.com.

Un jeton Sanity réservé à la caisse (projet `minimum`, droits « Editor ») : on
pourra le retirer sans rien couper d'autre.

### 3. L'hébergement

PHP 8.1 ou plus, avec cURL (tous les hébergements web Infomaniak).

En ligne depuis le 13.12.2026 : hébergement « zinema.ch » de l'organisation
Zinéma, site **cineminimum.ch** à part (avec www.cineminimum.ch), dont le
dossier public est `/sites/cineminimum.ch` lui-même (pas de sous-dossier
`web/`). La configuration secrète va donc **un cran au-dessus**, dans `/sites/` :

```
/home/clients/xxxx/
├── web/                     ← le site zinema.ch (ne pas y toucher)
└── sites/
    ├── config.php           ← copie remplie de serveur/config.exemple.php
    └── cineminimum.ch/      ← le site public : index.html, api/, billet/, film/…
```

**Posé le 13.12.2026** par Eliott (WebFTP) : `sites/config.php`, avec une
nouvelle clé SumUp et un jeton Sanity « caisse cineminimum.ch » (Editor).
Vérifié en ligne : la caisse le lit et retrouve les événements de Minimum.

`api/_socle.php` remonte depuis `api/` de deux niveaux au plus et trouve
`sites/config.php` ; il refuse un `config.php` posé dans le dossier public,
et tout `config.php` dont le projet Sanity n'est pas `hvxsup1j`. La racine de
l'hébergement contient le `config.php` de la billetterie de **Zinéma**
(constaté le 13.12.2026 : avant ce garde-fou, la caisse de Minimum le lisait
au troisième niveau). Ne jamais y poser celui de Minimum, ni l'en retirer.

Le site est envoyé à chaque push sur `main` par `.github/workflows/deploy.yml`
(utilisateur FTP `azsa_deploy_cineminimum`, limité à `/sites/cineminimum.ch` :
il ne voit pas `config.php`). Le workflow n'envoie pas `serveur/`, `studio/`,
`outils/`, `node_modules/`, les fichiers `.md`, `package.json`, `tsconfig.json`.

### 4. Ouvrir

Passer `BILLETTERIE` à `"ouverte"`, faire un vrai achat d'un billet, vérifier
qu'il arrive sur le compte SumUp et que la commande passe « payée » dans Sanity,
puis le rembourser depuis SumUp.

## Ce que le serveur vérifie

- L'événement existe, appartient à Minimum, est en vente, n'est pas passé ;
  une séance déjà commencée ne se vend plus (une soirée, si).
- Les tarifs et les prix viennent de Sanity ; un prix envoyé par la page est ignoré.
- Entre 1 et 10 billets par commande (au-delà : cineminimum@gmail.com).
- La jauge : billets payés + commandes en attente de moins de 30 minutes. Si deux
  personnes prennent la dernière place à la même seconde, la seconde commande est
  annulée avant tout paiement.
- Le montant encaissé par SumUp doit être celui demandé ; sinon pas de billet, et
  la commande passe « à vérifier » dans Sanity.
- Au plus 20 commandes en 10 minutes par adresse, contre les paniers fantômes
  qui bloqueraient une salle.
- Les commandes sont rangées sous un identifiant `prive.…` : le projet Sanity est
  public (le site le lit sans clé), et seul ce préfixe rend un document illisible
  sans clé. L'e-mail de l'acheteur n'est jamais renvoyé à la page.
- Aucun message technique ne sort vers le visiteur : les détails vont dans le
  journal du serveur.

Tout cela a été essayé sur l'ordinateur contre un faux SumUp et un faux Sanity
(35 vérifications, dont un achat complet dans un navigateur).

## Reste à faire avant d'ouvrir

1. **E-mail de confirmation avec le billet** (à reprendre de Zinéma). Aujourd'hui,
   l'acheteur garde la page du billet ; s'il la perd, Minimum retrouve sa
   commande dans Sanity par son e-mail.
2. **Contrôle à l'entrée** : une liste des billets payés par séance et par soirée
   dans le Studio, pour cocher les références.
3. **Remboursements** : depuis SumUp, puis passer la commande en « remboursée ».
4. **Tarifs réduits** : confirmer avec Minimum qui y a droit et le justificatif
   demandé à l'entrée.
5. **Données personnelles** : mentionner la billetterie dans la politique de
   confidentialité, et décider combien de temps on garde les commandes.
6. Vérifier dans le Studio que les commandes `prive.…` apparaissent bien dans la
   liste des commandes.
