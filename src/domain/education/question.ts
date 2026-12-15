import type { Choice, ExerciseKey, Feedback } from '../exercises'
import type { NumberFormat, Rational } from '../math/exact'
import { equivalent, parse } from '../math/exact'

import type { Model } from './models'

export interface Field {
  label: string
  format: NumberFormat
  expected: Rational
  cue?: string
  differentFrom?: readonly [number, number]
}
export interface Option extends Choice<string> {
  label: string
  message?: string
}
export type ResponseSpec =
  | { kind: 'choice'; options: readonly Option[]; correctId: string }
  | { kind: 'select'; items: readonly Option[]; expected: readonly string[] }
  | { kind: 'scaled-line'; labels: readonly string[]; expected: number; caption: string }
  | { kind: 'clock'; minutes: number }
  | {
      kind: 'basket'
      items: readonly string[]
      wanted: readonly string[]
      total: Rational
      change: Rational
    }
  | { kind: 'boolean'; expected: boolean }
  | { kind: 'line'; marks: readonly number[]; expected: number }
  | {
      kind: 'match'
      rows: readonly { label: string; expected: string }[]
      options: readonly Option[]
    }
  | { kind: 'number' | 'fraction' | 'procedure'; fields: readonly Field[] }
  | { kind: 'order'; items: readonly Option[]; expected: readonly string[]; descending?: true }
  | { kind: 'visual'; parts: number; target: number }

export interface Misconception {
  values: readonly Rational[]
  id: string
  message: string
}
export interface Question {
  key: ExerciseKey
  objectiveId: string
  prompt: string
  fingerprint: string
  rewardScope?: string
  operands: readonly number[]
  hints: readonly string[]
  solution: readonly string[]
  answerLabel: string
  response: ResponseSpec
  model?: Model
  misconceptions?: readonly Misconception[]
}
export type Outcome =
  | { status: 'correct' | 'incorrect'; feedback: Feedback; message: string }
  | { status: 'invalid' | 'incomplete'; message: string }

function feedback(
  question: Question,
  correct: boolean,
  detail?: { id?: string; message?: string },
): Outcome {
  return {
    status: correct ? 'correct' : 'incorrect',
    feedback: {
      correct,
      explanation: question.solution,
      ...(detail?.id ? { misconceptionId: detail.id } : {}),
    },
    message: correct
      ? '¡Bien hecho! Tu respuesta coincide.'
      : (detail?.message ?? 'Vamos a revisar cómo se resuelve.'),
  }
}
const incomplete: Outcome = {
  status: 'incomplete',
  message: 'Completa tu respuesta para comprobarla.',
}
const invalid: Outcome = {
  status: 'invalid',
  message: 'Revisa el formato de tu respuesta y vuelve a intentarlo.',
}

