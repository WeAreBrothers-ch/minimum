<?php
/* TEMPORAIRE (13.12.2026) : dit pourquoi la caisse ne trouve pas config.php,
   sans jamais afficher une valeur (seulement des oui / non et des chemins).
   S'efface du serveur après un seul appel réussi. À retirer du dépôt. */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
if (($_GET['cle'] ?? '') !== '2b8597487aa8af1c6f4a19e4688a0a02') {
    http_response_code(404);
    exit;
}

$racine = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
$sortie = [
    'dossier_api' => __DIR__,
    'document_root' => $_SERVER['DOCUMENT_ROOT'] ?? null,
    'document_root_reel' => $racine,
    'open_basedir' => ini_get('open_basedir'),
    'pistes' => [],
];
for ($niveau = 1; $niveau <= 3; $niveau++) {
    $piste = dirname(__DIR__, $niveau) . '/config.php';
    $reel = is_readable($piste) ? realpath($piste) : false;
    $info = ['niveau' => $niveau, 'chemin' => $piste, 'lisible' => $reel !== false, 'existe' => file_exists($piste)];
    if ($reel !== false) {
        $info['dans_le_dossier_public'] = $racine !== false && str_starts_with($reel, $racine . DIRECTORY_SEPARATOR);
        /* Le niveau 3 est la racine de l'hébergement (config.php de Zinéma) : jamais chargé ici. */
        if ($niveau <= 2) {
            try {
                $c = (static fn (string $f) => require $f)($reel);
                $info['renvoie_un_tableau'] = is_array($c);
                if (is_array($c)) {
                    $info['projet_est_minimum'] = ($c['sanity']['projet'] ?? null) === 'hvxsup1j';
                    foreach (['sumup.cle_api', 'sumup.code_marchand', 'sanity.projet', 'sanity.dataset', 'sanity.jeton_ecriture', 'site.url'] as $chemin) {
                        [$a, $b] = explode('.', $chemin);
                        $info['rempli'][$chemin] = !empty($c[$a][$b]);
                    }
                    $info['cle_sumup_commence_par_sup_sk'] = str_starts_with((string) ($c['sumup']['cle_api'] ?? ''), 'sup_sk_');
                }
            } catch (Throwable $e) {
                /* Seulement le type et la ligne : le message pourrait citer un bout de clé. */
                $info['erreur'] = get_class($e) . ', ligne ' . $e->getLine();
            }
        }
    }
    $sortie['pistes'][] = $info;
}
echo json_encode($sortie, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
@unlink(__FILE__);
