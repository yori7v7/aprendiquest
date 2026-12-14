import type { Difficulty } from '../exercises'
import { defaultPolicy } from '../learning'

export const dayMs = 86_400_000
export const ranks: readonly Difficulty[] = ['beginner', 'easy', 'intermediate', 'hard', 'master']
export const rank = (value: Difficulty) => ranks.indexOf(value)
export interface AdaptivePolicy {
  window: number
  minBatch: number
  advanceRatio: number
  independentToAdvance: number
  errorsToStepDown: number
  assessmentCount: number
  assessmentPass: number
  confirmationCount: number
  confirmationPass: number
  unseenToConfirm: number
  minimumQualification: Difficulty
  intervals: readonly [number, ...number[]]
}
export const adaptivePolicy: AdaptivePolicy = {
  window: 6,
  minBatch: 4,
  advanceRatio: 0.8,
  independentToAdvance: 2,
  errorsToStepDown: 3,
  assessmentCount: defaultPolicy.questions,
  assessmentPass: defaultPolicy.requiredIndependent,
  confirmationCount: 5,
  confirmationPass: 4,
  unseenToConfirm: 3,
  minimumQualification: 'intermediate',
  intervals: [1, 3, 7, 14, 30, 60],
}
export interface LearningClock {
  now(): Date
}
export const systemClock: LearningClock = { now: () => new Date() }
