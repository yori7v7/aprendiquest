import type { Profile } from '../storage'
import type { Reward } from '../rewards'
import type { LearningCommand, LearningState } from './learning-state'
import type { Session, SessionEvent } from '../education/session'

export type LocalProfile = Profile
export type LedgerEvent = Reward & { day: string }
export interface StoredSession {
  activityId: string
  worldId: string
  state: Session
  status: 'active' | 'complete' | 'abandoned'
}
export type Command =
  | LearningCommand
  | { type: 'start'; activityId: string; worldId: string; state: Session; day: string }
  | { type: 'step'; sessionId: string; event: SessionEvent; day: string }
  | { type: 'abandon'; sessionId: string; day: string }
  | { type: 'buy'; itemId: string; day: string }
  | { type: 'equip'; itemId: string | null; day: string }

export interface GameState {
  sessions: readonly StoredSession[]
  rewards: readonly LedgerEvent[]
  days: readonly string[]
  equipped: string | null
  learning?: LearningState
}
export interface LocalSave {
  id: string
  schemaVersion: 2
  revision: number
  generation?: string
  profile: LocalProfile
  history: readonly Command[]
  state: GameState
}
export const profileGeneration = (save: LocalSave) => save.generation ?? save.id
export const defaultPreferences: LocalProfile['preferences'] = {
  sound: false,
  reduceMotion: false,
  largeText: false,
  locale: 'es-MX',
}
export function freshSave(profile: LocalProfile): LocalSave {
  return {
    id: profile.id,
    schemaVersion: 2,
    revision: 0,
    profile,
    history: [],
    state: { sessions: [], rewards: [], days: [], equipped: null },
  }
}
export const activeFor = (state: GameState, activityId: string) =>
  state.sessions.find((s) => s.activityId === activityId && s.status === 'active')

// Proyección de lectura para las vistas que muestran resultados y recompensas.
export function publishedProgress(save: LocalSave) {
  const { sessions, rewards } = save.state
  const reserved = new Set(
    sessions
      .filter((record) => record.status === 'active' && record.state.settings.mode === 'assessment')
      .map((record) => record.state.settings.id),
  )
  if (!reserved.size) return save
  return {
    ...save,
    state: {
      ...save.state,
      sessions: sessions.map((record) =>
        reserved.has(record.state.settings.id)
          ? { ...record, state: { ...record.state, attempts: [] } }
          : record,
      ),
      rewards: rewards.filter((event) => !reserved.has(event.evidenceId)),
    },
  }
}
