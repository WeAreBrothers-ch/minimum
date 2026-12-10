/**
 * Dans la fiche d'un film arrivé de l'autre cinéma : une phrase qui le dit,
 * à la place du champ (qu'on n'a jamais à remplir).
 */
import {Card, Stack, Text} from '@sanity/ui'

import {AUTRE, ICI} from './reglages'

export function NoteFilmPartage() {
  return (
    <Card padding={3} radius={2} border tone="primary">
      <Stack space={3}>
        <Text size={1} weight="semibold">
          Cette fiche est arrivée de {AUTRE.nom}.
        </Text>
        <Text size={1}>
          Elle a été copiée ici toute seule, avec son affiche. Le film n’est montré à {ICI} que si vous le
          placez dans la Planification, ou si vous cochez « Prochainement » pour l’annoncer. Sinon, il n’est
          nulle part sur le site. Rien ne s’achète sans séance. Une correction faite à {AUTRE.nom} arrive ici
          toute seule, tant que vous n’avez pas modifié cette fiche entre-temps.
        </Text>
      </Stack>
    </Card>
  )
}
