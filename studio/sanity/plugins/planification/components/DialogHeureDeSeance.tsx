/**
 * « Changer l'heure… » : choisir l'heure d'une séance à la main, sans
 * qu'elle quitte sa case de la grille ni devienne une séance
 * particulière. Les calculs sont dans utils/heure-choisie.ts.
 *
 * Exemple du cinéma : Islande finit à 16:17, Orwell (case de 17 h) peut
 * partir à 16:30. Le bouton « Au plus tôt » propose justement le quart
 * d'heure qui suit la fin du film d'avant.
 */
import {ClockIcon} from '@sanity/icons'
import {Box, Button, Card, Dialog, Flex, Stack, Text, TextInput, useToast} from '@sanity/ui'
import {useCallback, useMemo, useState} from 'react'
import {useClient} from 'sanity'

import {useHistorique} from '../hooks/useHistorique'
import {API_VERSION, type SeancePlanning} from '../types'
import {heureDeFin} from '../utils/conflits'
import {formatJourCourt} from '../utils/dates'
import {deplacerSeances} from '../utils/deplacements'
import {avisSurLHeure, caseDeLaSeance, heureAEnregistrer} from '../utils/heure-choisie'
import {semainesDe} from '../utils/historique'

interface Props {
  seance: SeancePlanning
  /** Les séances de la semaine affichée : celles d'avant et d'après en font partie. */
  seances: readonly SeancePlanning[]
  onFermer: () => void
  onFait: () => void
}

export function DialogHeureDeSeance({seance, seances, onFermer, onFait}: Props): React.JSX.Element {
  const client = useClient({apiVersion: API_VERSION})
  const toast = useToast()
  const historique = useHistorique()
  const [heure, setHeure] = useState(seance.heure)
  const [enCours, setEnCours] = useState(false)

  const laCase = useMemo(() => caseDeLaSeance(seance, seances), [seance, seances])
  const avis = useMemo(
    () => (laCase ? avisSurLHeure(heure, seance, laCase) : null),
    [heure, laCase, seance],
  )
  const finAvant = laCase?.precedente
    ? heureDeFin(laCase.precedente.heure, laCase.precedente.filmDuree)
    : null

  const enregistrer = useCallback(
    async (voulue: string) => {
      if (!laCase) return
      const {heure: aEcrire, caseHoraire} = heureAEnregistrer(voulue, laCase)
      setEnCours(true)
      try {
        await historique.avantDeModifier("changer l'heure d'une séance", semainesDe(seance.date))
        await deplacerSeances(client, [
          {id: seance._id, vers: {date: seance.date, heure: aEcrire, salle: seance.salle, caseHoraire}},
        ])
        toast.push({
          status: 'success',
          title: caseHoraire
            ? `« ${seance.filmTitre} » passe à ${aEcrire}, dans la case de ${laCase.titre}.`
            : `« ${seance.filmTitre} » reprend son heure habituelle, ${aEcrire}.`,
        })
        onFait()
        onFermer()
      } catch {
        toast.push({status: 'error', title: "L'heure n'a pas pu être changée. Réessayez."})
      } finally {
        setEnCours(false)
      }
    },
    [client, historique, laCase, onFait, onFermer, seance, toast],
  )

  const changee = heure !== seance.heure
  const choisie = Boolean(seance.caseHoraire)

  return (
    <Dialog
      id="heure-de-la-seance"
      header={`Heure de « ${seance.filmTitre} »`}
      onClose={onFermer}
      width={1}
    >
      <Box padding={4}>
        {!laCase ? (
          <Stack space={4}>
            <Text size={1}>
              Cette séance n'est pas dans une case de la grille (séance particulière) : son heure se
              change dans sa fiche, menu ⋮ › « Ouvrir la fiche ».
            </Text>
            <Flex justify="flex-end">
              <Button text="Fermer" mode="ghost" onClick={onFermer} />
            </Flex>
          </Stack>
        ) : (
          <Stack space={4}>
            <Text size={1}>
              {formatJourCourt(seance.date)}, case de {laCase.titre} ({seance.salle}). La séance
              garde sa case : elle ne devient pas une séance particulière, et son heure n'est plus
              remise à {laCase.habituelle} quand la semaine se recalcule.
            </Text>
            {laCase.precedente && finAvant && (
              <Text size={1} muted>
                Le film d'avant, « {laCase.precedente.filmTitre} », finit à {finAvant.heure}.
              </Text>
            )}

            <Flex gap={2} align="flex-end" wrap="wrap">
              <Stack space={2} style={{width: 140}}>
                <Text size={1} weight="semibold">
                  <label htmlFor="heure-choisie">Heure de début</label>
                </Text>
                <TextInput
                  id="heure-choisie"
                  type="time"
                  step={300}
                  value={heure}
                  onChange={(evenement) => setHeure(evenement.currentTarget.value)}
                />
              </Stack>
              {laCase.auPlusTot && laCase.auPlusTot !== heure && (
                <Button
                  icon={ClockIcon}
                  mode="ghost"
                  text={`Au plus tôt : ${laCase.auPlusTot}`}
                  onClick={() => setHeure(laCase.auPlusTot ?? heure)}
                />
              )}
            </Flex>

            {avis && !avis.possible && (
              <Card padding={3} radius={2} tone="critical">
                <Text size={1}>{avis.raison}</Text>
              </Card>
            )}
            {avis?.possible && avis.avertissement && (
              <Card padding={3} radius={2} tone="caution">
                <Text size={1}>{avis.avertissement}</Text>
              </Card>
            )}

            <Flex gap={2} justify="flex-end" wrap="wrap">
              {choisie && (
                <Button
                  text={`Remettre l'heure habituelle (${laCase.habituelle})`}
                  mode="ghost"
                  disabled={enCours}
                  onClick={() => void enregistrer(laCase.habituelle)}
                />
              )}
              <Button text="Annuler" mode="ghost" onClick={onFermer} />
              <Button
                text={enCours ? 'Enregistrement…' : 'Enregistrer'}
                tone="primary"
                disabled={enCours || !changee || !avis?.possible}
                onClick={() => void enregistrer(heure)}
              />
            </Flex>
          </Stack>
        )}
      </Box>
    </Dialog>
  )
}
