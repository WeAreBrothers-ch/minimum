// @ts-check
/* Minimum : les pubs permanentes de la démonstration (demande du client,
   09.12.2026 : « un onglet pub permanente » ; une pub passée par les
   événements gardait le jour de sa publication). Une pub n’a ni date ni
   heure : elle reste sur le mur tant qu’on ne la retire pas.

   Celle-ci reprend la pub des étudiant.e.s que le client a montrée, avec le
   vrai tarif réduit de Minimum (10.–, cineminimum.ch, page Infos) et la
   photo de la salle. Dans Sanity, les pubs ont leur propre rubrique du
   Studio : « Pubs permanentes ». */

/** @typedef {import("../types.js").Pub} Pub */

/** @type {Pub[]} */
export const PUBS_DEMO = [
  {
    id: "pub-etudiant-e-s",
    titre: "Étudiant.e.s",
    lignes: ["10.– la place", "sur présentation de leur carte"],
    image: {
      url: "assets/img/salle.jpg",
      alt: "La salle Anaïs Emery : des rangées de fauteuils rouges entre des murs rouges, le projecteur allumé au fond",
      largeur: 603,
      hauteur: 401,
    },
    mur: "cinema",
    lien: "infos/",
  },
];
