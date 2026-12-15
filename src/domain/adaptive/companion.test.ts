import { expect, it } from 'vitest'
import { activityFor } from '../../catalog/activities'
import { learningGraph, transferTarget } from '../../catalog/learning'
import { lessonFor } from '../../catalog/lessons'
import { current, startSession } from '../education/session'
import { solutionResponse } from '../education/question'
import { applyCommand } from '../game/apply'
import { defaultPreferences, freshSave, publishedProgress, type LocalSave } from '../game/types'
import { companionReport, participation } from './companion'
import type { Evidence } from './evidence'

const day = '2026-08-15'
const clock = { now: () => new Date(2026, 7, 15, 15) }
const at = clock.now().toISOString()
const empty = () =>
  freshSave({ id: 'prueba', alias: 'Cometa', avatarId: 'questy', preferences: defaultPreferences })
const report = (save: LocalSave, world?: string) =>
  companionReport(
    save,
    learningGraph(),
    clock,
    (id) => lessonFor(id)?.objectiveId,
    transferTarget,
    world,
  )

function answerOne(activityId: string, mode: 'assessment' | 'practice', finish: boolean) {
  const activity = activityFor(activityId)!
  const state = startSession(activity, {
    id: activityId,
    seed: 'acompanar',
    mode,
    count: 1,
    difficulty: 'intermediate',
  })
  const exercise = current(state)
  const save = applyCommand(empty(), {
    type: 'start',
    activityId,
    worldId: activity.worldId,
    day,
    state,
  })
  const answered = applyCommand(save, {
    type: 'step',
    day,
    sessionId: activityId,
    event: {
      type: 'submit',
      revision: 0,
      presentationId: exercise.id,
      at,
      response: solutionResponse(exercise.question),
    },
  })
  return finish
    ? applyCommand(answered, {
        type: 'step',
        day,
        sessionId: activityId,
        event: {
          type: 'next',
          revision: 1,
          presentationId: exercise.id,
        },
      })
    : answered
}

it('separa objetivos por descubrir, cero respuestas y cero días de otros perfiles', () => {
  const save = empty()
  const result = report(save)
  expect(result).toMatchObject({
    answered: 0,
    solved: 0,
    practiced: 0,
    completed: 0,
    days: 0,
    due: 0,
    recent: [],
  })
  expect(result.stages.discover).toBe(result.objectives.length)
  expect(result.coverage('numeros')).toMatchObject({ observed: 0, attained: 0 })
})

it('deduplica sin reescribir la primera respuesta y distingue corrección, ayuda e independencia', () => {
  const item: Evidence = {
    objectiveId: 'mul-table',
    activityId: 'mul-table',
    sessionId: 'uno',
    fingerprint: 'producto-6-7',
    difficulty: 'intermediate',
    form: 'number/texto',
    at: 1,
    correctFirst: false,
    assisted: false,
    corrected: true,
    independent: false,
    review: false,
    transfer: false,
  }
  expect(
    participation([
      {
        ...item,
        at: 8,
        sessionId: 'dos',
        activityId: 'mul-table-7',
        independent: true,
        correctFirst: true,
        corrected: false,
      },
      item,
      item,
      {
        ...item,
        fingerprint: 'producto-5-5',
        assisted: true,
        correctFirst: true,
        corrected: false,
      },
      { ...item, fingerprint: 'producto-2-9', correctFirst: true, corrected: false },
      { ...item, fingerprint: 'producto-3-3', corrected: false },
    ]),
  ).toEqual({ answered: 4, first: 2, solved: 3, independent: 1, assisted: 1, free: 1 })
})

it('mide práctica y cobertura sin atribuir dominio a una lección terminada', () => {
  const save = answerOne('num-value', 'practice', true)
  const snapshot = structuredClone(save)
  const result = report(save, 'numeros')
  expect(result).toMatchObject({
    answered: 1,
    first: 1,
    solved: 1,
    practiced: 1,
    completed: 1,
    days: 1,
    week: 1,
    independent: 0,
    free: 1,
  })
  expect(result.coverage('numeros')).toMatchObject({ observed: 1, attained: 0 })
  expect(result.stages.exploring).toBe(1)
  expect(result.objectives.every(({ showDifficulty }) => !showDifficulty)).toBe(true)
  expect(report(save, 'datos')).toMatchObject({ answered: 0, practiced: 0, recent: [], days: 1 })
  expect(save).toEqual(snapshot)
})

it('sólo publica el resultado independiente y el historial al terminar', () => {
  const pending = answerOne('num-value', 'assessment', false)
  expect(report(pending)).toMatchObject({ answered: 0, solved: 0, independent: 0, recent: [] })
  const published = publishedProgress(pending)
  expect(published.state.rewards).toEqual([])
  expect(published.state.sessions[0]?.state.attempts).toHaveLength(0)
  expect(pending.state.sessions[0]?.state.attempts).toHaveLength(1)
  const finished = answerOne('num-value', 'assessment', true)
  expect(report(finished)).toMatchObject({
    answered: 1,
    solved: 1,
    independent: 1,
    free: 0,
    recent: [{ activity: 'num-value', status: 'complete' }],
  })
})
