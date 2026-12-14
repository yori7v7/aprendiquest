import type { WorldId } from '../math'
import { numberLessons } from './numbers'
import { additionLessons, subtractionLessons } from './additive'
import { multiplicationLessons, tableActivities } from './multiplication'
import { divisionLessons } from './division'

import { fractionLessons } from './fraction-world'
import { decimalLessons } from './decimal-world'
import { geometryLessons } from './geometry-world'
import { measureLessons } from './measure-world'
import { timeLessons } from './time-world'
import { dataLessons } from './data-world'
import { adventureLessons } from './adventure-world'

export const arithmeticLessons = [
  ...numberLessons,
  ...additionLessons,
  ...subtractionLessons,
  ...multiplicationLessons,
  ...divisionLessons,
]
export const arithmeticActivities = [...arithmeticLessons, ...tableActivities]
const prerequisitesByLesson: Record<string, readonly string[]> = {
  'frac-whole': ['frac-meaning', 'frac-set'],
  'frac-equiv': ['frac-parts'],
  'frac-general': ['frac-equiv', 'frac-same-top', 'frac-same-bottom'],
  'frac-unlike': ['frac-equiv', 'frac-like'],
  'frac-context': ['frac-unlike'],
  'dec-line': ['dec-place', 'frac-line'],
  'dec-vertical': ['dec-add', 'dec-subtract'],
  'dec-market': ['dec-add', 'dec-subtract'],
  'geo-construct': ['geo-rectangle'],
  'geo-net': ['geo-parts'],
  'geo-fold': ['geo-net'],
  'med-area-perimeter': ['med-fence', 'med-tiles'],
  'med-garden': ['med-area-perimeter'],
  'time-midnight': ['time-duration'],
  'time-route': ['time-duration'],
  'data-build': ['data-table', 'data-scale'],
  'data-ties': ['data-mode'],
  'data-conclude': ['data-compare', 'data-ties'],
  'mission-final': [
    'div-remainder',
    'dec-market',
    'med-area-perimeter',
    'time-route',
    'frac-whole',
    'data-conclude',
  ],
}
export const complementLessons = [
  ...fractionLessons,
  ...decimalLessons,
  ...geometryLessons,
  ...measureLessons,
  ...timeLessons,
  ...dataLessons,
  ...adventureLessons,
].map((lesson) => ({
  ...lesson,
  prerequisites: prerequisitesByLesson[lesson.id] ?? lesson.prerequisites,
}))
export const lessons = [...arithmeticLessons, ...complementLessons]
export const lessonFor = (id: string) =>
  lessons.find((lesson) => lesson.id === id) ?? tableActivities.find((lesson) => lesson.id === id)

export function unitsFor(world: WorldId) {
  const units = new Map<string, typeof lessons>()
  for (const lesson of lessons) {
    if (lesson.worldId !== world) continue
    const unit = units.get(lesson.unit)
    if (unit) unit.push(lesson)
    else units.set(lesson.unit, [lesson])
  }
  return units
}
export type { Lesson } from './shared'
