import { distinct, type Evidence, type EvidenceRound } from './evidence'
import { adaptivePolicy, rank, ranks, type AdaptivePolicy } from './policy'

export function recommendDifficulty(
  rounds: readonly EvidenceRound[],
  policy: AdaptivePolicy = adaptivePolicy,
) {
  let level = 0
  let window: Evidence[] = []
  const seen = new Set<string>()
  let reason = 'Empieza con ejemplos y práctica guiada.'
  for (const round of rounds) {
    if (!round.complete) continue
    for (const item of distinct(round.items)) {
      if (item.transfer || seen.has(item.fingerprint) || rank(item.difficulty) < level) continue
      seen.add(item.fingerprint)
      window.push(item)
    }
    window = window.slice(-policy.window)
    if (window.length < policy.minBatch) continue
    const clean = window.filter((item) => item.correctFirst && !item.assisted)
    const independent = clean.filter((item) => item.independent)
    if (
      level < ranks.length - 1 &&
      clean.length / window.length >= policy.advanceRatio &&
      independent.length >= policy.independentToAdvance
    ) {
      level++
      reason =
        'Resolviste varios ejercicios nuevos sin ayuda. Puedes probar un poco más de dificultad.'
      window = []
    } else if (
      level > 0 &&
      window.filter((item) => !item.correctFirst).length >= policy.errorsToStepDown
    ) {
      level--
      reason = 'Una representación más sencilla puede ayudarte a revisar esos pasos.'
      window = []
    }
  }
  return { difficulty: ranks[level]!, reason }
}
