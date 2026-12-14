/**
 * Une soirée du Club dans la grille : South Garden, vendredi, 18:00 – 21:00.
 *
 * On ne la programme pas depuis la Planification — c'est une fiche
 * « Soirée », avec son line-up, ses billets, son flyer — mais elle se voit
 * à son jour, sous les films, pour que la semaine se lise en entier
 * (demande du cinéma, 14 décembre 2026). Un clic ouvre sa fiche. Elle ne
 * s'attrape pas à la souris : on change son jour dans la fiche.
 */
import {EditIcon} from '@sanity/icons'
import {Badge, Box, Card, Flex, Stack, Text} from '@sanity/ui'
import {useCallback} from 'react'
import {useRouter} from 'sanity/router'

import type {SoireeDuClub} from '../types'

interface Props {
  soiree: SoireeDuClub
}

/** « 18:00 – 21:00 », « 23:00 », ou rien. */
function horaire(soiree: SoireeDuClub): string {
  if (!soiree.ouverture) return ''
  return soiree.fin ? `${soiree.ouverture} – ${soiree.fin}` : soiree.ouverture
}

export function CarteSoiree({soiree}: Props): React.JSX.Element {
  const router = useRouter()
  const ouvrir = useCallback(() => {
    router.navigateIntent('edit', {id: soiree._id.replace(/^drafts\./, ''), type: 'soiree'})
  }, [router, soiree._id])
  const heures = horaire(soiree)

  return (
    <Card
      as="button"
      type="button"
      padding={2}
      radius={2}
      shadow={1}
      tone="caution"
      role="listitem"
      onClick={ouvrir}
      title={`Soirée « ${soiree.titre} » — ouvrir sa fiche`}
      style={{textAlign: 'left', cursor: 'pointer', width: '100%'}}
    >
      <Flex align="flex-start" gap={1}>
        <Stack space={2} flex={1}>
          <Text size={1} weight="semibold">
            {heures ? `${heures} · ` : ''}
            {soiree.titre}
          </Text>
          <Flex gap={1}>
            <Badge fontSize={0} tone="caution">
              Soirée
            </Badge>
            <Badge fontSize={0}>Club</Badge>
          </Flex>
        </Stack>
        <Box paddingTop={1}>
          <Text size={1} muted>
            <EditIcon />
          </Text>
        </Box>
      </Flex>
    </Card>
  )
}
