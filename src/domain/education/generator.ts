import type { Difficulty, ExerciseKey } from '../exercises'
import { seeded, shuffle, type RandomSource } from './random'
import { verifyQuestion, type Option, type Question } from './question'

export const difficulties = ['beginner', 'easy', 'intermediate', 'hard', 'master'] as const
export const difficultyLabels: Record<Difficulty, string> = {
  beginner: 'Principiante',
  easy: 'Fácil',
  intermediate: 'Intermedio',
  hard: 'Difícil',
  master: 'Maestro',
}

export interface GenerationContext {
  level: 0 | 1 | 2 | 3 | 4
  random: RandomSource
  seed?: string
  choicePosition?: number
}
export type DraftQuestion = Omit<
  Question,
  'key' | 'objectiveId' | 'fingerprint' | 'rewardScope'
> & {
  fingerprintOperands?: readonly number[]
}
export interface ActivityDefinition {
  id: string
  version: string
  title: string
  objectiveId: string
  rewardScope?: string
  sequenceLength?: number
  objective: string
  build(context: GenerationContext): DraftQuestion
}

export function generate(
  activity: ActivityDefinition,
  difficulty: Difficulty,
  seed: string,
  choicePosition?: number,
  random: RandomSource = seeded(JSON.stringify([activity.id, activity.version, difficulty, seed])),
): Question {
  const level = difficulties.indexOf(difficulty) as GenerationContext['level']
  if (!difficulties.includes(difficulty)) throw new RangeError('Nivel desconocido')
  const { fingerprintOperands, ...draft } = activity.build({
    level,
    random,
    seed,
    ...(choicePosition === undefined ? {} : { choicePosition }),
  })
  const question = {
    ...draft,
    key: {
      activityId: activity.id,
      generatorVersion: activity.version,
      difficulty,
      seed,
      ...(choicePosition === undefined ? {} : { choicePosition }),
    } satisfies ExerciseKey,
    objectiveId: activity.objectiveId,
    fingerprint: JSON.stringify([
      activity.rewardScope ?? activity.id,
      fingerprintOperands ?? draft.operands,
    ]),
    ...(activity.rewardScope ? { rewardScope: activity.rewardScope } : {}),
  }
  verifyQuestion(question)
  return question
}

export function replay(activity: ActivityDefinition, key: Readonly<ExerciseKey>): Question {
  if (key.activityId !== activity.id || key.generatorVersion !== activity.version)
    throw new Error('El tipo o la versión del generador no coinciden.')
  return generate(activity, key.difficulty, key.seed, key.choicePosition)
}

type Distractor = { value: number; id: string; message: string }
export function choice(
  answer: number,
  variants: readonly Distractor[],
  context: GenerationContext,
) {
  const used = new Set([answer])
  const incorrect: Option[] = []
  for (const variant of variants) {
    if (!Number.isSafeInteger(variant.value) || variant.value < 0 || used.has(variant.value))
      continue
    used.add(variant.value)
    incorrect.push({
      id: 'v' + variant.value,
      value: String(variant.value),
      label: String(variant.value),
      misconceptionId: variant.id,
      message: variant.message,
    })
    if (incorrect.length === 3) break
  }
  if (incorrect.length !== 3) throw new Error('Se requieren tres distractores distintos')
  const correctId = 'v' + answer
  const options = shuffle(incorrect, context.random)
  const correct = { id: correctId, value: String(answer), label: String(answer) }
  const position = context.choicePosition ?? context.random.integer(0, 3)
  if (!Number.isInteger(position) || position < 0 || position > 3)
    throw new RangeError('Posición inválida')
  options.splice(position, 0, correct)
  return { kind: 'choice', correctId, options } as const
}
