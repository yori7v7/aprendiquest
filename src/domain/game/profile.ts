import { avatars } from './catalog'
import type { LocalProfile } from './types'

export const isId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(value)
export function checkProfile(profile: LocalProfile) {
  const { id, alias, avatarId, preferences } = profile
  if (
    !isId(id) ||
    typeof alias !== 'string' ||
    alias !== alias.trim() ||
    !/^[\p{L}\p{N} _-]{1,24}$/u.test(alias)
  )
    throw new Error('Elige un apodo de hasta 24 letras o números, sin datos personales.')
  if (!avatars.some((avatar) => avatar.id === avatarId))
    throw new Error('Elige un avatar de la lista.')
  if (
    !preferences ||
    preferences.locale !== 'es-MX' ||
    typeof preferences.sound !== 'boolean' ||
    typeof preferences.reduceMotion !== 'boolean' ||
    typeof preferences.largeText !== 'boolean'
  )
    throw new Error('Preferencias inválidas.')
  return profile
}
