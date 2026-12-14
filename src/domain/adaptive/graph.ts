export type Relationship = 'required' | 'reinforce' | 'complement'
export type Relation = { to: string; kind: Relationship }
export type ObjectiveNode = {
  id: string
  title: string
  world: string
  activity: string
  requiredInWorld: boolean
  relations: readonly Relation[]
  finite?: true
}
export interface ObjectiveGraph {
  nodes: ReadonlyMap<string, ObjectiveNode>
  activities: ReadonlyMap<string, string>
}

export function buildGraph(
  definitions: readonly ObjectiveNode[],
  activities: readonly { id: string; objectiveId: string }[],
): ObjectiveGraph {
  const nodes = new Map(definitions.map((node) => [node.id, node]))
  const activityMap = new Map(activities.map((activity) => [activity.id, activity.objectiveId]))
  if (nodes.size !== definitions.length || activityMap.size !== activities.length)
    throw new Error('Identificador duplicado')
  for (const objectiveId of activityMap.values()) {
    if (!nodes.has(objectiveId))
      throw new Error('Una actividad refiere a un objetivo desconocido: ' + objectiveId)
  }
  const visiting = new Set<string>(),
    done = new Set<string>()
  function visit(id: string) {
    if (visiting.has(id)) throw new Error('Ciclo de prerrequisitos en ' + id)
    if (done.has(id)) return
    visiting.add(id)
    const node = nodes.get(id)!
    if (activityMap.get(node.activity) !== id)
      throw new Error('El objetivo carece de una actividad alcanzable: ' + id)
    const targets = new Set<string>()
    for (const edge of node.relations) {
      if (!nodes.has(edge.to) || edge.to === id || targets.has(edge.to))
        throw new Error('Relación inválida en ' + id + ': ' + edge.to)
      targets.add(edge.to)
      if (edge.kind !== 'complement') visit(edge.to)
    }
    visiting.delete(id)
    done.add(id)
  }
  for (const id of nodes.keys()) visit(id)
  return { nodes, activities: activityMap }
}
