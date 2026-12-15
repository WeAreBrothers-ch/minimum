/* Minimum : ce que les fiches de la Musique ont en commun avec celles du cinéma. */

import { defineField, type StringRule } from "sanity";

import { MOTIF_HEURE } from "../dates";
import { COULEURS_FLYER } from "../flyer/couleurs";

/** Une heure s'écrit « 20:30 », comme dans les séances. */
export const heureValide = (rule: StringRule) =>
  rule.regex(MOTIF_HEURE, { name: "heure (HH:MM)" }).error("Écrivez l'heure sous la forme 20:30.");

/** Les mêmes états que ceux d'une séance (schemaTypes/screening.ts). */
export const ETATS_VENTE = [
  { title: "Places disponibles", value: "disponible" },
  { title: "Complet", value: "complet" },
  { title: "Annulée", value: "annule" },
];

/** Le champ « adresse de la page », rangé dans son encadré replié, comme sur la fiche d'un film. */
export const champAdresse = (source: string) =>
  defineField({
    name: "slug",
    title: "Adresse de la page",
    type: "slug",
    fieldset: "adresse",
    description:
      "Vous pouvez ignorer ce champ : le site sait fabriquer l'adresse tout seul. Cliquer sur « Generate » donne simplement une adresse plus jolie. À ne plus modifier une fois la page en ligne, sinon les liens déjà partagés cesseraient de fonctionner.",
    options: { source, maxLength: 96 },
  });

/** La couleur du flyer d'une soirée ou d'un live (le client, 15.12.2026 : « C'est bien les 4 couleurs »). */
export const champCouleurFlyer = (group?: string) =>
  defineField({
    name: "couleurDuFlyer",
    title: "Couleur du flyer",
    type: "string",
    ...(group ? { group } : {}),
    initialValue: "vert",
    options: {
      list: COULEURS_FLYER.map(({ title, value }) => ({ title, value })),
      layout: "radio",
      direction: "horizontal",
    },
    description: "Le fond du flyer, sous la photo et derrière le texte. L'onglet « Flyer » le montre.",
  });

export const FIELDSET_ADRESSE = {
  name: "adresse",
  title: "Adresse de la page sur le site (facultatif)",
  options: { collapsible: true, collapsed: true },
};
