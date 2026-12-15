import { describe, expect, it } from 'vitest'
import { activityFor, activities } from '../../catalog/activities'
import { learningGraph, diagnosticPlan, transferTarget } from '../../catalog/learning'
import { lessons } from '../../catalog/lessons'
import { defaultPreferences, freshSave } from '../game/types'
import { applyCommand } from '../game/apply'
import { startSession } from '../education/session'
import { solutionResponse } from '../education/question'
import { seeded } from '../education/random'
import { buildGraph, type ObjectiveNode } from './graph'
import { assessObjective } from './mastery'
import { recommendDifficulty } from './difficulty'
import { dayMs } from './policy'
import { prepareReview } from './review'
import { diagnosisReports, nextProbe, updateDiagnosis } from './diagnosis'
import { distinct, indexEvidence, type EvidenceRound } from './evidence'
import { personalizedRoute, progressFor, readiness, worldProgress } from './route'

const base = Date.UTC(2026, 11, 1, 15)
const at = (day: number) => base + day * dayMs
const date = (day: number) => new Date(at(day)).toISOString()
const newProfile = () =>
  freshSave({ id: 'ruta', alias: 'Cometa', avatarId: 'questy', preferences: defaultPreferences })
const goal = () => learningGraph().nodes.get('num-value')!
function batch(
  index: number,
  day: number,
  answers: number,
  count = 10,
  options: {
    review?: boolean
    assisted?: boolean
    duplicate?: boolean
    difficulty?: EvidenceRound['difficulty']
  } = {},
): EvidenceRound {
  const sessionId = 's' + index
  const difficulty = options.difficulty ?? 'intermediate'
  return {
    sessionId,
    at: at(day),
    count,
    complete: true,
    assessment: true,
    review: options.review ?? false,
    difficulty,
    items: Array.from({ length: count }, (_, i) => ({
      objectiveId: 'num-value',
      activityId: 'num-value',
      sessionId,
      fingerprint: (options.duplicate ? 'equiv' : sessionId) + i,
      difficulty,
      form: 'number/texto',
      at: at(day),
      correctFirst: i < answers,
      assisted: options.assisted ?? false,
      corrected: false,
      independent: !options.assisted,
      review: options.review ?? false,
      transfer: false,
    })),
  }
}
const qualify = batch(0, 0, 9)
const confirm = batch(1, 1, 4, 5, { review: true })
const retain = batch(2, 4, 5, 5, { review: true })

it('vincula las 159 lecciones y las 179 actividades a un grafo alcanzable', () => {
  const graph = learningGraph()
  expect(lessons).toHaveLength(159)
  expect(activities).toHaveLength(179)
  expect(graph.activities.size).toBe(179)
  for (const lesson of lessons) expect(graph.nodes.get(lesson.id)?.activity).toBe(lesson.id)
  expect(graph.nodes.get('sum-vertical')?.relations).toContainEqual({
    to: 'num-value',
    kind: 'required',
  })
  expect(graph.nodes.get('data-bars')?.relations).toContainEqual({
    to: 'data-table',
    kind: 'required',
  })
  expect(transferTarget('mission-final', [0])).toBe('div-remainder')
  expect(transferTarget('mission-final', [1])).toBeUndefined()
})
it('detecta referencias, actividades imposibles y ciclos necesarios', () => {
  const one: ObjectiveNode = {
    id: 'a',
    title: 'A',
    activity: 'a',
    world: 'uno',
    requiredInWorld: true,
    relations: [{ to: 'b', kind: 'required' }],
  }
  const two: ObjectiveNode = {
    id: 'b',
    title: 'B',
    activity: 'b',
    world: 'uno',
    requiredInWorld: true,
    relations: [{ to: 'a', kind: 'reinforce' }],
  }
  const links = [
    { id: 'a', objectiveId: 'a' },
    { id: 'b', objectiveId: 'b' },
  ]
  expect(() => buildGraph([one, two], links)).toThrow(/Ciclo/)
  expect(() => buildGraph([one], [links[0]!])).toThrow(/Relación inválida/)
  expect(() => buildGraph([{ ...one, relations: [] }], [])).toThrow(/alcanzable/)
})

