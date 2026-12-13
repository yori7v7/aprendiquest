import type { GameState } from './types'

export function objectiveProgress(state: GameState) {
  const totals = new Map<string, { attempts: number; first: number; solved: Set<string> }>()
  for (const session of state.sessions) {
    for (const attempt of session.state.attempts) {
      const total = totals.get(attempt.objectiveId) ?? {
        attempts: 0,
        first: 0,
        solved: new Set<string>(),
      }
      total.attempts++
      if (attempt.correct) {
        total.solved.add(attempt.presentationId)
        if (attempt.submission === 1) total.first++
      }
      totals.set(attempt.objectiveId, total)
    }
  }
  return Array.from(totals, ([objectiveId, total]) => ({
    objectiveId,
    attempts: total.attempts,
    first: total.first,
    solved: total.solved.size,
  }))
}
