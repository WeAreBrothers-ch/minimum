import { PlayIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";

import { jourEnLettres } from "../dates";
import { champCouleurFlyer, heureValide } from "./commun";

/** Reconnaît une adresse YouTube : youtube.com/live/…, watch?v=…, youtu.be/… */
const YOUTUBE = /^https:\/\/(www\.|m\.)?(youtube\.com\/(live\/|watch\?|embed\/)|youtu\.be\/)/;

/* La radio de Minimum, ce sont des lives YouTube, sur la page Musique.
   Le site compose le flyer de chaque live tout seul (js/flyer.js, « la
   machine à flyers » du client, 09.12.2026) : il suffit du nom, du jour,
   de l'heure et d'une photo. Sans cadre (11.12.2026) ; revu avec le
   client le 13.12.2026 : la photo entière, jamais rognée, en haut ; la
   bande de couleur dessous avec le texte ; toujours en 2:3, comme les
   affiches des films ; vert acide ; tout le texte à la même taille. Le
   14.12.2026 : le nom de bout en bout, en noir, coupé en haut par la
   photo, et le texte plus grand ; le soir, tout le texte collé, à la
   taille du nom. Le 15.12.2026 au soir : la mise en page du flyer de South
   Garden pour tous (la photo recadrée en 4:3, d'après le recadrage et le
   point d'intérêt de l'image), la couleur au hasard ou choisie. Les
   lignes du flyer
   (accroche, qui et d'où, formule, prix) suivent le texte du client pour
   South Garden, le 04.12.2026 :

     #SOUTHGARDENLOVESYOU        accroche (sinon le nom)
     DJ COLLECTIVE               présentation, une ligne par case
     NEUCHÂTEL
     @MINIMUM                    ajouté par le site
     VENDREDI 18 DÉCEMBRE 2026   jour
     SET+STREAM                  formule
     18H00–21H00                 heure de début et durée
     ENTRÉE LIBRE                prix */
export const emission = defineType({
  name: "emission",
  title: "Live de la radio",
  type: "document",
  icon: PlayIcon,
  fieldsets: [{ name: "horaire", title: "Quand ?", options: { columns: 3 } }],
  fields: [
    defineField({
      name: "title",
      title: "Nom de l'artiste",
      type: "string",
      description: "Tel qu'il s'écrit sur le flyer, en capitales, de bout en bout. Ex. « DJ … ».",
      validation: (rule) => rule.required().error("Indiquez le nom de l'artiste : c'est le titre du flyer."),
    }),
    defineField({
      name: "accroche",
      title: "Accroche (facultatif)",
      type: "string",
      placeholder: "#southgardenlovesyou",
      description: "Écrite sur le flyer à la place du nom (le nom n'y est alors plus), presque de bout en bout : un mot ou deux, pas une phrase, ex. « #southgardenlovesyou ». Laissez vide pour écrire le nom. Plus elle est longue, plus elle est petite (et tout le texte avec elle : il est à la même taille).",
      validation: (rule) => rule.max(40).warning("Très long : tout le texte du flyer rapetisse pour que ce mot tienne dans la largeur."),
    }),
    defineField({
      name: "presentation",
      title: "Qui, d'où",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      description:
        "Les lignes sous le nom, une par case, dans l'ordre : ex. « DJ collective », « Neuchâtel ». La ligne « @Minimum » s'ajoute toute seule.",
      validation: (rule) => rule.max(3).warning("Trois lignes au plus : au-delà, le texte mange l'image."),
    }),
    defineField({
      name: "visuel",
      title: "Photo du flyer",
      type: "imageMinimum",
      description:
        "Une photo et le texte, et le site fait le flyer tout seul, toujours avec la mise en page de celui de South Garden : en 2:3, de la taille des affiches de film ; la photo en haut, de toute la largeur, en 4:3 ; dessous, la bande de couleur avec tout le texte en noir (le nom presque de bout en bout, le haut de ses lettres collé au bord de la photo, puis le reste, collé dessous, à la même taille), au-dessus du même pied. Une photo d'une autre forme est recadrée : en hauteur ou carrée, on en garde le haut ; en largeur, le milieu. Pour choisir ce qu'on en garde : le crayon de l'image, puis le recadrage, ou le point d'intérêt (le cercle), autour duquel la photo est centrée. Tout en capitales ; un nom trop long passe sur deux lignes. La couleur du flyer est tirée au hasard, ou choisie (« Couleur du flyer »). L'onglet « Flyer » le montre pendant que vous remplissez. Un portrait passe en noir et blanc (voir la case suivante). Réglez le point d'intérêt sur le visage (pour le flyer et le post Instagram). Sans photo, le flyer n'a que le texte.",
    }),
    defineField({
      name: "couleur",
      title: "Garder les couleurs de l'image",
      type: "boolean",
      initialValue: false,
      description:
        "Un portrait passe en noir et blanc. Cochez pour une image de l'artiste qui garde ses couleurs (un flyer, un dessin, la photo de groupe de South Garden).",
    }),
    champCouleurFlyer(),
    defineField({
      name: "date",
      title: "Jour",
      type: "date",
      fieldset: "horaire",
      options: { dateFormat: "dddd D MMMM YYYY" },
      validation: (rule) => rule.required().error("Indiquez le jour du live."),
    }),
    defineField({
      name: "heure",
      title: "Heure de début",
      type: "string",
      fieldset: "horaire",
      placeholder: "19:00",
      validation: (rule) => heureValide(rule.required()),
    }),
    defineField({
      name: "duree",
      title: "Durée en minutes",
      type: "number",
      fieldset: "horaire",
      initialValue: 60,
      description: "L'heure de fin s'écrit sur le flyer (18H00–21H00).",
      validation: (rule) => rule.integer().min(5).max(720),
    }),
    defineField({
      name: "formule",
      title: "Formule (facultatif)",
      type: "string",
      placeholder: "Set+stream",
      description:
        "Écrite sous le jour, ex. « Set+stream » : un set au club, diffusé en direct. Facultatif : vide, rien ne s'écrit à sa place.",
    }),
    defineField({
      name: "entree",
      title: "Prix (facultatif)",
      type: "string",
      placeholder: "Entrée libre",
      description: "La dernière ligne du flyer, ex. « Entrée libre ». Laissez vide pour un live seulement en ligne.",
    }),
    defineField({
      name: "video",
      title: "Adresse YouTube du live",
      type: "url",
      description:
        "Facultatif avant le live. Après le live, collez ici l'adresse de la vidéo (youtube.com/live/… ou watch?v=…) : elle passe dans « À revoir » sur la page Musique.",
      validation: (rule) =>
        rule.custom((adresse) =>
          !adresse || YOUTUBE.test(adresse) ? true : "Collez une adresse YouTube complète, ex. https://www.youtube.com/watch?v=…",
        ),
    }),
    defineField({
      name: "artiste",
      title: "Fiche de l'artiste (facultatif)",
      type: "reference",
      to: [{ type: "artiste" }],
      description: "Si l'artiste a sa fiche : son compte Instagram et sa présentation sont repris dans le post.",
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      description: "Facultatif. Une ou deux phrases pour la légende Instagram.",
      validation: (rule) => rule.max(600).warning("Très long : pensez au téléphone."),
    }),
  ],
  orderings: [
    { name: "recents", title: "Les plus récents d'abord", by: [{ field: "date", direction: "desc" }, { field: "heure", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title", date: "date", heure: "heure", formule: "formule", video: "video", media: "visuel" },
    prepare: ({ title, date, heure, formule, video, media }) => ({
      title,
      subtitle: [jourEnLettres(date), heure, formule, video ? "vidéo en ligne" : null].filter(Boolean).join(" · "),
      media,
    }),
  },
});
