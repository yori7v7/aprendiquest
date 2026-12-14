import { summarize } from '../education/session'
import type { GameState, LedgerEvent, StoredSession } from './types'

export const rewardRules = {
  version: 1,
  right: 10,
  assisted: 6,
  corrected: 4,
  finishXp: 20,
  finishCoins: 5,
  challengeXp: 50,
  challengeCoins: 10,
  dayXp: 250,
  dayCoins: 50,
  rewardedSessionsPerActivity: 2,
  challengeMinimum: 9,
}

export function wallet(rewards: readonly LedgerEvent[]) {
  return {
    xp: total(rewards, 'xp'),
    coins: total(rewards, 'coins'),
    stars: total(rewards, 'stars'),
  }
}
function total(rewards: readonly LedgerEvent[], kind: LedgerEvent['kind']) {
  return rewards.reduce((sum, event) => sum + (event.kind === kind ? event.amount : 0), 0)
}
export const owns = (state: GameState, id: string) =>
  state.rewards.some((r) => r.kind === 'unlock' && r.itemId === id)

export function isChallenge(session: StoredSession, rules = rewardRules) {
  const { state } = session
  return (
    session.status === 'complete' &&
    state.settings.mode === 'assessment' &&
    state.queue.length === 10 &&
    summarize(state).independent >= rules.challengeMinimum
  )
}

export function learningRewards(
  state: GameState,
  previous: StoredSession,
  current: StoredSession,
  day: string,
  rules: typeof rewardRules = rewardRules,
) {
  const rewards = [...state.rewards]
  const sessionId = current.state.settings.id
  const daily = () => rewards.filter((event) => event.day === day && event.amount > 0)
  function grant(key: string, kind: LedgerEvent['kind'], amount: number, itemId?: string) {
    if (rewards.some((event) => event.idempotencyKey === key)) return
    const ceiling = kind === 'xp' ? rules.dayXp : kind === 'coins' ? rules.dayCoins : Infinity
    const earned = Math.min(amount, Math.max(0, ceiling - total(daily(), kind)))
    if (earned > 0)
      rewards.push({
        idempotencyKey: key,
        evidenceId: sessionId,
        kind,
        day,
        amount: earned,
        ...(itemId ? { itemId } : {}),
      })
  }
  // La primera evidencia correcta reserva uno de los cupos diarios de esa actividad.
  const scope = current.state.queue[0]?.question.rewardScope ?? current.activityId
  const entitlement = 'slot:' + day + ':' + scope + ':'
  const used = rewards.filter((event) => event.idempotencyKey.startsWith(entitlement))
  const hasSlot = used.some((event) => event.evidenceId === sessionId)
  const latest = current.state.attempts.at(-1)
  const scored = current.state.attempts.length > previous.state.attempts.length
  const completed = current.status === 'complete'
  const progress = summarize(current.state)
  if (
    !hasSlot &&
    used.length < rules.rewardedSessionsPerActivity &&
    ((scored && latest?.correct) || (completed && progress.correct > 0))
  ) {
    grant(entitlement + sessionId, 'eligibility', 1)
  }
  if (rewards.some((event) => event.idempotencyKey === entitlement + sessionId)) {
    if (
      scored &&
      latest?.correct &&
      !previous.state.attempts.some((a) => a.presentationId === latest.presentationId && a.correct)
    ) {
      const fingerprint = current.state.queue.find((p) => p.id === latest.presentationId)!.question
        .fingerprint
      grant(
        'question:' + day + ':' + fingerprint,
        'xp',
        latest.submission > 1 ? rules.corrected : latest.hintsUsed ? rules.assisted : rules.right,
      )
    }
    if (completed && progress.correct > 0) {
      grant('session:' + sessionId + ':xp', 'xp', rules.finishXp)
      grant('session:' + sessionId + ':coins', 'coins', rules.finishCoins)
      if (isChallenge(current, rules)) {
        grant('challenge:' + sessionId + ':xp', 'xp', rules.challengeXp)
        grant('challenge:' + sessionId + ':coins', 'coins', rules.challengeCoins)
      }
      const clean = current.state.attempts.filter(
        (a) => a.correct && a.submission === 1 && a.hintsUsed === 0,
      ).length
      const stars = clean === progress.total ? 3 : clean >= Math.ceil(progress.total / 2) ? 2 : 1
      grant('session:' + sessionId + ':stars', 'stars', stars)
    }
  }
  const rewardable = state.sessions.filter((s) => s.state.settings.purpose !== 'review')
  const completedSessions = rewardable.filter(
    (s) => s.status === 'complete' && summarize(s.state).correct > 0,
  )
  const solved = rewardable.filter((s) => s.state.attempts.some((a) => a.correct))
  const worlds = new Set(solved.map((s) => s.worldId))
  const formats = new Set(
    solved.flatMap((s) =>
      s.state.queue
        .filter((p) => s.state.attempts.some((a) => a.presentationId === p.id && a.correct))
        .map((p) => p.question.response.kind),
    ),
  )
  const criteria = {
    first: solved.length > 0,
    finish: completedSessions.length > 0,
    perfect: completedSessions.some(
      (s) =>
        s.state.attempts.filter((a) => a.correct && a.submission === 1 && a.hintsUsed === 0)
          .length === s.state.queue.length,
    ),
    repair: solved.some((s) => s.state.attempts.some((a) => a.correct && a.submission > 1)),
    'two-worlds': worlds.size >= 2,
    'three-worlds': worlds.size >= 3,
    formats: formats.size >= 3,
    days: state.days.length >= 3,
    challenge: completedSessions.some((session) => isChallenge(session, rules)),
  }
  for (const [id, met] of Object.entries(criteria))
    if (met) grant('achievement:' + id, 'achievement', 1, id)
  return rewards
}