describe('evidencia, estabilidad y repaso', () => {
  it('distingue aprobación, confirmación posterior, retención y dominio histórico', () => {
    expect(assessObjective(goal(), [qualify], at(1))).toMatchObject({
      stage: 'consolidating',
      historic: null,
      due: true,
    })
    expect(
      assessObjective(goal(), [qualify, { ...confirm, at: at(0.5) }], at(1)).historic,
    ).toBeNull()
    expect(assessObjective(goal(), [qualify, confirm], at(2))).toMatchObject({
      stage: 'demonstrated',
      historic: 'demonstrated',
      interval: 3,
      due: false,
    })
    expect(assessObjective(goal(), [qualify, confirm, retain], at(100))).toMatchObject({
      stage: 'retained',
      historic: 'retained',
      interval: 7,
      due: true,
    })
    const failure = batch(3, 11, 2, 5, { review: true })
    const restore = batch(4, 12, 4, 5, { review: true })
    expect(assessObjective(goal(), [qualify, confirm, retain, failure], at(11))).toMatchObject({
      stage: 'consolidating',
      historic: 'retained',
      interval: 1,
      needsSupport: true,
    })
    expect(
      assessObjective(goal(), [qualify, confirm, retain, failure, restore], at(12)),
    ).toMatchObject({ stage: 'retained', historic: 'retained', needsSupport: false })
  })
  it('una copia de la confirmación no acredita retención ni desplaza la fecha de repaso', () => {
    const repeated = { ...confirm, at: at(5), sessionId: 'copia' }
    expect(assessObjective(goal(), [qualify, confirm, repeated], at(5))).toMatchObject({
      stage: 'demonstrated',
      nextReview: at(4),
      due: true,
    })
  })
  it('reprograma una confirmación fallida y respeta el reloj inyectado', () => {
    const failed = batch(2, 1, 1, 5, { review: true })
    expect(assessObjective(goal(), [qualify, failed], at(1))).toMatchObject({
      historic: null,
      needsSupport: true,
      nextReview: at(2),
      due: false,
    })
    expect(assessObjective(goal(), [qualify, failed], at(0)).due).toBe(false)
    expect(assessObjective(goal(), [qualify, failed], at(40)).due).toBe(true)
  })
  it('distingue ejercicios equivalentes, aciertos asistidos y complejidad insuficiente', () => {
    const item = batch(1, 0, 10).items[0]!
    expect(distinct([item, { ...item, sessionId: 'nuevo' }])).toHaveLength(1)
    const easy = Array.from({ length: 6 }, (_, i) =>
      batch(i, i, 10, 10, { difficulty: 'easy', duplicate: true }),
    )
    const assisted = Array.from({ length: 6 }, (_, i) => batch(i, i, 10, 10, { assisted: true }))
    expect(assessObjective(goal(), easy, at(40))).toMatchObject({ evidence: 10, historic: null })
    expect(assessObjective(goal(), assisted, at(40))).toMatchObject({
      independent: 0,
      historic: null,
    })
    expect(recommendDifficulty(assisted).difficulty).toBe('beginner')
  })
  it('exige resultados consistentes para subir o bajar la dificultad', () => {
    const strong = batch(0, 0, 6, 6)
    expect(recommendDifficulty([{ ...strong, items: strong.items.slice(0, 1) }]).difficulty).toBe(
      'beginner',
    )
    expect(recommendDifficulty([strong]).difficulty).toBe('easy')
    expect(recommendDifficulty([strong, batch(1, 1, 5, 6)]).difficulty).toBe('intermediate')
    expect(recommendDifficulty([strong, batch(1, 1, 1, 5)]).difficulty).toBe('beginner')
    expect(recommendDifficulty([strong, batch(1, 1, 2, 3), batch(2, 2, 3, 3)]).difficulty).toBe(
      'intermediate',
    )
  })
  it('permite confirmar un objetivo finito sin aumentar la evidencia de ejercicios únicos', () => {
    const repeated = {
      ...confirm,
      items: qualify.items
        .slice(0, 5)
        .map((item) => ({ ...item, sessionId: confirm.sessionId, at: confirm.at })),
    }
    expect(assessObjective(goal(), [qualify, repeated], at(1)).historic).toBeNull()
    expect(assessObjective({ finite: true }, [qualify, repeated], at(1))).toMatchObject({
      historic: 'demonstrated',
      evidence: 10,
    })
  })
})

