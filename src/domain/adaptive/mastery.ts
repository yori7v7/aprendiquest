import type { ObjectiveNode } from './graph'
import { distinct, type EvidenceRound } from './evidence'
import { reviewAfter } from './review'
import { recommendDifficulty } from './difficulty'
import { adaptivePolicy, dayMs, rank, type AdaptivePolicy } from './policy'

export const stages = {
  discover: 'Por descubrir',
  exploring: 'Explorando',
  learning: 'Aprendiendo',
  consolidating: 'En consolidación',
  demonstrated: 'Dominio demostrado',
  retained: 'Dominio retenido',
} as const
export type Stage = keyof typeof stages

export interface ObjectiveReport {
  stage: Stage
  historic: 'demonstrated' | 'retained' | null
  evidence: number
  first: number
  independent: number
  coached: number
  corrected: number
  transfer: number
  representations: number
  difficulty: ReturnType<typeof recommendDifficulty>
  needsSupport: boolean
  nextReview?: number
  interval?: number
  due: boolean
}
const direct = (round: EvidenceRound) => distinct(round.items.filter((item) => !item.transfer))
const correctKeys = (round: EvidenceRound) =>
  direct(round)
    .filter((item) => item.independent && item.correctFirst && !item.assisted)
    .map((item) => item.fingerprint)

export function assessObjective(
  objective: Pick<ObjectiveNode, 'finite'>,
  rounds: readonly EvidenceRound[],
  now: number,
  policy: AdaptivePolicy = adaptivePolicy,
): ObjectiveReport {
  const facts = distinct(rounds.flatMap((round) => direct(round)))
  const recent = distinct(
    [...rounds].reverse().flatMap((round) => round.items.filter((item) => !item.transfer)),
  ).slice(0, policy.window)
  const formations = new Set(facts.map((item) => item.form))
  const first = facts.filter((item) => item.correctFirst && !item.assisted).length
  let stage: Stage =
    facts.length === 0
      ? 'discover'
      : facts.length < 3
        ? 'exploring'
        : first < 4
          ? 'learning'
          : 'consolidating'
  let historic: ObjectiveReport['historic'] = null
  let intervalIndex = 0
  let nextReview: number | undefined
  let seededKeys: Set<string> | undefined
  const creditedRounds = new Set<string>()
  let demonstratedAt: number | undefined
  let retainedAt: number | undefined
  let recheck = false
  let lastTimedRound: EvidenceRound | undefined

  for (const round of rounds) {
    const items = direct(round)
    if (
      !round.complete ||
      !round.assessment ||
      rank(round.difficulty) < rank(policy.minimumQualification)
    )
      continue
    const passLong =
      round.count === policy.assessmentCount && correctKeys(round).length >= policy.assessmentPass
    const passShort =
      round.review &&
      round.count === policy.confirmationCount &&
      correctKeys(round).length >= policy.confirmationPass
    const signature = JSON.stringify(items.map((item) => item.fingerprint).sort())
    if (!seededKeys && passLong) {
      creditedRounds.add(signature)
      seededKeys = new Set(items.map((item) => item.fingerprint))
      lastTimedRound = round
      nextReview = reviewAfter(round.at, 0, policy.intervals)
      stage = 'consolidating'
      continue
    }
    if (
      !seededKeys ||
      nextReview === undefined ||
      round.at < nextReview ||
      round.sessionId === lastTimedRound?.sessionId
    )
      continue
    if (demonstratedAt === undefined) {
      const unseen = correctKeys(round).filter(
        (fingerprint) => !seededKeys!.has(fingerprint),
      ).length
      if ((passLong || passShort) && (objective.finite || unseen >= policy.unseenToConfirm)) {
        creditedRounds.add(signature)
        demonstratedAt = round.at
        historic = 'demonstrated'
        stage = 'demonstrated'
        intervalIndex = Math.min(1, policy.intervals.length - 1)
        nextReview = reviewAfter(round.at, intervalIndex, policy.intervals)
        lastTimedRound = round
        recheck = false
      } else if (
        round.review &&
        items.filter((item) => item.independent && !item.correctFirst).length >= 2
      ) {
        recheck = true
        lastTimedRound = round
        nextReview = reviewAfter(round.at, 0, policy.intervals)
      }
      continue
    }
    if (passShort || passLong) {
      // Una copia íntegra de una ronda ya acreditada no demuestra retención.
      if (!objective.finite && creditedRounds.has(signature)) continue
      creditedRounds.add(signature)
      if (
        round.at - demonstratedAt >=
        policy.intervals[Math.min(1, policy.intervals.length - 1)]! * dayMs
      ) {
        retainedAt = round.at
        historic = 'retained'
      }
      if (recheck || retainedAt !== undefined) {
        recheck = false
        stage = retainedAt === undefined ? 'demonstrated' : 'retained'
        intervalIndex = Math.min(intervalIndex + 1, policy.intervals.length - 1)
        nextReview = reviewAfter(round.at, intervalIndex, policy.intervals)
        lastTimedRound = round
      }
    } else if (
      round.review &&
      items.filter((item) => item.independent && !item.correctFirst).length >= 2
    ) {
      recheck = true
      stage = 'consolidating'
      intervalIndex = 0
      nextReview = reviewAfter(round.at, intervalIndex, policy.intervals)
      lastTimedRound = round
    }
  }
  const needsSupport =
    recheck || recent.filter((item) => !item.correctFirst).length >= policy.errorsToStepDown
  return {
    stage,
    historic,
    evidence: facts.length,
    first,
    independent: facts.filter((item) => item.independent && item.correctFirst && !item.assisted)
      .length,
    coached: facts.filter((item) => item.assisted).length,
    corrected: facts.filter((item) => item.corrected).length,
    transfer: distinct(rounds.flatMap((round) => round.items.filter((item) => item.transfer)))
      .length,
    representations: formations.size,
    difficulty: recommendDifficulty(rounds, policy),
    needsSupport,
    ...(nextReview === undefined ? {} : { nextReview, interval: policy.intervals[intervalIndex]! }),
    due: nextReview !== undefined && now >= nextReview,
  }
}
