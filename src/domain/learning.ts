import type { Difficulty, ExerciseKey } from './exercises'

export interface AssessmentPolicy {
  questions: number
  requiredIndependent: number
}
export const defaultPolicy = {
  questions: 10,
  requiredIndependent: 9,
} as const satisfies AssessmentPolicy

export interface Attempt {
  id: string
  presentationId: string
  sessionId: string
  topicId: string
  exercise: ExerciseKey
  mode: 'diagnostic' | 'assisted' | 'independent' | 'assessment' | 'review'
  submission: number
  hintsUsed: number
  correct: boolean
  misconceptionId?: string
  occurredAt: string
}

export function isIndependentSuccess(attempt: Attempt): boolean {
  return (
    attempt.mode !== 'assisted' &&
    attempt.submission === 1 &&
    attempt.hintsUsed === 0 &&
    attempt.correct
  )
}

export interface TopicProgress {
  topicId: string
  difficulty: Difficulty
  masteredAt?: string
  reviewAt?: string
}
export interface LearningEngine {
  recommend(
    history: readonly Attempt[],
    prerequisites: readonly string[],
    now: string,
  ): {
    topicId: string
    reason: 'reinforce' | 'review' | 'advance'
    difficulty: Difficulty
  }
  assess(attempts: readonly Attempt[], policy: AssessmentPolicy): TopicProgress
}
