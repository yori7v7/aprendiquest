import type { DraftQuestion, GenerationContext } from '../../domain/education/generator'
import { shuffledOptions } from '../../domain/education/random-options'
import type { ResponseSpec } from '../../domain/education/question'
import { fraction, type NumberFormat, type Rational } from '../../domain/math/exact'
import type { Pilot } from '../pilots'
import { lesson, type Pda, type Role } from './shared'

export type Entry<K extends string> = readonly [
  key: K,
  title: string,
  objective: string,
  guide: string,
  pda: Pda,
  role?: Role,
  related?: readonly Pda[],
]
export function family<K extends string>(
  world: Pilot['worldId'],
  prefix: string,
  foundation: string,
  groups: readonly (readonly [string, readonly Entry<K>[]])[],
  build: (key: K, context: GenerationContext) => DraftQuestion,
) {
  const first = groups[0]?.[1][0]?.[0]
  return groups.flatMap(([unit, entries]) =>
    entries.map(([key, title, objective, guide, pda, role = 'grade', related]) => ({
      ...lesson(
        world,
        unit,
        prefix + '-' + key,
        title,
        objective,
        pda,
        role,
        key === first ? [foundation] : [prefix + '-' + first],
        guide,
        (context) => build(key, context),
      ),
      ...(related ? { related } : {}),
    })),
  )
}

export const exactField = (
  label: string,
  expected: Rational,
  format: NumberFormat,
  cue?: string,
) => ({ label, expected, format, ...(cue ? { cue } : {}) })
export const integer = (n: number) => fraction(BigInt(n))
export const ratio = (numerator: number, denominator: number) =>
  fraction(BigInt(numerator), BigInt(denominator))
export const fracText = (n: Rational) => n.numerator + '/' + n.denominator
export const option = (label: string) => ({ id: label, label, value: label })
export function chooseLabel(
  answer: string,
  labels: readonly string[],
  context: GenerationContext,
): ResponseSpec {
  if (!labels.includes(answer) || new Set(labels).size !== labels.length)
    throw new Error('Opciones inválidas')
  return {
    kind: 'choice',
    correctId: answer,
    options: shuffledOptions(labels.map(option), answer, context),
  }
}
export const signed = (comparison: number) => (comparison < 0 ? '<' : comparison > 0 ? '>' : '=')
