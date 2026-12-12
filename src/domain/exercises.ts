export type Difficulty = 'beginner' | 'easy' | 'intermediate' | 'hard' | 'master'
export type ExactValue =
  | { kind: 'fraction'; numerator: number; denominator: number }
  | { kind: 'mxn'; centavos: number }
  | { kind: 'decimal'; coefficient: number; scale: number }

export interface ExerciseKey {
  activityId: string
  generatorVersion: string
  seed: string
  difficulty: Difficulty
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
export interface ExerciseGenerator<Task, Answer> {
  generate(key: Readonly<ExerciseKey>): {
    task: Task
    hints: readonly string[]
    choices?: readonly Choice<Answer>[]
  }
}
export interface Validator<Task, Answer> {
  validate(task: Task, answer: Answer): Feedback
}
