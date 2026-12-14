import { activities, activityFor } from './activities'
import { lessons, lessonFor } from './lessons'
import { buildGraph, type ObjectiveNode, type Relation } from '../domain/adaptive/graph'
import { planDiagnosis, type SampleFamily } from '../domain/adaptive/diagnosis'

const required: Readonly<Record<string, readonly string[]>> = {
  'sum-vertical': ['num-value', 'sum-single'],
  'res-vertical': ['num-value', 'res-single'],
  'sum-context': ['sum-meaning'],
  'res-context': ['res-meaning'],
  'div-exact': ['div-share', 'mul-table'],
  'frac-equiv': ['frac-parts', 'mul-table', 'div-exact'],
  'frac-unlike': ['frac-equiv', 'frac-like'],
  'dec-vertical': ['dec-place', 'dec-add', 'dec-subtract'],
  'dec-market': ['dec-add', 'dec-subtract'],
  'med-area-perimeter': ['med-fence', 'med-tiles', 'mul-array'],
  'data-bars': ['data-table'],
  'geo-fold': ['geo-net'],
  'mission-final': [
    'div-remainder',
    'dec-market',
    'med-area-perimeter',
    'time-route',
    'frac-whole',
    'data-conclude',
  ],
}
const complementary: Readonly<Record<string, readonly string[]>> = {
  'frac-line': ['dec-line'],
  'dec-line': ['frac-line'],
  'data-mode': ['data-ties'],
  'num-value': ['digit-value'],
  'digit-value': ['num-value'],
}
const pilotSupport: Readonly<Record<string, string>> = {
  add: 'sum-meaning',
  subtract: 'res-meaning',
  times: 'mul-groups',
  share: 'div-share',
  'model-fraction': 'frac-meaning',
  parts: 'frac-parts',
  'read-natural': 'num-read',
  'compare-decimal': 'dec-place',
  change: 'dec-subtract',
}
const getDefinitions = (): ObjectiveNode[] => {
  const primary = new Map<string, (typeof activities)[number]>()
  for (const activity of activities) {
    if (!primary.has(activity.objectiveId) || activity.id === activity.objectiveId)
      primary.set(activity.objectiveId, activity)
  }
  return [...primary.values()].map((activity) => {
    const lesson = lessonFor(activity.id)
    const id = activity.objectiveId
    const exact = required[id] ?? []
    const recommended = lesson?.prerequisites ?? (pilotSupport[id] ? [pilotSupport[id]] : [])
    const edges = new Map<string, Relation>()
    for (const to of exact) edges.set(to, { to, kind: 'required' })
    for (const to of recommended) if (!edges.has(to)) edges.set(to, { to, kind: 'reinforce' })
    for (const to of complementary[id] ?? [])
      if (!edges.has(to)) edges.set(to, { to, kind: 'complement' })
    return {
      id,
      title: activity.title,
      world: activity.worldId,
      activity: activity.id,
      requiredInWorld: lesson?.role === 'grade',
      relations: [...edges.values()],
      ...(id === 'dec-tenths' ? { finite: true as const } : {}),
    }
  })
}
function makeGraph() {
  return buildGraph(getDefinitions(), activities)
}
let graph: ReturnType<typeof makeGraph> | undefined
export const learningGraph = () => (graph ??= makeGraph())

// La transferencia describe el paso que realmente pide la misión.
export function transferTarget(activityId: string, operands: readonly number[]) {
  if (!activityId.startsWith('mission-')) return undefined
  switch (operands[0]) {
    case 0:
      return 'div-remainder'
    case 1:
      return undefined // Algunos subtotales usan multiplicación en centavos como ampliación.
    case 2:
      return 'med-area-perimeter'
    case 3:
      return 'time-route'
    case 4:
      return activityId === 'mission-final' ? 'frac-whole' : undefined
  }
}
const probes = [
  ['numeros', 'num-value', 'num-groups', 'num-line'],
  ['sumas', 'sum-context', 'sum-plain', 'sum-integrated'],
  ['restas', 'res-context', 'res-plain', 'res-integrated'],
  ['multiplicacion', 'mul-array', 'mul-groups', 'mul-digit'],
  ['divisiones', 'div-exact', 'div-share', 'div-remainder'],
  ['fracciones', 'frac-parts', 'frac-meaning', 'frac-whole'],
  ['decimales', 'dec-place', 'dec-tenths', 'dec-add'],
  ['geometria', 'geo-quad', 'geo-angles', 'geo-diagonal'],
  ['medidas', 'med-tiles', 'med-surface', 'med-perimeter'],
  ['tiempo', 'time-duration', 'time-read', 'time-midnight'],
  ['datos', 'data-count', 'data-table', 'data-mode'],
] as const
export function diagnosticPlan(id: string, seed: string) {
  const activity = (key: string) => {
    const found = activityFor(key)
    if (!found) throw new Error('Falta la actividad diagnóstica ' + key)
    return found
  }
  const families: SampleFamily[] = probes.map(([world, initial, support, extension]) => ({
    world,
    initial: activity(initial),
    support: activity(support),
    extension: activity(extension),
  }))
  return planDiagnosis(id, seed, families)
}
export const worldsRequired = (world: string) =>
  lessons
    .filter((lesson) => lesson.worldId === world && lesson.role === 'grade')
    .map((lesson) => lesson.id)
