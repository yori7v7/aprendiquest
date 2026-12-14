import {
  choice,
  type DraftQuestion,
  type GenerationContext,
} from '../../domain/education/generator'
import type { Field, ResponseSpec } from '../../domain/education/question'
import { fraction } from '../../domain/math/exact'
import type { Pilot } from '../pilots'

export type Role = 'grade' | 'prerequisite' | 'reinforcement' | 'extension'
export type Pda =
  | 'N1'
  | 'N2'
  | 'S1'
  | 'M1'
  | 'M2'
  | 'M3'
  | 'F1'
  | 'F2'
  | 'S3'
  | 'N3'
  | 'S2'
  | 'G1'
  | 'G2'
  | 'G3'
  | 'T1'
  | 'D1'
  | 'P3'
export type Lesson = Pilot & {
  unit: string
  role: Role
  pda: Pda
  related?: readonly Pda[]
  prerequisites: readonly string[]
  explanation: string
  table?: number
}

export function lesson(
  worldId: Pilot['worldId'],
  unit: string,
  id: string,
  title: string,
  objective: string,
  pda: Pda,
  role: Role,
  prerequisites: readonly string[],
  explanation: string,
  build: Lesson['build'],
): Lesson {
  return {
    worldId,
    unit,
    id,
    title,
    objectiveId: id,
    objective,
    pda,
    role,
    prerequisites,
    explanation,
    version: '1',
    build,
  }
}

export const display = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

export function field(label: string, value: number, cue?: string): Field {
  return { label, format: 'natural', expected: fraction(BigInt(value)), ...(cue ? { cue } : {}) }
}

export function numeric(value: number, label = 'Resultado'): ResponseSpec {
  return { kind: 'number', fields: [field(label, value)] }
}

export function options(
  value: number,
  variants: readonly number[],
  cue: string,
  context: GenerationContext,
) {
  const distinct = [...new Set(variants)].filter((n) => n >= 0 && n !== value)
  return choice(
    value,
    distinct.map((n) => ({ value: n, id: 'arithmetic', message: cue })),
    context,
  )
}

export function task(
  operands: readonly number[],
  prompt: string,
  answerLabel: string,
  hints: readonly string[],
  solution: readonly string[],
  response: ResponseSpec,
  model?: DraftQuestion['model'],
): DraftQuestion {
  return { operands, prompt, answerLabel, hints, solution, response, ...(model ? { model } : {}) }
}

export const places = [
  'unidades',
  'decenas',
  'centenas',
  'unidades de millar',
  'decenas de millar',
] as const
export const digitAt = (n: number, place: number) => Math.floor(n / 10 ** place) % 10

const low = [
  'cero',
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
  'trece',
  'catorce',
  'quince',
  'dieciséis',
  'diecisiete',
  'dieciocho',
  'diecinueve',
  'veinte',
  'veintiuno',
  'veintidós',
  'veintitrés',
  'veinticuatro',
  'veinticinco',
  'veintiséis',
  'veintisiete',
  'veintiocho',
  'veintinueve',
]
const tens = [
  '',
  '',
  '',
  'treinta',
  'cuarenta',
  'cincuenta',
  'sesenta',
  'setenta',
  'ochenta',
  'noventa',
]
const hundreds = [
  '',
  'ciento',
  'doscientos',
  'trescientos',
  'cuatrocientos',
  'quinientos',
  'seiscientos',
  'setecientos',
  'ochocientos',
  'novecientos',
]

/** Cardinales en el rango del catálogo de naturales, hasta 99 999. */
export function words(n: number): string {
  if (n < 30) return low[n]!
  if (n < 100) return tens[Math.floor(n / 10)]! + (n % 10 ? ' y ' + words(n % 10) : '')
  if (n === 100) return 'cien'
  if (n < 1000) return hundreds[Math.floor(n / 100)]! + (n % 100 ? ' ' + words(n % 100) : '')
  const thousand = Math.floor(n / 1000)
  const prefix =
    thousand === 1
      ? 'mil'
      : words(thousand)
          .replace(/veintiuno$/, 'veintiún')
          .replace(/uno$/, 'un') + ' mil'
  return prefix + (n % 1000 ? ' ' + words(n % 1000) : '')
}
