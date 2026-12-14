import type { LocalSave } from '../game/types'
import { diagnosisReports } from './diagnosis'
import { indexEvidence } from './evidence'
import { assessObjective, type ObjectiveReport } from './mastery'
import type { ObjectiveGraph, ObjectiveNode } from './graph'
import { adaptivePolicy, type AdaptivePolicy, type LearningClock } from './policy'

export type Recommendation = {
  objective: ObjectiveNode
  kind: 'resume' | 'support' | 'review' | 'prepare' | 'new' | 'practice'
  reason: string
}
type ReportMap = ReadonlyMap<string, ObjectiveReport>

export function progressFor(
  save: LocalSave,
  graph: ObjectiveGraph,
  clock: LearningClock,
  transfer?: Parameters<typeof indexEvidence>[1],
  policy: AdaptivePolicy = adaptivePolicy,
) {
  const evidence = indexEvidence(save.state.sessions, transfer)
  const now = clock.now().getTime()
  return new Map(
    [...graph.nodes].map(([id, node]) => [
      id,
      assessObjective(node, evidence.get(id) ?? [], now, policy),
    ]),
  )
}
export const readiness = (node: ObjectiveNode, reports: ReportMap) =>
  node.relations
    .filter((edge) => edge.kind === 'required')
    .map((edge) => edge.to)
    .filter((id) => {
      const report = reports.get(id)
      return !report || !(report.historic || (report.independent >= 2 && !report.needsSupport))
    })

export function worldProgress(graph: ObjectiveGraph, reports: ReportMap, world: string) {
  const objectives = [...graph.nodes.values()].filter(
    (node) => node.world === world && node.requiredInWorld,
  )
  return {
    required: objectives.length,
    observed: objectives.filter(({ id }) => (reports.get(id)?.evidence ?? 0) > 0).length,
    attained: objectives.filter(({ id }) =>
      ['demonstrated', 'retained'].includes(reports.get(id)?.stage ?? ''),
    ).length,
  }
}

export function personalizedRoute(
  save: LocalSave,
  graph: ObjectiveGraph,
  reports: ReportMap,
  day: string,
  world?: string,
) {
  const { learning } = save.state
  const latest = learning?.diagnoses.filter((item) => item.finished).at(-1)
  const diagnosis = latest ? diagnosisReports(latest) : []
  const difficultyHints = new Set(
    diagnosis
      .filter((item) => item.status === 'difficulty')
      .flatMap((item) =>
        item.entries
          .filter(({ value }) => value.result === 'difficulty')
          .map(({ probe }) => probe.question.objectiveId),
      ),
  )
  const lastByWorld = new Map<string, number>()
  save.state.sessions.forEach(({ worldId }, i) => lastByWorld.set(worldId, i))
  const result: Recommendation[] = []
  const consider = (node: ObjectiveNode, kind: Recommendation['kind'], reason: string) => {
    if (kind !== 'resume' && (learning?.deferred[node.id] ?? '') > day) return
    result.push({ objective: node, kind, reason })
  }
  const active = save.state.sessions.filter((session) => session.status === 'active')
  for (const session of active) {
    const objective = graph.activities.get(session.activityId)
    const node = objective === undefined ? undefined : graph.nodes.get(objective)
    if (node)
      consider(
        { ...node, activity: session.activityId },
        'resume',
        'Continúa desde la última respuesta que guardaste.',
      )
  }
  for (const [id, node] of graph.nodes) {
    const report = reports.get(id)!
    if (report.needsSupport || (!report.evidence && difficultyHints.has(id))) {
      consider(node, 'support', 'Veamos este tema con una explicación y práctica más pausada.')
      const candidate = node.relations
        .filter(({ kind }) => kind !== 'complement')
        .map(({ to }) => graph.nodes.get(to)!)
        .find((related) => (reports.get(related.id)?.independent ?? 0) < 2)
      if (candidate)
        consider(
          candidate,
          'support',
          'Este repaso puede ayudarte con ' + node.title.toLocaleLowerCase('es-MX') + '.',
        )
    } else if (report.due) {
      consider(node, 'review', 'Hace algunos días practicaste este tema. Veamos qué recuerdas.')
    } else if (report.evidence === 0 && node.requiredInWorld) {
      const missing = readiness(node, reports)
      if (!missing.length) consider(node, 'new', 'Explora una idea nueva con un ejemplo guiado.')
      else {
        const preparing = missing
          .map((prior) => graph.nodes.get(prior)!)
          .find((prior) => !readiness(prior, reports).length)
        if (preparing)
          consider(
            preparing,
            'prepare',
            'Puedes preparar el camino hacia ' + node.title.toLocaleLowerCase('es-MX') + '.',
          )
      }
    } else if (report.evidence > 0 && !report.historic && node.requiredInWorld) {
      consider(node, 'practice', report.difficulty.reason)
    }
  }
  const order: Recommendation['kind'][] = [
    'resume',
    'review',
    'support',
    'new',
    'prepare',
    'practice',
  ]
  const interest = learning?.world
  const sorted = result
    .filter((candidate) => !world || candidate.objective.world === world)
    .sort(
      (a, b) =>
        order.indexOf(a.kind) - order.indexOf(b.kind) ||
        Number(b.objective.world === interest) - Number(a.objective.world === interest) ||
        (lastByWorld.get(a.objective.world) ?? -1) - (lastByWorld.get(b.objective.world) ?? -1),
    )
  const choices: Recommendation[] = []
  function add(candidates: readonly Recommendation[], limit: number) {
    for (const candidate of candidates) {
      if (choices.length >= limit) break
      if (!choices.some((old) => old.objective.world === candidate.objective.world))
        choices.push(candidate)
    }
  }
  add(
    sorted.filter((candidate) => candidate.kind === 'resume'),
    1,
  )
  add(
    sorted.filter((candidate) => candidate.kind === 'review' || candidate.kind === 'support'),
    2,
  )
  add(
    sorted.filter((candidate) => candidate.kind === 'new' || candidate.kind === 'prepare'),
    3,
  )
  add(sorted, 3)
  return choices
}
