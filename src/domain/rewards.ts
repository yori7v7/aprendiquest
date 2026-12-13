import type { Attempt, TopicProgress } from './learning'

export interface Reward {
  idempotencyKey: string
  evidenceId: string
  kind: 'xp' | 'stars' | 'coins' | 'unlock' | 'achievement' | 'eligibility'
  amount: number
  itemId?: string
}
export interface RewardPolicy {
  propose(attempt: Attempt, progress: TopicProgress, prior: readonly Reward[]): readonly Reward[]
}
