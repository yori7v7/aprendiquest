import { indexEvidence, type Evidence } from './evidence'
import { personalizedRoute, progressFor, worldProgress } from './route'
import { adaptivePolicy, type LearningClock } from './policy'
import type { ObjectiveGraph } from './graph'
import type { Stage } from './mastery'
import { lastSevenDays, localDay } from '../game/dates'
import type { LocalSave } from '../game/types'

export function participation(items: readonly Evidence[]) {
  const exercises = new Map<string, { first: Evidence; success: number }>()
  for (const item of items) {
    const key = JSON.stringify([item.objectiveId, item.fingerprint])
    const success =
      !item.correctFirst && !item.corrected
        ? 0
        : item.independent && item.correctFirst && !item.assisted
          ? 3
          : item.assisted || item.corrected
            ? 2
            : 1
    const previous = exercises.get(key)
    if (!previous) exercises.set(key, { first: item, success })
    else {
      if (item.at < previous.first.at) previous.first = item
      previous.success = Math.max(previous.success, success)
    }
  }
  const results = [...exercises.values()]
  return {
    answered: results.length,
    first: results.filter(({ first }) => first.correctFirst).length,
    solved: results.filter(({ success }) => success > 0).length,
    independent: results.filter(({ success }) => success === 3).length,
    assisted: results.filter(({ success }) => success === 2).length,
    free: results.filter(({ success }) => success === 1).length,
  }
}

export function companionReport(
  save: LocalSave,
  graph: ObjectiveGraph,
  clock: LearningClock,
  lessonId: (activityId: string) => string | undefined,
  transfer: Parameters<typeof indexEvidence>[1],
  world?: string,
) {
  const now = clock.now()
  const day = localDay(now)
  const published = save.state.sessions.filter(
    (record) => record.state.settings.mode !== 'assessment' || record.status === 'complete',
  )
  const scoped = published.filter((record) => !world || record.worldId === world)
  const evidence = indexEvidence(scoped)
  const stats = participation(
    [...evidence.values()].flatMap((rounds) => rounds.flatMap(({ items }) => items)),
  )
  const practiced = new Set<string>()
  const completed = new Set<string>()
  const recordsById = new Map(scoped.map((record) => [record.state.settings.id, record]))
  const rounds = [...evidence.values()].flat()
  for (const round of rounds) {
    const lesson = lessonId(recordsById.get(round.sessionId)!.activityId)
    if (!lesson) continue
    practiced.add(lesson)
    if (round.complete) completed.add(lesson)
  }

  const reportSave = { ...save, state: { ...save.state, sessions: published } }
  const reports = progressFor(reportSave, graph, { now: () => now }, transfer)
  const objectives = [...graph.nodes.values()]
    .filter((node) => !world || node.world === world)
    .map((node) => ({
      node,
      report: reports.get(node.id)!,
      showDifficulty:
        new Set(
          (evidence.get(node.id) ?? [])
            .filter((round) => round.complete)
            .flatMap(({ items }) => items.map(({ fingerprint }) => fingerprint)),
        ).size >= adaptivePolicy.minBatch,
    }))
  const stages: Record<Stage, number> = {
    discover: 0,
    exploring: 0,
    learning: 0,
    consolidating: 0,
    demonstrated: 0,
    retained: 0,
  }
  for (const { report } of objectives) stages[report.stage]++

  const dates = new Map<string, number>()
  for (const round of rounds) {
    dates.set(round.sessionId, Math.max(dates.get(round.sessionId) ?? round.at, round.at))
  }
  const recent = [...dates]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, at]) => {
      const record = recordsById.get(id)!
      return {
        id,
        at,
        activity: record.activityId,
        status: record.status,
        mode: record.state.settings.mode,
      }
    })
  const days = new Set(save.state.days)
  return {
    ...stats,
    practiced: practiced.size,
    completed: completed.size,
    days: days.size,
    week: lastSevenDays(day).filter((date) => days.has(date)).length,
    objectives,
    stages,
    due: objectives.filter(({ report }) => report.due).length,
    recommendations: personalizedRoute(reportSave, graph, reports, day, world),
    recent,
    coverage: (worldId: string) => worldProgress(graph, reports, worldId),
  }
}