export function evaluate(question: Question, answer: unknown): Outcome {
  const spec = question.response
  if (answer === null || answer === undefined) return incomplete
  switch (spec.kind) {
    case 'select':
      if (
        !Array.isArray(answer) ||
        new Set(answer).size !== answer.length ||
        answer.some((id) => !spec.items.some((item) => item.id === id))
      )
        return invalid
      if (!answer.length) return incomplete
      return feedback(
        question,
        answer.length === spec.expected.length && spec.expected.every((id) => answer.includes(id)),
      )
    case 'scaled-line':
      if (typeof answer !== 'string' || !spec.labels.some((_, i) => String(i) === answer))
        return invalid
      return feedback(question, answer === String(spec.expected))
    case 'basket': {
      if (!Array.isArray(answer) || answer.length < 2 || answer.length > spec.items.length + 2)
        return invalid
      const [total, change, ...selected] = answer
      if (
        new Set(selected).size !== selected.length ||
        selected.some((id) => !spec.items.includes(id))
      )
        return invalid
      const a = parse(total, 'decimal'),
        b = parse(change, 'decimal')
      if (a.kind === 'invalid' || b.kind === 'invalid') return invalid
      if (!selected.length || a.kind !== 'valid' || b.kind !== 'valid') return incomplete
      return feedback(
        question,
        equivalent(a.value, spec.total) &&
          equivalent(b.value, spec.change) &&
          selected.length === spec.wanted.length &&
          spec.wanted.every((id) => selected.includes(id)),
        {
          message:
            'Revisa qué productos pide la lista, suma sus precios y resta ese total del billete.',
        },
      )
    }
    case 'clock': {
      if (
        !Array.isArray(answer) ||
        answer.length !== 2 ||
        answer.some((value) => typeof value !== 'string')
      )
        return invalid
      if (answer.some((value) => value.trim() === '')) return incomplete
      if (answer.some((value) => !/^[0-9]{1,2}$/.test(value.trim()))) return invalid
      const [hour, minute] = answer.map(Number)
      if (hour! < 0 || hour! > 23 || minute! < 0 || minute! > 59) return invalid
      return feedback(question, hour! * 60 + minute! === spec.minutes)
    }
    case 'boolean':
      return typeof answer === 'boolean' ? feedback(question, answer === spec.expected) : invalid
    case 'choice': {
      const option = spec.options.find((item) => item.id === answer)
      return option
        ? feedback(question, option.id === spec.correctId, {
            ...(option.misconceptionId ? { id: option.misconceptionId } : {}),
            ...(option.message ? { message: option.message } : {}),
          })
        : invalid
    }
    case 'line':
      return typeof answer === 'string' && spec.marks.some((_, i) => answer === String(i))
        ? feedback(question, answer === String(spec.expected), {
            message: 'Prueba contar los saltos desde una marca que ya conoces.',
          })
        : invalid
    case 'match':
      if (
        !Array.isArray(answer) ||
        answer.length !== spec.rows.length ||
        answer.some((value) => value !== '' && !spec.options.some((option) => option.id === value))
      )
        return invalid
      if (answer.includes('')) return incomplete
      if (new Set(answer).size !== answer.length)
        return { status: 'invalid', message: 'Usa cada opción una sola vez.' }
      return feedback(
        question,
        spec.rows.every((row, i) => row.expected === answer[i]),
        {
          message: 'Calcula el valor de cada representación y busca el mismo total.',
        },
      )
    case 'order':
      if (
        !Array.isArray(answer) ||
        answer.length > spec.items.length ||
        new Set(answer).size !== answer.length ||
        answer.some((id) => !spec.items.some((item) => item.id === id))
      )
        return invalid
      return answer.length < spec.items.length
        ? incomplete
        : feedback(
            question,
            spec.expected.every((id, i) => answer[i] === id),
          )
    case 'visual':
      if (
        !Array.isArray(answer) ||
        new Set(answer).size !== answer.length ||
        answer.some((i) => !Number.isInteger(i) || i < 0 || i >= spec.parts)
      )
        return invalid
      return answer.length === 0 ? incomplete : feedback(question, answer.length === spec.target)
    case 'number':
    case 'procedure':
    case 'fraction': {
      if (!Array.isArray(answer) || answer.length !== spec.fields.length) return invalid
      const parsed = spec.fields.map((field, i) => parse(answer[i], field.format))
      if (parsed.some((p) => p.kind === 'invalid')) return invalid
      if (parsed.some((p) => p.kind === 'incomplete')) return incomplete
      const equal = spec.fields.every((f, i) => {
        const p = parsed[i]
        return p?.kind === 'valid' && equivalent(f.expected, p.value)
      })
      if (equal) {
        const same = spec.fields.some((f, i) => {
          const p = parsed[i]
          return (
            f.differentFrom &&
            p?.kind === 'valid' &&
            p.written?.numerator === BigInt(f.differentFrom[0]) &&
            p.written.denominator === BigInt(f.differentFrom[1])
          )
        })
        if (same)
          return feedback(question, false, {
            id: 'same-fraction',
            message: 'El valor coincide. Cambia numerador y denominador sin cambiar el valor.',
          })
        const simplified = spec.fields.every((f, i) => {
          const p = parsed[i]
          return f.format !== 'irreducible' || (p?.kind === 'valid' && p.irreducible)
        })
        return feedback(
          question,
          simplified,
          simplified
            ? undefined
            : {
                id: 'reducible',
                message:
                  'La fracción vale lo mismo. Todavía puedes dividir arriba y abajo por el mismo número.',
              },
        )
      }
      if (spec.kind === 'procedure') {
        const wrong = spec.fields.findIndex((field, i) => {
          const value = parsed[i]
          return value?.kind !== 'valid' || !equivalent(field.expected, value.value)
        })
        const field = spec.fields[wrong]!
        return feedback(question, false, {
          id: 'procedure-' + (wrong + 1),
          message: 'Revisa «' + field.label + '». ' + (field.cue ?? ''),
        })
      }
      const match = question.misconceptions?.find(
        (m) =>
          m.values.length === parsed.length &&
          m.values.every((v, i) => {
            const p = parsed[i]
            return p?.kind === 'valid' && equivalent(v, p.value)
          }),
      )
      return feedback(question, false, match)
    }
  }
}

