import type { Command, LocalSave } from './game/types'

export interface Profile {
  id: string
  alias: string
  avatarId: string
  preferences: { sound: boolean; reduceMotion: boolean; largeText: boolean; locale: string }
}

export interface ProgressRepository {
  list(): Promise<readonly LocalSave[]>
  load(profileId: string): Promise<LocalSave | undefined>
  // null permite crear. Una revisión exige reemplazar la versión exacta confirmada.
  save(snapshot: LocalSave, expectedRevision: number | null): Promise<void>
  remove(profileId: string, expectedRevision: number): Promise<void>
  edit(profile: Profile, expectedRevision: number): Promise<void>
  preferences(
    profileId: string,
    patch: Partial<Pick<Profile['preferences'], 'largeText' | 'reduceMotion'>>,
    expectedGeneration?: string,
  ): Promise<number>
  commit(profileId: string, command: Command, expectedGeneration?: string): Promise<LocalSave>
}
export interface BackupCodec {
  export(snapshot: LocalSave): string
  validateAndMigrate(input: unknown): { ok: true; data: LocalSave } | { ok: false; reason: string }
}
