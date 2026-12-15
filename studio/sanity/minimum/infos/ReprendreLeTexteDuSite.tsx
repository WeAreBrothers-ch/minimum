/**
 * Une case de la page Infos, avec, tant qu'elle est vide, le bouton
 * « Reprendre le texte du site » : il recopie dans la case ce que le site
 * écrit déjà (textes-du-site.ts), pour qu'on le corrige au lieu de tout
 * retaper. Une fois la case remplie, le bouton disparaît.
 */
import {Button, Stack, Text} from '@sanity/ui'
import {set, type InputProps} from 'sanity'

import {TEXTES_DU_SITE, valeurDeDepart, type CaseDuSite} from './textes-du-site'

function estVide(valeur: unknown): boolean {
  if (valeur === undefined || valeur === null) return true
  if (typeof valeur === 'string') return valeur.trim() === ''
  if (Array.isArray(valeur)) return valeur.length === 0
  if (typeof valeur === 'object') {
    return Object.entries(valeur as Record<string, unknown>)
      .filter(([nom]) => !nom.startsWith('_'))
      .every(([, v]) => estVide(v))
  }
  return false
}

function estUneCaseDuSite(nom: string): nom is CaseDuSite {
  return nom in TEXTES_DU_SITE
}

export function ReprendreLeTexteDuSite(props: InputProps): React.JSX.Element {
  const nom = String(props.path.at(-1) ?? '')
  if (!estUneCaseDuSite(nom) || !estVide(props.value) || props.readOnly) {
    return props.renderDefault(props)
  }
  return (
    <Stack space={3}>
      {props.renderDefault(props)}
      <Stack space={2}>
        <Text size={1} muted>
          Vide : le site écrit encore le texte d’origine.
        </Text>
        <Button
          mode="ghost"
          tone="primary"
          text="Reprendre le texte du site"
          onClick={() => props.onChange(set(valeurDeDepart(nom)))}
          style={{alignSelf: 'flex-start'}}
        />
      </Stack>
    </Stack>
  )
}
