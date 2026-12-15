import { evidenceKey } from '../education/question'
import type { ActivityDefinition } from '../education/generator'
import { freshSession, type Session, type SessionSettings } from '../education/session'

export function prepareReview(
  activity: ActivityDefinition,
  settings: Pick<SessionSettings, 'id' | 'seed' | 'difficulty'>,
  known: ReadonlySet<string>,
): Session {
  const fixed = { ...settings, mode: 'assessment' as const, purpose: 'review' as const, count: 5 }
  let best: Session | undefined
  let novelty = -1
  for (let i = 0; i < 8; i++) {
    const session = freshSession(activity, {
      ...fixed,
      seed: i === 0 ? settings.seed : settings.seed + '-r' + i,
    })
    const score = session.queue.filter(({ question }) => !known.has(evidenceKey(question))).length
    if (score > novelty) {
      best = session
      novelty = score
    }
    if (novelty === fixed.count) break
  }
  return best!
}
export function reviewAfter(at: number, index: number, intervals: readonly [number, ...number[]]) {
  const delay = intervals[Math.min(index, intervals.length - 1)]!
  return at + delay * 86_400_000
}
