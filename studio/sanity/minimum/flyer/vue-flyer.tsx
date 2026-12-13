/* Minimum : l'onglet « Flyer » d'un live ou d'une soirée.

   La machine à flyers, dans Sanity : on remplit la fiche (une photo, le
   texte), et l'onglet montre le flyer que le site en fait, et à côté,
   quelle case changer pour qu'il change. Il se refait un instant après la
   dernière frappe, même avant de publier. Le flyer vient du site lui-même
   (voir adresse.ts) : ce que l'on voit ici est ce qui sera en ligne. */

import { Box, Card, Stack, Text } from "@sanity/ui";
import { useEffect, useState } from "react";
import type { UserViewComponent } from "sanity/structure";
import { SITE, adresseDuFlyer } from "./adresse";

/** La page du site dit sa hauteur, pour que l'onglet n'ait pas de barre de défilement. */
const ORIGINE = new URL(SITE).origin;

export const VueFlyer: UserViewComponent = ({ document, schemaType }) => {
  const fiche = document.displayed as Record<string, unknown>;
  const voulue = adresseDuFlyer(schemaType.name, fiche);
  const [adresse, setAdresse] = useState(voulue);
  const [hauteur, setHauteur] = useState(560);

  /* Un instant après la dernière frappe, pas à chaque lettre. */
  useEffect(() => {
    const attente = setTimeout(() => setAdresse(voulue), 600);
    return () => clearTimeout(attente);
  }, [voulue]);

  useEffect(() => {
    const ecouter = (e: MessageEvent) => {
      const message = e.data as { type?: unknown; hauteur?: unknown } | null;
      if (e.origin !== ORIGINE || message?.type !== "minimum:hauteur") return;
      if (typeof message.hauteur === "number" && message.hauteur > 0) setHauteur(Math.ceil(message.hauteur));
    };
    window.addEventListener("message", ecouter);
    return () => window.removeEventListener("message", ecouter);
  }, []);

  const soiree = schemaType.name === "soiree";
  return (
    <Box padding={4}>
      <Stack space={4}>
        <Card padding={3} radius={2} tone="primary">
          <Stack space={3}>
            <Text size={1} weight="semibold">
              Le flyer que le site fera de cette fiche
            </Text>
            <Text size={1}>
              {soiree
                ? "Son affiche, son nom, le jour et les heures : le site compose le flyer tout seul."
                : "Une photo et le texte : le site compose le flyer tout seul."}{" "}
              Sans cadre, selon la forme de la photo. En hauteur : un flyer en 2:3, comme une affiche ;
              la photo le remplit, tout le texte s'écrit dessus, en bas, en blanc sur un voile sombre.
              Carrée ou en largeur : un flyer carré ; en haut, la photo, entière ; en bas, une bande
              verte avec tout le texte, qui complète le carré sous une photo en largeur et se pose sur
              le bas d'une photo carrée. Tout le texte à la même taille, en capitales.
            </Text>
            <Text size={1} muted>
              Il se refait pendant qu'on écrit, avant même de publier.
            </Text>
          </Stack>
        </Card>
        <iframe
          src={adresse}
          title="Le flyer de cette fiche"
          style={{ display: "block", width: "100%", height: hauteur, border: 0, background: "#000" }}
        />
      </Stack>
    </Box>
  );
};
