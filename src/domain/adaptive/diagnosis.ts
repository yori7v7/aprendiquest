import { generate, type ActivityDefinition } from '../education/generator'
import { evaluate, type Question } from '../education/question'
import { seeded, shuffle } from '../education/random'

export interface SampleFamily {
  world: string
  initial: ActivityDefinition
  support: ActivityDefinition
  extension: ActivityDefinition
}
export interface Probe {
  id: string
  world: string
  question: Question
}
export interface Sample {
  initial: Probe
  support: Probe
  extension: Probe
}
export interface DiagnosisPlan {
  id: string
  seed: string
  version: 1
  additional: number
  samples: readonly Sample[]
}
export interface Observation {
  probeId: string
  result: 'positive' | 'difficulty' | 'skipped'
  at: string
  response?: unknown
}
export interface Diagnosis {
  plan: DiagnosisPlan
  answers: readonly Observation[]
  finished: boolean
}
export type DiagnosticMove =
  | { type: 'answer'; probeId: string; response: unknown; at: string }
  | { type: 'skip'; probeId: string; at: string }
  | { type: 'finish'; revision: number }

export function planDiagnosis(
  id: string,
  seed: string,
  families: readonly SampleFamily[],
  extra = 3,
): DiagnosisPlan {
  if (
    !id ||
    !seed ||
    !Number.isInteger(extra) ||
    extra < 0 ||
    extra > families.length ||
    new Set(families.map((family) => family.world)).size !== families.length
  )
    throw new Error('Muestra diagnóstica inválida')
  const order = shuffle(families, seeded(seed + '|diagnostic-v1'))
  return {
    id,
    seed,
    version: 1,
    additional: extra,
    samples: order.map(({ world, initial, support, extension }) => {
      const probe = (
        category: string,
        activity: ActivityDefinition,
        difficulty: Question['key']['difficulty'],
      ): Probe => {
        const id = world + '-' + category
        return { id, world, question: generate(activity, difficulty, seed + '|' + id) }
      }
      return {
        initial: probe('sample', initial, 'easy'),
        support: probe('support', support, 'beginner'),
        extension: probe('extend', extension, 'intermediate'),
      }
    }),
  }
}

export function nextProbe(diagnosis: Diagnosis): Probe | undefined {
  if (diagnosis.finished) return
  const answers = new Map(diagnosis.answers.map((entry) => [entry.probeId, entry.result]))
  const first = diagnosis.plan.samples.find(({ initial }) => !answers.has(initial.id))
  if (first) return first.initial
  const choices = diagnosis.plan.samples
    .flatMap(({ initial, support, extension }) => {
      const result = answers.get(initial.id)
      if (result === 'difficulty') return [{ rank: 0, probe: support }]
      if (result === 'positive') return [{ rank: 1, probe: extension }]
      return []
    })
    .sort((a, b) => a.rank - b.rank)
    .slice(0, diagnosis.plan.additional)
  return choices.find(({ probe }) => !answers.has(probe.id))?.probe
}

export function updateDiagnosis(diagnosis: Diagnosis, move: DiagnosticMove): Diagnosis {
  if (diagnosis.finished) return diagnosis
  if (move.type === 'finish')
    return move.revision === diagnosis.answers.length ? { ...diagnosis, finished: true } : diagnosis
  const probe = nextProbe(diagnosis)
  if (probe?.id !== move.probeId || !Number.isFinite(Date.parse(move.at))) return diagnosis
  const result = evaluate(probe.question, move.type === 'answer' ? move.response : null)
  if (move.type === 'answer' && result.status !== 'correct' && result.status !== 'incorrect')
    return diagnosis
  const entry: Observation =
    move.type === 'skip'
      ? { probeId: move.probeId, result: 'skipped', at: move.at }
      : {
          probeId: move.probeId,
          result: result.status === 'correct' ? 'positive' : 'difficulty',
          at: move.at,
          response: move.response,
        }
  const updated = { ...diagnosis, answers: [...diagnosis.answers, entry] }
  return nextProbe(updated) ? updated : { ...updated, finished: true }
}

type DiagnosticStatus = 'favorable' | 'difficulty' | 'insufficient' | 'unseen'
export function diagnosisReports(diagnosis: Diagnosis) {
  const answers = new Map(diagnosis.answers.map((value) => [value.probeId, value]))
  return diagnosis.plan.samples.map((sample) => {
    const entries = [sample.initial, sample.support, sample.extension].flatMap((probe) => {
      const value = answers.get(probe.id)
      return value ? [{ probe, value }] : []
    })
    const positive = entries.filter(({ value }) => value.result === 'positive').length
    const difficulty = entries.filter(({ value }) => value.result === 'difficulty').length
    const status: DiagnosticStatus =
      positive >= 2
        ? 'favorable'
        : difficulty >= 2
          ? 'difficulty'
          : entries.length
            ? 'insufficient'
            : 'unseen'
    return { world: sample.initial.world, status, entries, positive, difficulty }
  })
}
