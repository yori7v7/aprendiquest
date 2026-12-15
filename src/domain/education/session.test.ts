import { activityFor as lookupActivity } from '../../catalog/activities'
import { freshSession } from './session'
import { evidenceKey } from './question'
import { expect, it } from 'vitest'
import { sum, division } from '../../catalog/pilots/arithmetic'
import { fractions, visual } from '../../catalog/pilots/fractions'
import { product } from '../../catalog/pilots/arithmetic'
import { generate } from './generator'
import { evaluate, solutionResponse, verifyQuestion } from './question'
import {
  current,
  startSession,
  summarize,
  transition,
  type Session,
  type SessionEvent,
} from './session'

const defaults = {
  id: 'prueba',
  seed: '2026',
  count: 3,
  difficulty: 'beginner',
  mode: 'practice',
} as const
function event(
  session: Session,
  command: { type: 'submit'; response: unknown } | { type: 'next' | 'retry' | 'hint' },
): SessionEvent {
  const key = { presentationId: current(session).id, revision: session.revision }
  return command.type === 'submit'
    ? { ...key, ...command, at: '2026-12-12T08:00:00Z' }
    : { ...key, ...command }
}

it('conserva errores, pistas y reintentos sin convertirlos en dominio', () => {
  const started = startSession(sum, defaults)
  const hinted = transition(started, event(started, { type: 'hint' }))
  const failed = transition(hinted, event(hinted, { type: 'submit', response: ['0'] }))
  expect(failed.attempts[0]).toMatchObject({
    correct: false,
    hintsUsed: 1,
    submission: 1,
    mode: 'assisted',
    response: ['0'],
  })
  const retry = transition(failed, event(failed, { type: 'retry' }))
  const corrected = transition(
    retry,
    event(retry, { type: 'submit', response: solutionResponse(current(retry).question) }),
  )
  expect(corrected.attempts).toHaveLength(2)
  expect(corrected.attempts[1]).toMatchObject({ correct: true, hintsUsed: 1, submission: 2 })
  expect(summarize(corrected)).toEqual({
    total: 3,
    correct: 1,
    first: 0,
    independent: 0,
    submitted: 2,
    hints: 1,
  })
})

it('rechaza duplicados y eventos antiguos incluso si conocen la revisión vigente', () => {
  const started = startSession(sum, defaults)
  const submitted = event(started, {
    type: 'submit',
    response: solutionResponse(current(started).question),
  })
  const checked = transition(started, submitted)
  expect(transition(checked, submitted)).toBe(checked)
  const next = transition(checked, event(checked, { type: 'next' }))
  expect(transition(next, { ...submitted, revision: next.revision })).toBe(next)
  const other = startSession(sum, { ...defaults, id: 'otra-sesion' })
  expect(transition(other, submitted)).toBe(other)
  expect(current(next).id).not.toBe(current(started).id)
})

it('en evaluación impide pistas y reintentos, y cierra la evidencia al finalizar', () => {
  const started = startSession(sum, { ...defaults, count: 1, mode: 'assessment' })
  expect(transition(started, event(started, { type: 'hint' }))).toBe(started)
  const checked = transition(
    started,
    event(started, { type: 'submit', response: solutionResponse(current(started).question) }),
  )
  expect(transition(checked, event(checked, { type: 'retry' }))).toBe(checked)
  expect(transition(checked, event(checked, { type: 'submit', response: ['10'] }))).toBe(checked)
  const done = transition(checked, event(checked, { type: 'next' }))
  expect(done.stage).toBe('complete')
  expect(summarize(done)).toMatchObject({
    total: 1,
    first: 1,
    independent: 1,
    submitted: 1,
    hints: 0,
  })
  expect(transition(done, event(done, { type: 'next' }))).toBe(done)
})

it('trata campos parciales, vacíos o inválidos sin registrarlos como aciertos ni errores matemáticos', () => {
  const s = startSession(division, defaults)
  expect(evaluate(current(s).question, ['2', '']).status).toBe('incomplete')
  expect(evaluate(current(s).question, ['2', '3.5']).status).toBe('invalid')
  const blank = transition(s, event(s, { type: 'submit', response: ['', ''] }))
  expect(blank.stage).toBe('answer')
  expect(blank.attempts).toHaveLength(0)
  expect(blank.outcome?.status).toBe('incomplete')
})

it('comprueba equivalencia, presentación distinta y forma irreducible', () => {
  const equivalent = generate(fractions, 'beginner', 'eq', undefined, { integer: () => 0 })
  expect(evaluate(equivalent, solutionResponse(equivalent)).status).toBe('correct')
  const [n, d] = equivalent.operands
  expect(evaluate(equivalent, [n + '/' + d]).status).toBe('incorrect')
  const reduced = generate(fractions, 'master', 'red', undefined, { integer: () => 0 })
  const response = reduced.response
  if (response.kind !== 'fraction') throw new Error('Modalidad incorrecta')
  const f = response.fields[0]!.expected
  expect(evaluate(reduced, [f.numerator * 2n + '/' + f.denominator * 2n])).toMatchObject({
    status: 'incorrect',
    feedback: { misconceptionId: 'reducible' },
  })
  expect(evaluate(reduced, [f.numerator + '/' + f.denominator]).status).toBe('correct')
})

it('rechaza identificadores y selecciones imposibles', () => {
  const q = generate(visual, 'beginner', 'partes')
  expect(evaluate(q, [0, 0]).status).toBe('invalid')
  expect(evaluate(q, [9999]).status).toBe('invalid')
  expect(evaluate(q, []).status).toBe('incomplete')
  const multiple = generate(product, 'easy', 'ops')
  expect(evaluate(multiple, 'irreal').status).toBe('invalid')
  const spec = multiple.response
  if (spec.kind !== 'choice') throw new Error('Modalidad incorrecta')
  const opt = spec.options[0]!
  expect(() =>
    verifyQuestion({
      ...multiple,
      response: { ...spec, options: [opt, { ...opt, id: 'otro' }] },
    }),
  ).toThrow()
})

it('evita repetir dibujos, tablas y cierres de misión aunque cambien sorteos invisibles', () => {
  for (const [id, seed, difficulty] of [
    ['geo-symmetry', 'audit2', 'beginner'],
    ['med-nonstandard', 'audit2', 'beginner'],
    ['data-ties', 'audit3', 'intermediate'],
    ['mission-exploration', 'audit1', 'easy'],
    ['mission-kitchen', 'audit0', 'beginner'],
  ] as const) {
    const activity = lookupActivity(id)!
    const settings = { id, seed, difficulty, count: 10, mode: 'assessment' as const }
    const original = startSession(activity, settings)
    expect(new Set(original.queue.map(({ question }) => evidenceKey(question))).size).toBeLessThan(
      10,
    )
    const session = freshSession(activity, settings)
    const shown = session.queue.map(({ question }) =>
      JSON.stringify([question.prompt, question.model]),
    )
    expect(new Set(shown).size).toBe(10)
    expect(startSession(activity, session.settings)).toEqual(session)
  }
})
