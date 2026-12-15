/* ============================================================
   La page Infos du site, telle qu'elle était écrite à la main
   avant de lire Sanity (le client, 15.12.2026 : « Pour modifier
   ces textes, je les trouve où dans Sanity ? »).

   Tant qu'une case des Réglages est vide, le site garde ce texte
   (infos/index.html). Dans le Studio, le bouton « Reprendre le
   texte du site » (ReprendreLeTexteDuSite.tsx) le recopie dans la
   case, pour qu'on parte de lui plutôt que de tout retaper.

   verifications/infos.mjs vérifie que ces textes sont bien ceux
   de infos/index.html.
   ============================================================ */

export const TEXTES_DU_SITE = {
  adresseDetail: "Cinéma Minimum, salle Anaïs Emery, à La Case à Chocs, ancienne Brasserie Müller.",
  billets:
    "En ligne, par carte, sur la fiche de chaque film. À la buvette, 15 minutes avant chaque séance, en espèces ou par TWINT.",
  projectionPrivee: {
    prix: "Dès CHF 25.–",
    detail: "Par personne, à la demande, de 6 à 40 personnes.",
  },
  locationSalle: {
    texte: "Soirées privées, événements, anniversaires, workshops ou projections.",
    contact: "Laurent Toplitsch, 076 567 12 91",
  },
  autresTarifs: [{ libelle: "AG culturel", prix: 0, detail: "" }],
  credits: [
    {
      titre: "Architecture",
      texte:
        "Laurent Toplitsch, maître d’ouvrage, Lausanne ; Patrick Aiassa, maître d’ouvrage, Neuchâtel ; Sibylle Koessler, architecte, Lausanne",
    },
    { titre: "Design", texte: "Etienne Gillabert, architecte, Paris-Lausanne" },
    { titre: "Graphisme", texte: "Karen Ichters, Lausanne" },
  ],
} as const;

export type CaseDuSite = keyof typeof TEXTES_DU_SITE;

/** Une clé d'élément de liste, comme le Studio les fabrique. */
function cle(): string {
  return Math.random().toString(36).slice(2, 12);
}

/**
 * La valeur à poser dans la case : les éléments de liste reçoivent la clé
 * et le type que le Studio attend.
 */
export function valeurDeDepart(champ: CaseDuSite): unknown {
  const texte = TEXTES_DU_SITE[champ];
  if (champ === "autresTarifs") {
    return TEXTES_DU_SITE.autresTarifs.map((t) => ({
      _key: cle(),
      _type: "tarifAffiche",
      libelle: t.libelle,
      prix: t.prix,
      ...(t.detail ? { detail: t.detail } : {}),
    }));
  }
  if (champ === "credits") {
    return TEXTES_DU_SITE.credits.map((c) => ({ _key: cle(), _type: "credit", ...c }));
  }
  return typeof texte === "object" ? { ...texte } : texte;
}
