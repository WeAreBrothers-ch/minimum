import { PinIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";

/* Une pub permanente (demande du client, 09.12.2026 : « il faudrait un
   onglet pub permanente »). Passée par les Événements, une pub gardait le
   jour de sa publication accroché à elle ; ici, elle n'a ni date ni heure :
   elle reste sur le mur de l'accueil tant qu'on ne la retire pas.

   Le site en compose le flyer tout seul (js/flyer.js), comme pour une
   soirée ou un live : un cadre de couleur, le titre en grand et les lignes
   dessous, de la couleur du cadre. Il s'adapte à l'image :
     - en hauteur (portrait) : le texte est écrit sur l'image ;
     - carrée : une bande sous l'image porte le texte ;
     - en largeur (paysage) : le site en fait un carré, avec une bande en
       bas pour le texte ;
     - sans image : un flyer typographique. */
export const pub = defineType({
  name: "pub",
  title: "Pub permanente",
  type: "document",
  icon: PinIcon,
  fields: [
    defineField({
      name: "titre",
      title: "Titre",
      type: "string",
      description: "Écrit en très grand sur le flyer, ex. « Étudiant.e.s ».",
      validation: (rule) => [
        rule.required().error("Indiquez le titre : c'est ce qu'on lit en premier sur le flyer."),
        rule.max(40).warning("Très long : le titre rapetisse pour tenir dans la largeur du flyer."),
      ],
    }),
    defineField({
      name: "lignes",
      title: "Lignes sous le titre",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      description: "Une par case, dans l'ordre, ex. « 10.– la place », « sur présentation de leur carte ».",
      validation: (rule) => rule.max(4).warning("Quatre lignes au plus : au-delà, le texte mange l'image."),
    }),
    defineField({
      name: "image",
      title: "Image (facultatif)",
      type: "imageMinimum",
      description:
        "En hauteur, carrée ou en largeur : le site fait le flyer tout seul. En hauteur, le texte s'écrit sur l'image ; carrée, il va sur une bande sous l'image ; en largeur, le site en fait un carré avec une bande en bas. Sans image, le flyer n'a que le texte.",
    }),
    defineField({
      name: "mur",
      title: "Où l'accrocher sur l'accueil",
      type: "string",
      options: {
        list: [
          { title: "Côté Cinéma (à droite)", value: "cinema" },
          { title: "Côté Musique (à gauche)", value: "musique" },
        ],
        layout: "radio",
      },
      initialValue: "cinema",
      validation: (rule) => rule.required().error("Choisissez le côté de l'accueil où accrocher la pub."),
    }),
    defineField({
      name: "lien",
      title: "Où mène la pub (facultatif)",
      type: "url",
      description:
        "Une page du site, ex. « infos/ », ou une adresse complète, ex. https://… Laissez vide : la pub mène à la page Cinéma ou Musique, selon son côté.",
      validation: (rule) => rule.uri({ allowRelative: true, scheme: ["https", "http"] }),
    }),
    defineField({
      name: "enLigne",
      title: "Sur le site",
      type: "boolean",
      initialValue: true,
      description: "Décochez pour retirer la pub de l'accueil sans l'effacer : il suffira de recocher pour la remettre.",
    }),
  ],
  preview: {
    select: { title: "titre", mur: "mur", enLigne: "enLigne", media: "image" },
    prepare: ({ title, mur, enLigne, media }) => ({
      title,
      subtitle: [mur === "musique" ? "Côté Musique" : "Côté Cinéma", enLigne === false ? "retirée du site" : null]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});