export function verifyQuestion(question: Question) {
  const spec = question.response
  if (
    !question.prompt ||
    !question.fingerprint ||
    !question.solution.length ||
    !question.hints.length
  )
    throw new Error('Ejercicio incompleto')
  if (spec.kind === 'choice' || spec.kind === 'order' || spec.kind === 'match') {
    const items = spec.kind === 'order' ? spec.items : spec.options
    if (
      new Set(items.map((x) => x.id)).size !== items.length ||
      new Set(items.map((x) => x.value)).size !== items.length ||
      new Set(items.map((x) => x.label)).size !== items.length ||
      items.length < 2
    )
      throw new Error('Opciones duplicadas o insuficientes')
  }
  if (
    spec.kind === 'visual' &&
    (!Number.isInteger(spec.parts) ||
      !Number.isInteger(spec.target) ||
      spec.target <= 0 ||
      spec.target >= spec.parts)
  )
    throw new Error('Representación inválida')
  if (
    spec.kind === 'line' &&
    (spec.marks.length < 2 ||
      spec.marks.some((n, i) => !Number.isSafeInteger(n) || (i > 0 && n <= spec.marks[i - 1]!)))
  )
    throw new Error('Marcas inválidas')
  if (
    spec.kind === 'match' &&
    (spec.rows.length !== spec.options.length ||
      new Set(spec.rows.map((row) => row.label)).size !== spec.rows.length)
  )
    throw new Error('Parejas inválidas')
  if (
    spec.kind === 'select' &&
    (!spec.expected.length || new Set(spec.items.map((item) => item.id)).size !== spec.items.length)
  )
    throw new Error('Selección inválida')
  if (
    spec.kind === 'scaled-line' &&
    (spec.labels.length < 2 || new Set(spec.labels).size !== spec.labels.length)
  )
    throw new Error('Escala inválida')
  const sample = solutionResponse(question)
  if (evaluate(question, sample).status !== 'correct') throw new Error('Solución generada inválida')
}

export function solutionResponse(question: Question): unknown {
  const spec = question.response
  switch (spec.kind) {
    case 'select':
      return spec.expected
    case 'scaled-line':
      return String(spec.expected)
    case 'clock':
      return [String(Math.floor(spec.minutes / 60)), String(spec.minutes % 60)]
    case 'basket':
      return [spec.total, spec.change]
        .map(({ numerator, denominator }) => {
          const cents = ((numerator * 100n) / denominator).toString().padStart(3, '0')
          return cents.slice(0, -2) + '.' + cents.slice(-2)
        })
        .concat(spec.wanted)
    case 'boolean':
      return spec.expected
    case 'choice':
      return spec.correctId
    case 'line':
      return String(spec.expected)
    case 'match':
      return spec.rows.map((row) => row.expected)
    case 'order':
      return spec.expected
    case 'visual':
      return Array.from({ length: spec.target }, (_, i) => i)
    case 'number':
    case 'procedure':
    case 'fraction':
      return spec.fields.map(({ format, expected, differentFrom }) => {
        if (format === 'natural')
          return expected.denominator === 1n ? String(expected.numerator) : ''
        if (format === 'decimal') {
          const scaled = expected.numerator * 100n
          if (scaled % expected.denominator !== 0n) return ''
          const digits = (scaled / expected.denominator).toString().padStart(3, '0')
          return digits.slice(0, -2) + '.' + digits.slice(-2)
        }
        const scale =
          differentFrom?.[0] === Number(expected.numerator) &&
          differentFrom[1] === Number(expected.denominator)
            ? 2n
            : 1n
        return expected.numerator * scale + '/' + expected.denominator * scale
      })
  }
}

/** Algunas versiones guardadas incluyen sorteos auxiliares que no forman parte del reto. */
export function evidenceKey(question: Question) {
  const { activityId } = question.key
  if (
    activityId === 'geo-symmetry' ||
    activityId === 'med-nonstandard' ||
    activityId === 'data-ties' ||
    (activityId.startsWith('mission-') && question.operands[0] === 4)
  ) {
    return JSON.stringify([activityId, question.prompt, question.model])
  }
  return question.fingerprint
}
