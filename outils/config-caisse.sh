#!/bin/bash
# Minimum : prépare le config.php de la caisse et l'envoie sur Infomaniak.
#
#   bash outils/config-caisse.sh
#
# On colle la clé SumUp et le jeton Sanity quand le script les demande :
# rien ne s'affiche à l'écran, rien n'est envoyé ailleurs que chez SumUp et
# Sanity (pour vérifier qu'ils marchent) puis sur l'hébergement.
# Le fichier va dans « sites/ », à côté du dossier « cineminimum.ch »,
# jamais dedans (voir BILLETTERIE.md).

set -euo pipefail
umask 077

RACINE="$(cd "$(dirname "$0")/.." && pwd)"
FICHIER="$RACINE/config.php"
CODE_MARCHAND="MH4TJYGC"
PROJET="hvxsup1j"
DATASET="production"
SITE="https://cineminimum.ch"
SERVEUR="azsa.ftp.infomaniak.com"

rouge() { printf '\033[31m%s\033[0m\n' "$1"; }
vert() { printf '\033[32m%s\033[0m\n' "$1"; }

demander() { # $1 = question, $2 = début attendu ; la réponse va dans $REPONSE
  local valeur
  while true; do
    read -r -s -p "$1 : " valeur; echo
    valeur="$(printf '%s' "$valeur" | tr -d '[:space:]')"
    if [[ "$valeur" =~ ^[A-Za-z0-9_.-]+$ && "$valeur" == "$2"* ]]; then
      REPONSE="$valeur"; return
    fi
    rouge "Ça ne ressemble pas à ce qu'il faut (ça doit commencer par « $2 »). Recommence."
  done
}

echo "== 1/4  Clé SumUp"
echo "   me.sumup.com → Paramètres → Développeurs → Clés API → la clé SECRÈTE « sup_sk_… »"
demander "Colle la clé SumUp" "sup_sk_"
CLE="$REPONSE"
reponse="$(printf 'Authorization: Bearer %s\n' "$CLE" | curl -s --max-time 20 -H @- https://api.sumup.com/v0.1/me || true)"
if ! printf '%s' "$reponse" | grep -q "\"$CODE_MARCHAND\""; then
  rouge "SumUp refuse cette clé, ou elle n'est pas celle du compte de Minimum ($CODE_MARCHAND). Rien n'a été écrit."
  exit 1
fi
vert "   OK : clé acceptée par SumUp, compte $CODE_MARCHAND."

echo "== 2/4  Jeton Sanity"
echo "   sanity.io/manage → projet minimum ($PROJET) → API → Tokens → Add API token,"
echo "   nom « caisse cineminimum.ch », droits « Editor »"
demander "Colle le jeton Sanity" "sk"
JETON="$REPONSE"
# Essai d'écriture « à blanc » (dryRun) : Sanity vérifie le droit d'écrire sans rien enregistrer.
code="$(printf 'Authorization: Bearer %s\n' "$JETON" | curl -s -o /dev/null -w '%{http_code}' --max-time 20 -H @- \
  -H 'Content-Type: application/json' -X POST \
  -d '{"mutations":[{"createIfNotExists":{"_id":"prive.essai-du-jeton-de-la-caisse","_type":"commande"}}]}' \
  "https://$PROJET.api.sanity.io/v2024-06-01/data/mutate/$DATASET?dryRun=true" || true)"
if [ "$code" != "200" ]; then
  rouge "Sanity refuse ce jeton pour écrire (code $code). Il faut les droits « Editor » sur le projet $PROJET. Rien n'a été écrit."
  exit 1
fi
vert "   OK : jeton accepté par Sanity, avec le droit d'écrire."

echo "== 3/4  config.php"
cat > "$FICHIER" <<FIN
<?php
/* Minimum : clés secrètes de la caisse de cineminimum.ch, écrites par
   outils/config-caisse.sh le $(date +%d.%m.%Y). À déposer dans « sites/ », à côté du
   dossier « cineminimum.ch », jamais dedans. Jamais sur GitHub. */
return [
    'sumup' => [
        'cle_api' => '$CLE',
        'code_marchand' => '$CODE_MARCHAND',
    ],
    'sanity' => [
        'projet' => '$PROJET',
        'dataset' => '$DATASET',
        'jeton_ecriture' => '$JETON',
    ],
    'site' => [
        'url' => '$SITE',
    ],
];
FIN
unset CLE JETON REPONSE
vert "   OK : $FICHIER (ignoré par git, jamais déployé)."

echo "== 4/4  Envoi sur Infomaniak"
read -r -p "L'envoyer maintenant par SFTP ? Il faut un utilisateur SSH qui voit tout l'hébergement [o/N] : " rep
if [[ "$rep" =~ ^[oOyY] ]]; then
  read -r -p "Utilisateur SSH (Manager → FTP / SSH) [azsa_deploiement-wab2] : " login
  login="${login:-azsa_deploiement-wab2}"
  echo "   Le mot de passe de $login va t'être demandé par sftp (il ne s'affiche pas)."
  # « ls cineminimum.ch » arrête tout si on n'est pas dans le bon dossier.
  if sftp -q -oBatchMode=no -b - "$login@$SERVEUR" <<FIN
cd sites
ls cineminimum.ch
put "$FICHIER" config.php
ls -l config.php
FIN
  then
    vert "   OK : config.php est sur l'hébergement, dans sites/."
    rm -f "$FICHIER"
    vert "   Copie de ton ordinateur supprimée."
  else
    rouge "L'envoi n'a pas marché. config.php reste sur ton ordinateur : dépose-le à la main (WebFTP, dossier sites/, à côté de cineminimum.ch)."
    exit 1
  fi
else
  echo "   Dépose $FICHIER à la main : Manager → hébergement zinema.ch → Se connecter au WebFTP"
  echo "   → dossier « sites » → à côté du dossier « cineminimum.ch ». Puis supprime-le de ton ordinateur."
fi

echo
vert "Terminé. Dis-le à Claude : il vérifie que la caisse lit bien la configuration de Minimum."
