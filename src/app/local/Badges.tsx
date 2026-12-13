import {
  Bird,
  Rabbit,
  Turtle,
  Compass,
  Flower2,
  Flag,
  Mountain,
  Orbit,
  Sun,
  Moon,
  Crown,
} from 'lucide-react'
import { accessories, avatars, levelFor } from '../../domain/game/catalog'
import { wallet } from '../../domain/game/reward-rules'
import type { LocalSave } from '../../domain/game/types'
import { Questy } from '../../ui/Questy'
import { Progress } from '../../ui/Controls'

const animal = { owl: Bird, rabbit: Rabbit, turtle: Turtle }
const marks = {
  compass: Compass,
  flower: Flower2,
  flag: Flag,
  mountain: Mountain,
  orbit: Orbit,
  sun: Sun,
  moon: Moon,
  crown: Crown,
}
export function AccessoryMark({ id }: { id: string }) {
  const item = accessories.find((accessory) => accessory.id === id)
  if (!item) return null
  const Icon = marks[item.symbol]
  return (
    <span className={'accessory-mark mark-' + item.symbol} aria-hidden="true">
      <Icon />
    </span>
  )
}
export function Avatar({
  avatarId,
  equipped = null,
}: {
  avatarId: string
  equipped?: string | null
}) {
  const avatar = avatars.find((item) => item.id === avatarId) ?? avatars[0]
  const Icon = avatar.icon !== 'fox' ? animal[avatar.icon] : null
  return (
    <span className={'profile-avatar avatar-' + avatar.icon} aria-label={avatar.label} role="img">
      {Icon ? <Icon aria-hidden="true" /> : <Questy pose="neutral" />}
      {equipped && <AccessoryMark id={equipped} />}
    </span>
  )
}
export function PlayerStats({ save }: { save: LocalSave }) {
  const totals = wallet(save.state.rewards)
  const level = levelFor(totals.xp)
  return (
    <div className="player-stats">
      <p>
        <strong>Nivel {level.level}</strong> · {level.current.label}
      </p>
      <ul className="player-numbers">
        <li>{totals.xp} XP</li>
        <li>{totals.coins} monedas</li>
        <li>{totals.stars} estrellas</li>
      </ul>
      {level.next ? (
        <Progress
          label="XP hacia el siguiente nivel"
          completed={totals.xp - level.current.xp}
          total={level.next.xp - level.current.xp}
        />
      ) : (
        <p>Alcanzaste el nivel más alto.</p>
      )}
    </div>
  )
}
