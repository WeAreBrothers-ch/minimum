import { MoonIcon } from "@sanity/icons";
import { defineArrayMember, defineField, defineType } from "sanity";

import { jourEnLettres } from "../dates";
import { ETATS_VENTE, FIELDSET_ADRESSE, champAdresse, champCouleurFlyer, heureValide } from "./commun";

export const soiree = defineType({
  name: "soiree",
  title: "Soirée",
  type: "document",
  icon: MoonIcon,
  groups: [
    { name: "soiree", title: "La soirée", default: true },
    { name: "lineup", title: "Line-up" },
    { name: "billets", title: "Billets" },
  ],
  fieldsets: [
    FIELDSET_ADRESSE,
    { name: "horaire", title: "Quand ?", options: { columns: 3 } },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Nom de la soirée",
      type: "string",
      group: "soiree",
      validation: (rule) => rule.required().error("Donnez un nom à la soirée."),
    }),
    defineField({
      name: "accroche",
      title: "Accroche (facultatif)",
      type: "string",
      group: "soiree",
      placeholder: "#southgardenlovesyou",
      description: "Écrite sur le flyer à la place du nom (le nom n'y est alors plus), presque de bout en bout : un mot ou deux, pas une phrase, ex. « #southgardenlovesyou ». Laissez vide pour écrire le nom. Plus elle est longue, plus elle est petite (et tout le texte avec elle : il est à la même taille).",
      validation: (rule) => rule.max(40).warning("Très long : tout le texte du flyer rapetisse pour que ce mot tienne dans la largeur."),
    }),
    defineField({
      name: "presentation",
      title: "Qui, d'où (facultatif)",
      type: "array",
      group: "soiree",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      description:
        "Les lignes du flyer sous le nom, une par case, dans l'ordre : ex. « DJ collective », « Neuchâtel ». La ligne « @Minimum » s'ajoute toute seule.",
      validation: (rule) => rule.max(3).warning("Trois lignes au plus : au-delà, le texte mange l'image."),
    }),
    defineField({
      name: "affiche",
      title: "Affiche de la soirée",
      type: "imageMinimum",
      group: "soiree",
      description:
        "Le flyer de la soirée, sur le mur Musique de l'accueil et sur la page Musique ; l'affiche elle-même sur la fiche de la soirée et les posts Instagram. Une photo et le texte, et le site fait le flyer tout seul, toujours avec la mise en page de celui de South Garden : en 2:3, de la taille des affiches de film ; la photo en haut, de toute la largeur, en 4:3 ; dessous, la bande de couleur avec tout le texte en noir (le nom presque de bout en bout, le haut de ses lettres collé au bord de la photo, puis le reste, collé dessous, à la même taille), au-dessus du même pied. Une photo d'une autre forme est recadrée : en hauteur ou carrée, on en garde le haut ; en largeur, le milieu. Pour choisir ce qu'on en garde : le crayon de l'image, puis le recadrage, ou le point d'intérêt (le cercle), autour duquel la photo est centrée. Tout en capitales ; un nom trop long passe sur deux lignes. La couleur du flyer est tirée au hasard, ou choisie (« Couleur du flyer »). L'onglet « Flyer » le montre pendant que vous remplissez. Le flyer écrit le nom (ou l'accroche), qui et d'où, « @Minimum », le jour, les heures et le prix. Sans affiche, le flyer n'a que le texte.",
    }),
    champCouleurFlyer("soiree"),
    defineField({
      name: "date",
      title: "Date",
      type: "date",
      group: "soiree",
      fieldset: "horaire",
      options: { dateFormat: "dddd D MMMM YYYY" },
      description: "Le soir où les portes ouvrent, même si la soirée finit après minuit.",
      validation: (rule) => rule.required().error("Indiquez la date."),
    }),
    defineField({
      name: "ouverture",
      title: "Ouverture des portes",
      type: "string",
      group: "soiree",
      fieldset: "horaire",
      placeholder: "23:00",
      initialValue: "23:00",
      validation: (rule) => heureValide(rule.required()),
    }),
    defineField({
      name: "fin",
      title: "Fermeture",
      type: "string",
      group: "soiree",
      fieldset: "horaire",
      placeholder: "04:00",
      validation: heureValide,
    }),
    defineField({
      name: "entree",
      title: "Prix (facultatif)",
      type: "string",
      group: "soiree",
      placeholder: "Entrée libre",
      description:
        "La dernière ligne du flyer, ex. « Entrée libre ». Sans billets en vente en ligne, il s'écrit aussi dans la case Billets de la fiche.",
    }),
    defineField({
      name: "annoncerNewsletter",
      title: "L'annoncer dans la newsletter et sur le programme à imprimer",
      type: "boolean",
      group: "soiree",
      initialValue: true,
      description:
        "Cochée, la soirée prend sa ligne dans le programme de son jour, comme une séance : l'heure d'ouverture, le nom, le style musical et « Club ». Décochée, elle reste sur le site seulement.",
    }),
    defineField({
      name: "genreMusical",
      title: "Style musical",
      type: "string",
      group: "soiree",
      description: "Écrit tel qu'il s'affichera. Ex. Techno, House · Disco, Bass music.",
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 5,
      group: "soiree",
      description: "Facultatif. Quelques phrases sur la soirée : elles s'affichent sur la fiche et servent de base à la légende Instagram.",
      validation: (rule) => rule.max(900).warning("Très long pour une soirée : pensez au téléphone."),
    }),
    defineField({
      name: "age",
      title: "Âge d'entrée",
      type: "string",
      group: "soiree",
      initialValue: "Dès 18 ans",
    }),
    defineField({
      name: "status",
      title: "État de la vente",
      type: "string",
      group: "soiree",
      options: { list: ETATS_VENTE, layout: "radio" },
      initialValue: "disponible",
      description:
        "« Complet » et « Annulée » s'affichent sur le site (en grand sur la photo du flyer, et dans la case Billets) et ferment la vente en ligne. Annulée : le flyer reste sur le site jusqu'au jour de la soirée, avec « ANNULÉ » en grand sur la photo ; pour le retirer tout de suite, dépubliez la soirée (menu « … » en bas).",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "lineUp",
      title: "Line-up",
      type: "array",
      group: "lineup",
      description:
        "Un passage par artiste, dans l'ordre de la nuit. Chaque artiste a sa fiche (photo, compte Instagram) : l'onglet « Instagram » en haut de cette page prépare un post par artiste, et un pour la soirée entière.",
      of: [defineArrayMember({ type: "passage" })],
    }),
    defineField({
      name: "tarifs",
      title: "Tarifs en vente",
      type: "array",
      group: "billets",
      description:
        "Les billets vendus en ligne pour cette soirée. Sans aucun tarif, la caisse en ligne reste fermée pour cette soirée.",
      of: [defineArrayMember({ type: "tarif" })],
      validation: (rule) =>
        rule.custom((tarifs) => {
          const cles = (Array.isArray(tarifs) ? tarifs : []).map((t) => (t as { cle?: string }).cle);
          return new Set(cles).size === cles.length ? true : "Deux tarifs portent le même code : chacun doit avoir le sien.";
        }),
    }),
    defineField({
      name: "capacite",
      title: "Nombre de billets en vente",
      type: "number",
      group: "billets",
      description:
        "La jauge de cette soirée. Laissez vide pour reprendre celle du club (« Réglages → Tarifs et jauges »). La caisse ne vend jamais plus que ce nombre.",
      validation: (rule) => rule.integer().positive(),
    }),
    defineField({
      name: "lienBillets",
      title: "Billetterie extérieure (facultatif)",
      type: "url",
      group: "billets",
      description: "Seulement si les billets se vendent ailleurs (Petzi, Ticketcorner…). Le bouton « Billets » y mène alors.",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    champAdresse("title"),
  ],
  orderings: [
    { name: "prochaines", title: "Les plus proches d'abord", by: [{ field: "date", direction: "asc" }] },
    { name: "recentes", title: "Les plus récentes d'abord", by: [{ field: "date", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title", date: "date", heure: "ouverture", etat: "status", media: "affiche" },
    prepare: ({ title, date, heure, etat, media }) => ({
      title,
      subtitle: [jourEnLettres(date), heure, etat === "complet" ? "COMPLET" : etat === "annule" ? "ANNULÉE" : null]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});
