import { describe, expect, it } from 'vitest'
import { activityFor } from '../../catalog/activities'
import { product, sum } from '../../catalog/pilots/arithmetic'
import { visual } from '../../catalog/pilots/fractions'
import { startSession, current, type Mode, type SessionEvent } from '../education/session'
import { solutionResponse } from '../education/question'
import { applyCommand } from './apply'
import { achievements, levelFor } from './catalog'
import { isDay, lastSevenDays, localDay } from './dates'
import { rewardRules, wallet } from './reward-rules'
import { objectiveProgress } from './objectives'
import { defaultPreferences, freshSave, type LocalSave } from './types'

const day = '2026-12-12'
const create = () =>
  freshSave({ id: 'uno', alias: 'Luna', avatarId: 'questy', preferences: defaultPreferences })
function start(save: LocalSave, id: string, mode: Mode = 'practice', date = day) {
  return applyCommand(save, {
    type: 'start',
    activityId: sum.id,
    worldId: 'sumas',
    day: date,
    state: startSession(sum, {
      id,
      seed: id,
      difficulty: 'master',
      count: mode === 'practice' ? 5 : 10,
      mode,
    }),
  })
}
function step(
  save: LocalSave,
  id: string,
  type: SessionEvent['type'],
  response?: unknown,
  date = day,
) {
  const state = save.state.sessions.find((s) => s.state.settings.id === id)!.state
  const common = { presentationId: current(state).id, revision: state.revision }
  const event =
    type === 'submit'
      ? {
          ...common,
          type,
          response: response ?? solutionResponse(current(state).question),
          at: date + 'T10:00:00.000Z',
        }
      : { ...common, type }
  return applyCommand(save, { type: 'step', sessionId: id, event, day: date })
}
function finish(save: LocalSave, id: string, date = day) {
  const count = save.state.sessions.find((s) => s.state.settings.id === id)!.state.queue.length
  for (let i = 0; i < count; i++) {
    save = step(save, id, 'submit', undefined, date)
    save = step(save, id, 'next', undefined, date)
  }
  return save
}

