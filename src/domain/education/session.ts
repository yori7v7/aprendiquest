import type { Difficulty } from '../exercises'
import { isIndependentSuccess, type Attempt } from '../learning'
import { generate, type ActivityDefinition } from './generator'
import { evidenceKey, evaluate, type Outcome, type Question } from './question'
import { seeded, shuffle } from './random'

export type Mode = 'practice' | 'assessment'
export interface SessionSettings {
  id: string
  seed: string
  mode: Mode
  purpose?: 'review'
  difficulty: Difficulty
  count: number
}
export interface Presentation {
  id: string
  question: Question
}
type Scored = Extract<Outcome, { feedback: unknown }>
export interface RecordedAttempt extends Attempt {
  objectiveId: string
  response: unknown
  outcome: Scored
}
export interface Session {
  settings: Readonly<SessionSettings>
  queue: readonly Presentation[]
  index: number
  stage: 'answer' | 'feedback' | 'complete'
  revision: number
  hints: number
  attempts: readonly RecordedAttempt[]
  outcome?: Outcome
}
export type SessionEvent = { presentationId: string; revision: number } & (
  { type: 'hint' | 'retry' | 'next' } | { type: 'submit'; response: unknown; at: string }
)

export function startSession(activity: ActivityDefinition, settings: SessionSettings): Session {
  const { id, seed, difficulty, count } = settings
  if (settings.purpose === 'review' && (settings.mode !== 'assessment' || count !== 5))
    throw new RangeError('Un repaso independiente contiene cinco ejercicios.')
  if (!id || !Number.isInteger(count) || count < 1 || count > 10)
    throw new RangeError('La sesión admite de 1 a 10 ejercicios.')
  const random = seeded(seed + '|positions')
  const positions = shuffle(
    Array.from({ length: count }, (_, i) => i % 4),
    random,
  )
  // Rota qué posiciones reciben el sobrante en sesiones cuyo tamaño no es múltiplo de cuatro.
  const rotation = random.integer(0, 3)
  const used = new Set<string>()
  let draw = 0
  const build = (position: number, index: number) => ({
    id: id + ':' + index,
    question: generate(
      activity,
      difficulty,
      JSON.stringify([seed, draw++]),
      (position + rotation) % 4,
    ),
  })
  const queue = activity.sequenceLength
    ? sequentialQueue(positions, activity.sequenceLength, build)
    : positions.map((position, index) => {
        for (let tries = 0; tries < 256; tries++) {
          const presentation = build(position, index)
          const fingerprint = presentation.question.fingerprint
          if (used.has(fingerprint)) continue
          used.add(fingerprint)
          return presentation
        }
        throw new Error('No hay suficientes ejercicios distintos para esta sesión.')
      })
  return {
    settings: { ...settings },
    queue,
    index: 0,
    stage: 'answer',
    revision: 0,
    hints: 0,
    attempts: [],
  }
}

// Para una sesión nueva se guarda la semilla elegida. La restauración reproduce
// exactamente esa semilla con startSession, también en respaldos anteriores.
export function freshSession(activity: ActivityDefinition, settings: SessionSettings) {
  for (let draw = 0; draw < 64; draw++) {
    const seed = draw ? settings.seed.slice(0, 60) + '-v' + draw : settings.seed
    const session = startSession(activity, { ...settings, seed })
    if (new Set(session.queue.map(({ question }) => evidenceKey(question))).size === settings.count)
      return session
  }
  throw new Error('No se pudo formar una sesión con ejercicios distintos.')
}

function sequentialQueue(
  positions: readonly number[],
  partSize: number,
  build: (position: number, index: number) => Presentation,
) {
  if (!Number.isSafeInteger(partSize) || partSize < 1 || positions.length % partSize !== 0)
    throw new RangeError('La misión debe contener etapas completas.')
  const queue: Presentation[] = []
  const used = new Set<string>()
  for (let i = 0; i < positions.length; i += partSize) {
    let accepted = false
    for (let tries = 0; tries < 256; tries++) {
      const group = positions.slice(i, i + partSize).map((position, j) => build(position, i + j))
      const fingerprints = new Set(group.map((entry) => entry.question.fingerprint))
      if (
        fingerprints.size !== partSize ||
        [...fingerprints].some((fingerprint) => used.has(fingerprint))
      )
        continue
      for (const fingerprint of fingerprints) used.add(fingerprint)
      queue.push(...group)
      accepted = true
      break
    }
    if (!accepted) throw new Error('No hay etapas distintas suficientes para esta misión.')
  }
  return queue
}

export const current = (session: Session) => session.queue[session.index]!

export function transition(session: Session, event: SessionEvent): Session {
  const presentation = current(session)
  if (
    session.stage === 'complete' ||
    event.presentationId !== presentation.id ||
    event.revision !== session.revision
  )
    return session
  const revision = session.revision + 1
  const base = { ...session }
  delete base.outcome
  switch (event.type) {
    case 'hint':
      return session.settings.mode === 'practice' &&
        session.stage === 'answer' &&
        session.hints < presentation.question.hints.length
        ? { ...base, revision, hints: session.hints + 1 }
        : session
    case 'retry':
      return session.settings.mode === 'practice' &&
        session.stage === 'feedback' &&
        session.outcome?.status === 'incorrect'
        ? { ...base, revision, stage: 'answer' }
        : session
    case 'next':
      if (session.stage !== 'feedback') return session
      return session.index === session.queue.length - 1
        ? { ...base, revision, stage: 'complete' }
        : { ...base, revision, index: session.index + 1, stage: 'answer', hints: 0 }
    case 'submit': {
      if (session.stage !== 'answer') return session
      const question = presentation.question
      const outcome = evaluate(question, event.response)
      if (!('feedback' in outcome)) return { ...base, revision, outcome }
      const submission =
        1 + session.attempts.filter((a) => a.presentationId === presentation.id).length
      const attempt: RecordedAttempt = {
        id: presentation.id + ':' + submission,
        presentationId: presentation.id,
        sessionId: session.settings.id,
        topicId: question.objectiveId,
        objectiveId: question.objectiveId,
        exercise: question.key,
        mode:
          session.settings.purpose === 'review'
            ? 'review'
            : session.settings.mode === 'assessment'
              ? 'assessment'
              : 'assisted',
        submission,
        hintsUsed: session.hints,
        correct: outcome.feedback.correct,
        occurredAt: event.at,
        ...(outcome.feedback.misconceptionId
          ? { misconceptionId: outcome.feedback.misconceptionId }
          : {}),
        response: Array.isArray(event.response) ? [...event.response] : event.response,
        outcome,
      }
      return {
        ...base,
        revision,
        stage: 'feedback',
        outcome,
        attempts: [...session.attempts, attempt],
      }
    }
  }
}

export function summarize(session: Session) {
  const correctByPresentation = new Set(
    session.attempts.filter((a) => a.correct).map((a) => a.presentationId),
  )
  return {
    total: session.queue.length,
    correct: correctByPresentation.size,
    first: session.attempts.filter((a) => a.correct && a.submission === 1).length,
    independent: new Set(session.attempts.filter(isIndependentSuccess).map((a) => a.presentationId))
      .size,
    submitted: session.attempts.length,
    hints: session.queue.reduce(
      (sum, p) =>
        sum +
        Math.max(
          0,
          ...session.attempts.filter((a) => a.presentationId === p.id).map((a) => a.hintsUsed),
        ),
      0,
    ),
  }
}
