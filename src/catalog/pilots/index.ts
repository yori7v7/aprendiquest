import type { WorldId } from '../math'
import type { ActivityDefinition } from '../../domain/education/generator'
import { difference, division, product, sum } from './arithmetic'
import { fractions, visual } from './fractions'
import { change, decimals, order, position } from './numbers'

export type Pilot = ActivityDefinition & { worldId: WorldId }
export const pilots: readonly Pilot[] = [
  { ...position, worldId: 'numeros' },
  { ...order, worldId: 'numeros' },
  { ...sum, worldId: 'sumas' },
  { ...difference, worldId: 'restas' },
  { ...product, worldId: 'multiplicacion' },
  { ...division, worldId: 'divisiones' },
  { ...visual, worldId: 'fracciones' },
  { ...fractions, worldId: 'fracciones' },
  { ...decimals, worldId: 'decimales' },
  { ...change, worldId: 'decimales' },
]
export const pilotsFor = (worldId: WorldId) => pilots.filter((pilot) => pilot.worldId === worldId)
