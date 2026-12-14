import { expect, it } from 'vitest'
import { activityFor } from '../catalog/activities'
import { sum } from '../catalog/pilots/arithmetic'
import { startSession, current } from '../domain/education/session'
import { solutionResponse } from '../domain/education/question'
import { applyCommand } from '../domain/game/apply'
import { defaultPreferences, freshSave } from '../domain/game/types'
import { backup, decodeExact, encodeExact, maxBackupBytes } from './backup'

const day = '2026-12-12'
function saved() {
  const clean = freshSave({
    id: 'test',
    alias: 'Cometa',
    avatarId: 'questy',
    preferences: defaultPreferences,
  })
  const state = startSession(sum, {
    id: 'active',
    seed: 'active',
    difficulty: 'beginner',
    mode: 'practice',
    count: 5,
  })
  const started = applyCommand(clean, {
    type: 'start',
    activityId: sum.id,
    worldId: 'sumas',
    day,
    state,
  })
  return applyCommand(started, {
    type: 'step',
    sessionId: 'active',
    day,
    event: {
      type: 'submit',
      presentationId: current(state).id,
      revision: 0,
      at: day + 'T10:00:00.000Z',
      response: solutionResponse(current(state).question),
    },
  })
}

it('serializa bigint con signo y sin redondeo y rechaza etiquetas inválidas', () => {
  expect(decodeExact(encodeExact({ n: -900719925474099391n, d: 21n }))).toEqual({
    n: -900719925474099391n,
    d: 21n,
  })
  expect(() => decodeExact('{"$aqBigInt":"4.1"}')).toThrow()
  expect(() => decodeExact('{"__proto__":{"polluted":true}}')).toThrow()
})
it('reconstruye intentos, semillas, recompensas y sesión activa sin confiar en un saldo declarado', () => {
  const save = saved()
  const serialized = backup.export(save)
  expect(serialized).toContain('$aqBigInt')
  expect(backup.validateAndMigrate(serialized)).toEqual({ ok: true, data: save })
})
it('rechaza tamaño, versión, cantidades, falsificación de la sesión y eventos duplicados', () => {
  const source = JSON.parse(backup.export(saved()))
  expect(backup.validateAndMigrate('x'.repeat(maxBackupBytes + 1)).ok).toBe(false)
  expect(backup.validateAndMigrate(JSON.stringify({ ...source, version: 77 })).ok).toBe(false)
  expect(backup.validateAndMigrate(JSON.stringify({ ...source, coins: 99999 })).ok).toBe(false)
  expect(
    backup.validateAndMigrate(
      JSON.stringify({ ...source, history: [...source.history, source.history.at(-1)] }),
    ).ok,
  ).toBe(false)
  source.history[0].state.queue[0].question.response.fields[0].expected.denominator.$aqBigInt = '0'
  expect(backup.validateAndMigrate(JSON.stringify(source)).ok).toBe(false)
})

it('recupera un respaldo v1 mixto con el piloto anterior y una división nueva', () => {
  const previous = saved()
  const lesson = activityFor('div-written')!
  const state = startSession(lesson, {
    id: 'nueva',
    seed: 'cocientes',
    mode: 'assessment',
    difficulty: 'hard',
    count: 10,
  })
  const started = applyCommand(previous, {
    type: 'start',
    activityId: lesson.id,
    worldId: lesson.worldId,
    day,
    state,
  })
  const event = {
    type: 'submit',
    presentationId: current(state).id,
    revision: 0,
    at: day + 'T12:00:00.000Z',
    response: solutionResponse(current(state).question),
  } as const
  const recorded = applyCommand(started, { type: 'step', sessionId: 'nueva', day, event })
  const duplicated = applyCommand(recorded, { type: 'step', sessionId: 'nueva', day, event })
  expect(duplicated).toBe(recorded)
  expect(recorded.state.sessions).toHaveLength(2)
  expect(backup.validateAndMigrate(backup.export(recorded))).toEqual({ ok: true, data: recorded })
})

it.each([
  'frac-equiv',
  'dec-market',
  'geo-fold',
  'med-area-perimeter',
  'time-set',
  'data-ties',
  'mission-final',
])('restaura el historial mixto con la lección %s', (activityId) => {
  const activity = activityFor(activityId)!
  const previous = saved()
  const state = startSession(activity, {
    id: 'p05',
    seed: 'p05',
    count: 5,
    mode: 'practice',
    difficulty: 'intermediate',
  })
  const started = applyCommand(previous, {
    type: 'start',
    activityId,
    worldId: activity.worldId,
    state,
    day,
  })
  const command = {
    type: 'step',
    sessionId: 'p05',
    day,
    event: {
      type: 'submit',
      presentationId: current(state).id,
      revision: 0,
      at: day + 'T13:00:00.000Z',
      response: solutionResponse(current(state).question),
    },
  } as const
  const recorded = applyCommand(started, command)
  expect(recorded.state.sessions[1]?.state.attempts[0]?.correct).toBe(true)
  expect(applyCommand(recorded, command)).toBe(recorded)
  expect(backup.validateAndMigrate(backup.export(recorded))).toEqual({ ok: true, data: recorded })
})
