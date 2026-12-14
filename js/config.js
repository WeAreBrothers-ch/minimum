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
    (« UC… », dans l’adresse youtube.com/channel/UC…) : le carré rouge
    YouTube de l’accueil et la page Musique mènent à la chaîne. C’est
    youtube.com/@MinimumNeuch, la chaîne de Minimum (le client, 14.12.2026 :
    « merci de faire pointer le carré youtube sur notre chaîne MinimumNeuch
    (radio minimum n’existe pas) »). Du 13 au 14.12.2026, c’était
    @radiominimum, qui n’est pas à eux. null : pas de lien vers la chaîne.
    @type {string | null} */
export const CHAINE_YOUTUBE = "UCYGf5B2nbpJZCTUeqGapZ6Q";

/** Les réseaux de Minimum, en cases permanentes sur le mur de l’accueil
    (demande du client, 09.12.2026) : Instagram et Facebook, de simples
    liens. L’adresse complète du compte, et son nom (lu aux lecteurs
    d’écran ; sur la case, seulement « Instagram » ou « Facebook »).
    Comptes envoyés par le client le 10.12.2026 : Instagram « cineminimum »,
    Facebook « Cinéma Minimum Neuchâtel » (son adresse, facebook.com/
    cineminimum.ch, est celle que donne le portail de RPN). Une adresse à
    null : la case est là, mais ne mène nulle part.
    @type {Readonly<Record<"instagram" | "facebook", { adresse: string | null, compte: string | null }>>} */
export const RESEAUX = Object.freeze({
  instagram: { adresse: "https://www.instagram.com/cineminimum/", compte: "@cineminimum" },
  facebook: { adresse: "https://www.facebook.com/cineminimum.ch/", compte: "Cinéma Minimum Neuchâtel" },
});

/** false (depuis le 12.12.2026, demande d’Eliott) : le site lit le
    programme publié dans Sanity (js/programme-sanity.js), au jour réel.
    true : il montre le programme de démonstration de js/demo/ (la semaine
    du 2 au 8 décembre 2026, reprise de cineminimum.ch, et des soirées et
    des lives d’essai), comme au 2 décembre. */
export const DEMONSTRATION = false;

/** La salle sur Google Maps (le client, 13.12.2026 : « un lien Google Maps
    comme sur le site de Zinéma » ; le plan d’OpenStreetMap ne nommait même
    pas le cinéma). `carte` : la carte posée dans la page Infos ; `lien` : la
    fiche « Cinéma Minimum », ouverte dans Google Maps (l’app, sur
    téléphone). La page Infos les écrit telles quelles (infos/index.html) :
    les changer aussi là. */
export const GOOGLE_MAPS = Object.freeze({
  carte: "https://www.google.com/maps?q=Cin%C3%A9ma%20Minimum%2C%20Quai%20Philippe-Godet%2020%2C%202000%20Neuch%C3%A2tel&hl=fr&z=16&output=embed",
  lien: "https://www.google.com/maps/search/?api=1&query=Cin%C3%A9ma%20Minimum%2C%20Quai%20Philippe-Godet%2020%2C%202000%20Neuch%C3%A2tel",
});

/** Le premier flyer du mur Musique de l’accueil, entre les carrés de
    couleur (le client, 12.12.2026 : « mets uniquement à gauche le flyer
    du 18, quitte à le répéter, entrecoupé de carrés unis ») : la soirée de
    ce jour-là (South Garden). Les autres flyers à venir suivent, à tour de
    rôle (Eliott, le même soir). Ce jour passé, ou à null, c’est la
    prochaine soirée du club ; sans soirée, le prochain live. */
export const FLYER_DE_L_ACCUEIL = "2026-12-18";

/** Le jour que la démonstration fait comme si c’était aujourd’hui. */
export const JOUR_DE_DEMONSTRATION = "2026-12-02";

/** La caisse en ligne.
    « demonstration » : on choisit, on compte, on remplit, puis on passe
    directement au billet, sans paiement ni encaissement.
    « ouverte » : le serveur du site (dossier api/) crée le paiement chez
    SumUp. Il faut le compte SumUp de Minimum et les clés (LISEZ-MOI.md).
    « fermee » : pas de vente en ligne, seulement la buvette.
    @type {"demonstration" | "ouverte" | "fermee"} */
export const BILLETTERIE = "ouverte";

/** Au-delà, on demande d’écrire au lieu (même limite que le serveur). */
export const MAX_BILLETS = 10;

/** Où se trouve le lieu, tel qu’écrit sur les billets. */
export const ADRESSE_BILLET = "Minimum, La Case à Chocs, quai Philippe-Godet 20, Neuchâtel";
