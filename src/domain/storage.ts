import type { Attempt, TopicProgress } from './learning'
import type { Reward } from './rewards'

export interface Profile {
  id: string
  alias: string
  avatarId: string
  preferences: { sound: boolean; reduceMotion: boolean; locale: string }
}
export interface StudySession {
  id: string
  startedAt: string
  activeSeconds: number
}
export interface ProfileSnapshot {
  schemaVersion: 1
  revision: number
  profile: Profile
  attempts: readonly Attempt[]
  sessions: readonly StudySession[]
  completedLessonIds: readonly string[]
  topics: readonly TopicProgress[]
  rewards: readonly Reward[]
}
export interface ProgressRepository {
  list(): Promise<readonly Profile[]>
  load(profileId: string): Promise<ProfileSnapshot | undefined>
  // La escritura es atómica. null significa crear sin sobrescribir.
  save(snapshot: ProfileSnapshot, expectedRevision: number | null): Promise<void>
  remove(profileId: string): Promise<void>
}
export interface BackupCodec {
  export(snapshot: ProfileSnapshot): string
  validateAndMigrate(
    input: unknown,
  ): { ok: true; data: ProfileSnapshot } | { ok: false; reason: string }
}
