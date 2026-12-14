import type { WorldId } from '../math'
import { numberLessons } from './numbers'
import { additionLessons, subtractionLessons } from './additive'
import { multiplicationLessons, tableActivities } from './multiplication'
import { divisionLessons } from './division'

export const lessons = [
  ...numberLessons,
  ...additionLessons,
  ...subtractionLessons,
  ...multiplicationLessons,
  ...divisionLessons,
]
export const arithmeticActivities = [...lessons, ...tableActivities]
export const lessonFor = (id: string) => arithmeticActivities.find((lesson) => lesson.id === id)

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
