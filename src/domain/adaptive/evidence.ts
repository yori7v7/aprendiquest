import { evidenceKey } from '../education/question'
import type { Difficulty } from '../exercises'
import type { LocalSave, StoredSession } from '../game/types'

export type Evidence = {
  objectiveId: string
  activityId: string
  sessionId: string
  fingerprint: string
  difficulty: Difficulty
  form: string
  at: number
  correctFirst: boolean
  assisted: boolean
  corrected: boolean
  independent: boolean
  review: boolean
  transfer: boolean
}
export type EvidenceRound = {
  sessionId: string
  difficulty: Difficulty
  at: number
  items: Evidence[]
  count: number
  complete: boolean
  review: boolean
  assessment: boolean
}
export type EvidenceIndex = Map<string, EvidenceRound[]>
type Transfer = (activityId: string, operands: readonly number[]) => string | undefined

function forSession(entry: StoredSession, transfer: Transfer) {
  const { state } = entry
  const byPresentation = new Map<
    string,
    { first: (typeof state.attempts)[number]; corrected: boolean }
  >()
  const seen = new Set<string>()
  for (const attempt of state.attempts) {
    if (seen.has(attempt.id) || attempt.sessionId !== state.settings.id) continue
    seen.add(attempt.id)
    const old = byPresentation.get(attempt.presentationId)
    if (!old && attempt.submission === 1) {
      byPresentation.set(attempt.presentationId, { first: attempt, corrected: false })
    } else if (old && attempt.correct && !old.first.correct) old.corrected = true
  }
  const objectives = new Map<string, Evidence[]>()
  for (const presentation of state.queue) {
    const attempt = byPresentation.get(presentation.id)
    const q = presentation.question
    if (
      !attempt ||
      q.objectiveId !== attempt.first.objectiveId ||
      JSON.stringify(q.key) !== JSON.stringify(attempt.first.exercise)
    )
      continue
    const at = Date.parse(attempt.first.occurredAt)
    if (!Number.isFinite(at)) continue
    const record: Evidence = {
      objectiveId: q.objectiveId,
      activityId: entry.activityId,
      sessionId: state.settings.id,
      fingerprint: evidenceKey(q),
      difficulty: q.key.difficulty,
      form: q.response.kind + '/' + (q.model?.kind ?? 'texto'),
      at,
      correctFirst: attempt.first.correct,
      assisted: attempt.first.hintsUsed > 0,
      corrected: attempt.corrected,
      independent: state.settings.mode === 'assessment' && attempt.first.hintsUsed === 0,
      review: state.settings.purpose === 'review',
      transfer: false,
    }
    const append = (item: Evidence) => {
      const items = objectives.get(item.objectiveId) ?? []
      items.push(item)
      objectives.set(item.objectiveId, items)
    }
    append(record)
    const related = transfer(entry.activityId, q.operands)
    if (related && related !== record.objectiveId)
      append({ ...record, objectiveId: related, transfer: true })
  }
  return [...objectives].map(([objectiveId, items]) => ({
    objectiveId,
    round: {
      sessionId: state.settings.id,
      difficulty: state.settings.difficulty,
      at: Math.max(...items.map((item) => item.at)),
      items,
      count: state.queue.length,
      complete: entry.status === 'complete',
      review: state.settings.purpose === 'review',
      assessment: state.settings.mode === 'assessment',
    } satisfies EvidenceRound,
  }))
}

export function indexEvidence(
  sessions: LocalSave['state']['sessions'],
  transfer: Transfer = () => undefined,
): EvidenceIndex {
  const indexed: EvidenceIndex = new Map()
  const sessionIds = new Set<string>()
  for (const entry of sessions) {
    const id = entry.state.settings.id
    if (sessionIds.has(id)) continue
    sessionIds.add(id)
    for (const { objectiveId, round } of forSession(entry, transfer)) {
      const rounds = indexed.get(objectiveId) ?? []
      rounds.push(round)
      indexed.set(objectiveId, rounds)
    }
  }
  for (const rounds of indexed.values()) rounds.sort((a, b) => a.at - b.at)
  return indexed
}

export function distinct(items: readonly Evidence[]) {
  const fingerprints = new Map<string, Evidence>()
  for (const item of items) {
    const old = fingerprints.get(item.fingerprint)
    if (!old || (!old.independent && item.independent)) fingerprints.set(item.fingerprint, item)
  }
  return [...fingerprints.values()]
}
