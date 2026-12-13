import type { Choice, ExerciseKey, Feedback } from '../exercises'
import type { NumberFormat, Rational } from '../math/exact'
import { equivalent, parse } from '../math/exact'

export interface Field {
  label: string
  format: NumberFormat
  expected: Rational
  differentFrom?: readonly [number, number]
}
export interface Option extends Choice<string> {
  label: string
  message?: string
}
export type ResponseSpec =
  | { kind: 'choice'; options: readonly Option[]; correctId: string }
  | { kind: 'boolean'; expected: boolean }
  | { kind: 'number' | 'fraction'; fields: readonly Field[] }
  | { kind: 'order'; items: readonly Option[]; expected: readonly string[] }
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
  operands: readonly number[]
  hints: readonly string[]
  solution: readonly string[]
  answerLabel: string
  response: ResponseSpec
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
  if (spec.kind === 'choice' || spec.kind === 'order') {
    const items = spec.kind === 'choice' ? spec.options : spec.items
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
  const sample = solutionResponse(question)
  if (evaluate(question, sample).status !== 'correct') throw new Error('Solución generada inválida')
}

export function solutionResponse(question: Question): unknown {
  const spec = question.response
  switch (spec.kind) {
    case 'boolean':
      return spec.expected
    case 'choice':
      return spec.correctId
    case 'order':
      return spec.expected
    case 'visual':
      return Array.from({ length: spec.target }, (_, i) => i)
    case 'number':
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
