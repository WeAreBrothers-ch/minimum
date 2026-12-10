// @ts-check
/* Minimum : les réglages du site. Rien de secret ici : ces valeurs sont
   visibles par tous les visiteurs, comme sur n’importe quel site. */

/** Le projet Sanity de Minimum. Il est indépendant de celui de Zinéma :
    rien n’est partagé, le catalogue de films y a été copié une fois
    (26.11.2026). Le Studio est dans le dossier studio/. */
export const SANITY = Object.freeze({
  projet: "hvxsup1j",
  jeu: "production",
  version: "2024-06-01",
});

/** La radio, ce sont des lives YouTube. L’identifiant de la chaîne
    (« UC… », dans l’adresse youtube.com/channel/UC…) : la page Radio montre
    le live en cours de la chaîne. null tant que le client ne l’a pas
    fourni : la page le dit au lieu de montrer un lecteur vide.
    @type {string | null} */
export const CHAINE_YOUTUBE = null;

/** Les réseaux de Minimum, en cases permanentes sur le mur de l’accueil
    (demande du client, 09.12.2026) : Instagram (orange) et Facebook
    (bleu), de simples liens. L’adresse complète du compte, et son nom
    (rien ne s’écrit sur la case : le nom est lu aux lecteurs d’écran).
    Comptes envoyés par le client le 10.12.2026 : Instagram « cineminimum »,
    Facebook « Cinéma Minimum Neuchâtel » (son adresse, facebook.com/
    cineminimum.ch, est celle que donne le portail de RPN). Une adresse à
    null : la case est là, mais ne mène nulle part.
    La case YouTube, elle, est la fenêtre du live (CHAINE_YOUTUBE).
    @type {Readonly<Record<"instagram" | "facebook", { adresse: string | null, compte: string | null }>>} */
export const RESEAUX = Object.freeze({
  instagram: { adresse: "https://www.instagram.com/cineminimum/", compte: "@cineminimum" },
  facebook: { adresse: "https://www.facebook.com/cineminimum.ch/", compte: "Cinéma Minimum Neuchâtel" },
});

/** Tant que Minimum n’a pas ses séances dans Sanity, le site montre le
    programme réel de la semaine du 2 au 8 décembre 2026, repris de
    cineminimum.ch, le live de South Garden (vernissage du 18 décembre) et
    des soirées et des lives d’essai.
    Passer à false le jour où le Studio est branché. */
export const DEMONSTRATION = true;

/** Le jour que la démonstration fait comme si c’était aujourd’hui. */
export const JOUR_DE_DEMONSTRATION = "2026-12-02";

/** La caisse en ligne.
    « demonstration » : on choisit, on compte, on remplit, puis on passe
    directement au billet, sans paiement ni encaissement.
    « ouverte » : le serveur du site (dossier api/) crée le paiement chez
    SumUp. Il faut le compte SumUp de Minimum et les clés (LISEZ-MOI.md).
    « fermee » : pas de vente en ligne, seulement la buvette.
    @type {"demonstration" | "ouverte" | "fermee"} */
export const BILLETTERIE = "demonstration";

/** Au-delà, on demande d’écrire au lieu (même limite que le serveur). */
export const MAX_BILLETS = 10;

/** Où se trouve le lieu, tel qu’écrit sur les billets. */
export const ADRESSE_BILLET = "Minimum, La Case à Chocs, quai Philippe-Godet 20, Neuchâtel";