describe('recompensas y constancia', () => {
  it('reconoce tres mundos, modalidades y días a partir de respuestas confirmadas', () => {
    let save = create()
    const activities = [
      [sum, 'sumas'],
      [product, 'multiplicacion'],
      [visual, 'fracciones'],
    ] as const
    for (const [index, [activity, worldId]] of activities.entries()) {
      const id = 'sesion-' + index,
        date = '2026-12-' + (12 + index)
      const state = startSession(activity, {
        id,
        seed: id,
        count: 5,
        mode: 'practice',
        difficulty: 'beginner',
      })
      save = applyCommand(save, {
        type: 'start',
        activityId: activity.id,
        worldId,
        state,
        day: date,
      })
      save = step(save, id, 'submit', undefined, date)
    }
    const achieved = save.state.rewards
      .filter((event) => event.kind === 'achievement')
      .map((event) => event.itemId)
    for (const id of ['first', 'two-worlds', 'three-worlds', 'formats', 'days']) {
      expect(achieved.filter((value) => value === id)).toHaveLength(1)
    }
    const goals = objectiveProgress(save.state)
    expect(goals).toHaveLength(3)
    expect(
      goals.every((goal) => goal.solved === 1 && goal.first === 1 && goal.attempts === 1),
    ).toBe(true)
  })
  it('aplica tasas distintas para pistas, errores y primer acierto', () => {
    let save = start(create(), 's1')
    save = step(save, 's1', 'hint')
    save = step(save, 's1', 'submit')
    expect(wallet(save.state.rewards).xp).toBe(6)
    save = step(save, 's1', 'next')
    save = step(save, 's1', 'submit', ['0'])
    expect(wallet(save.state.rewards).xp).toBe(6)
    save = step(save, 's1', 'retry')
    save = step(save, 's1', 'submit')
    expect(wallet(save.state.rewards).xp).toBe(10)
    save = step(save, 's1', 'next')
    save = step(save, 's1', 'submit')
    expect(wallet(save.state.rewards).xp).toBe(20)
    expect(save.state.rewards.filter((r) => r.itemId === 'repair')).toHaveLength(1)
  })
  it('otorga una vez la finalización, desafío y tres estrellas por desempeño limpio', () => {
    const save = finish(start(create(), 'assess', 'assessment'), 'assess')
    expect(wallet(save.state.rewards)).toEqual({ xp: 170, coins: 15, stars: 3 })
    expect(save.state.rewards.filter((r) => r.itemId === 'perfect')).toHaveLength(1)
    expect(save.state.rewards.filter((r) => r.itemId === 'challenge')).toHaveLength(1)
    expect(step(save, 'assess', 'next')).toBe(save)
    expect(achievements).toHaveLength(9)
  })
  it('limita los cupos diarios por actividad sin impedir terminar', () => {
    let save = create()
    for (const id of ['uno', 'dos']) save = finish(start(save, id), id)
    const before = wallet(save.state.rewards)
    save = finish(start(save, 'tres'), 'tres')
    expect(wallet(save.state.rewards)).toEqual(before)
    expect(save.state.sessions.at(-1)?.status).toBe('complete')
    expect(save.state.rewards.filter((r) => r.itemId === 'finish')).toHaveLength(1)
    expect(before.xp).toBeLessThanOrEqual(rewardRules.dayXp)
  })
  it('respeta el límite de XP global y conserva los días distintos al atrasar el reloj', () => {
    let save = finish(start(create(), 'a', 'assessment'), 'a')
    save = finish(start(save, 'b', 'assessment'), 'b')
    expect(wallet(save.state.rewards).xp).toBe(rewardRules.dayXp)
    save = finish(start(save, 'earlier', 'practice', '2026-12-11'), 'earlier', '2026-12-11')
    expect(save.state.days).toEqual([day])
    expect(wallet(save.state.rewards).xp).toBe(rewardRules.dayXp)
    save = finish(start(save, 'later', 'practice', '2026-12-14'), 'later', '2026-12-14')
    expect(save.state.days).toEqual([day, '2026-12-14'])
    expect(wallet(save.state.rewards).xp).toBeGreaterThan(rewardRules.dayXp)
  })
  it('identifica niveles exactos y fechas locales incluyendo un día bisiesto', () => {
    expect(levelFor(99).level).toBe(1)
    expect(levelFor(100).level).toBe(2)
    expect(levelFor(4999).level).toBe(6)
    expect(levelFor(5000).next).toBeUndefined()
    expect(localDay(new Date(2024, 1, 29, 23))).toBe('2024-02-29')
    expect(isDay('2026-02-29')).toBe(false)
    expect(lastSevenDays('2024-03-01')).toContain('2024-02-29')
  })
  it('rechaza compras sin saldo y conserva un único cargo y accesorio', () => {
    const bought = { type: 'buy', itemId: 'brujula', day } as const
    expect(() => applyCommand(create(), bought)).toThrow(/faltan monedas/)
    const save = finish(start(create(), 's1'), 's1')
    const inventory = applyCommand(save, bought)
    expect(wallet(inventory.state.rewards).coins).toBe(0)
    expect(applyCommand(inventory, bought)).toBe(inventory)
    expect(() => applyCommand(inventory, { type: 'equip', day, itemId: 'luna' })).toThrow()
    expect(applyCommand(inventory, { type: 'equip', day, itemId: 'brujula' }).state.equipped).toBe(
      'brujula',
    )
  })
})

it('comparte cupo y evidencia de factores conmutados entre las tablas individuales', () => {
  let save = freshSave({
    id: 'cometa',
    alias: 'Cometa',
    avatarId: 'questy',
    preferences: defaultPreferences,
  })
  for (const [index, table] of [3, 5, 7].entries()) {
    const id = 'tabla-' + table
    const activity = activityFor('mul-table-' + table)!
    const state = startSession(activity, {
      id,
      seed: id,
      mode: 'assessment',
      difficulty: 'master',
      count: 10,
    })
    const day = '2026-12-13'
    save = applyCommand(save, {
      type: 'start',
      activityId: activity.id,
      worldId: activity.worldId,
      state,
      day,
    })
    // 3 × 5 y 5 × 3 comparten huella. La tercera tabla tampoco abre otro cupo.
    const target = index === 0 ? 5 : index === 1 ? 3 : 2
    for (const presentation of state.queue) {
      const live = save.state.sessions.find((row) => row.state.settings.id === id)!.state
      const correct = presentation.question.operands[1] === target
      const step = {
        presentationId: presentation.id,
        revision: live.revision,
        type: 'submit',
        at: day + 'T12:00:00.000Z',
        response: correct ? solutionResponse(presentation.question) : ['0'],
      } as const
      save = applyCommand(save, { type: 'step', sessionId: id, day, event: step })
      if (correct) break
      const updated = save.state.sessions.find((row) => row.state.settings.id === id)!.state
      save = applyCommand(save, {
        type: 'step',
        sessionId: id,
        day,
        event: { presentationId: presentation.id, revision: updated.revision, type: 'next' },
      })
    }
  }
  const ledger = save.state.rewards
  expect(ledger.filter((event) => event.kind === 'eligibility')).toHaveLength(2)
  expect(ledger.filter((event) => event.kind === 'xp')).toHaveLength(1)
  expect(ledger.find((event) => event.kind === 'xp')?.amount).toBe(10)
})
