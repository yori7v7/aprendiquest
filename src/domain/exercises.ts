export type Difficulty = 'beginner' | 'easy' | 'intermediate' | 'hard' | 'master'
export interface ExerciseKey {
  activityId: string
  generatorVersion: string
  seed: string
  difficulty: Difficulty
  choicePosition?: number
}
export interface Feedback {
  correct: boolean
  explanation: readonly string[]
  misconceptionId?: string
}
export interface Choice<Answer> {
  id: string
  value: Answer
  misconceptionId?: string
}