it('elige seguimiento a partir de respuestas y conserva omisiones y temas no evaluados', () => {
  const plan = diagnosticPlan('diag', 'diag')
  expect(plan.samples).toHaveLength(11)
  const initial = { plan, answers: [], finished: false }
  const p = nextProbe(initial)!
  const skipped = updateDiagnosis(initial, { type: 'skip', probeId: p.id, at: date(0) })
  const paused = updateDiagnosis(skipped, { type: 'finish', revision: 1 })
  expect(diagnosisReports(paused).filter((x) => x.status === 'unseen')).toHaveLength(10)
  expect(diagnosisReports(paused).find((x) => x.world === p.world)?.status).toBe('insufficient')
  let state: ReturnType<typeof updateDiagnosis> = initial
  for (let i = 0; i < 11; i++) {
    const probe = nextProbe(state)!
    state = updateDiagnosis(
      state,
      i === 0
        ? { type: 'skip', probeId: probe.id, at: date(0) }
        : {
            type: 'answer',
            probeId: probe.id,
            at: date(0),
            response: solutionResponse(probe.question),
          },
    )
  }
  expect(nextProbe(state)?.id).toMatch(/-extend$/)
  while (nextProbe(state)) {
    const probe = nextProbe(state)!
    state = updateDiagnosis(state, {
      type: 'answer',
      probeId: probe.id,
      at: date(0),
      response: solutionResponse(probe.question),
    })
  }
  expect(state.finished).toBe(true)
  expect(state.answers).toHaveLength(14)
  expect(diagnosisReports(state).filter((x) => x.status === 'favorable')).toHaveLength(3)
})

it('mantiene libres los objetivos, respeta preferencias y pospone por perfil', () => {
  const save = newProfile(),
    graph = learningGraph()
  const reports = progressFor(save, graph, { now: () => new Date(at(0)) })
  const route = personalizedRoute(save, graph, reports, '2026-12-01')
  expect(route.length).toBeGreaterThan(1)
  expect(new Set(route.map((choice) => choice.objective.world)).size).toBe(route.length)
  expect(route.some((choice) => choice.kind === 'new')).toBe(true)
  expect(readiness(graph.nodes.get('mission-final')!, reports).length).toBeGreaterThan(0)
  expect(worldProgress(graph, reports, 'numeros')).toMatchObject({ attained: 0, observed: 0 })
  const preferred = applyCommand(save, { type: 'select-world', world: 'datos', day: '2026-12-01' })
  const ranked = personalizedRoute(preferred, graph, reports, '2026-12-01')
  const chosen = ranked.find((entry) => entry.objective.world === 'datos')!
  expect(chosen).toBeDefined()
  const postponed = applyCommand(preferred, {
    type: 'defer-objective',
    objectiveId: chosen.objective.id,
    day: '2026-12-01',
  })
  expect(
    personalizedRoute(postponed, graph, reports, '2026-12-01').map((r) => r.objective.id),
  ).not.toContain(chosen.objective.id)
  expect(save.state.learning).toBeUndefined()
})

it('selecciona semillas nuevas sin cambiar una evaluación guardada ni otorgar premios de repaso', () => {
  const activity = activityFor('num-value')!
  const setup = { id: 'repaso', seed: 'repaso', difficulty: 'intermediate' as const }
  const starting = prepareReview(activity, setup, new Set())
  const other = prepareReview(
    activity,
    setup,
    new Set(starting.queue.map(({ question }) => question.fingerprint)),
  )
  expect(other).toEqual(startSession(activity, other.settings))
  expect(other.settings.purpose).toBe('review')
  let save = applyCommand(newProfile(), {
    type: 'start',
    activityId: activity.id,
    worldId: activity.worldId,
    state: other,
    day: '2026-12-01',
  })
  const q = other.queue[0]!
  const step = {
    type: 'step',
    sessionId: setup.id,
    event: {
      type: 'submit',
      revision: 0,
      presentationId: q.id,
      at: date(0),
      response: solutionResponse(q.question),
    },
    day: '2026-12-20',
  } as const
  save = applyCommand(save, step)
  expect(save.state.rewards).toEqual([])
  expect(applyCommand(save, { ...step, day: '2026-12-21' })).toBe(save)
  expect(indexEvidence(save.state.sessions).get(activity.objectiveId)?.[0]?.items[0]).toMatchObject(
    { independent: true, review: true },
  )
})

it('simula 128 trayectorias sintéticas, de doce sesiones cada una, sin dominio por asistencia o ejercicios fáciles', () => {
  for (let id = 0; id < 128; id++) {
    const r = seeded('trayectoria-' + id)
    const archetype = id % 8
    const timeline = Array.from({ length: 12 }, (_, index) => {
      const review = index >= 2
      const count = review ? 5 : 10
      const successes =
        archetype === 0
          ? r.integer(0, 2)
          : archetype === 1 || archetype === 2 || archetype === 3
            ? count
            : r.integer(0, count)
      return batch(index, index * 4, successes, count, {
        review,
        assisted: archetype === 2,
        difficulty: archetype === 3 ? 'beginner' : 'intermediate',
        duplicate: archetype === 4,
      })
    })
    const result = assessObjective(goal(), timeline, at(60))
    if ([0, 2, 3, 4].includes(archetype)) expect(result.historic).toBeNull()
    if (archetype === 1) expect(result.historic).toBe('retained')
    expect(result.evidence).toBeLessThanOrEqual(70)
  }
})
