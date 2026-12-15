import Dexie, { type EntityTable } from 'dexie'
import { applyCommand } from '../domain/game/apply'
import { isDay } from '../domain/game/dates'
import { verifyQuestion } from '../domain/education/question'
import { checkProfile } from '../domain/game/profile'
import { owns, wallet } from '../domain/game/reward-rules'
import {
  defaultPreferences,
  freshSave,
  profileGeneration,
  type Command,
  type LocalSave,
} from '../domain/game/types'
import type { Profile, ProgressRepository } from '../domain/storage'

interface LegacyProfile {
  id: string
  alias: string
  avatarId: string
  preferences?: Partial<Profile['preferences']>
}

export const databaseName = 'aprendiquest-local'
export function createRepository(name = databaseName) {
  const db = new Dexie(name) as Dexie & { profiles: EntityTable<LocalSave, 'id'> }
  db.version(1).stores({ profiles: '&id' })
  db.version(2)
    .stores({ profiles: '&id' })
    .upgrade((tx) =>
      tx
        .table<LegacyProfile | LocalSave>('profiles')
        .toCollection()
        .modify((legacy, ref) => {
          if ('schemaVersion' in legacy) throw new Error('Versión inesperada al migrar.')
          ref.value = freshSave(
            checkProfile({
              id: legacy.id,
              alias: legacy.alias,
              avatarId: legacy.avatarId,
              preferences: { ...defaultPreferences, ...legacy.preferences },
            }),
          )
        }),
    )
  function checked(row: LocalSave | undefined) {
    if (
      row &&
      (row.schemaVersion !== 2 ||
        row.profile?.id !== row.id ||
        !Number.isSafeInteger(row.revision) ||
        row.revision < 0 ||
        !Array.isArray(row.history) ||
        !Array.isArray(row.state?.rewards) ||
        !Array.isArray(row.state?.sessions) ||
        !Array.isArray(row.state?.days))
    )
      throw new Error('Un perfil presenta datos inválidos. Se conservaron sus datos para revisión.')
    if (row) {
      if (
        row.state.learning &&
        (!Array.isArray(row.state.learning.diagnoses) ||
          !row.state.learning.deferred ||
          typeof row.state.learning.deferred !== 'object' ||
          row.state.learning.diagnoses.some(
            (item) => !Array.isArray(item.answers) || !Array.isArray(item.plan?.samples),
          ))
      ) {
        throw new Error('Los datos del diagnóstico requieren revisión. Se conservaron intactos.')
      }
      checkProfile(row.profile)
      const events = row.state.rewards
      const balances = Object.values(wallet(events))
      if (
        row.revision < row.history.length ||
        new Set(events.map((e) => e.idempotencyKey)).size !== events.length ||
        events.some(
          (e) => !Number.isSafeInteger(e.amount) || (e.amount < 0 && e.kind !== 'coins'),
        ) ||
        balances.some((balance) => balance < 0 || !Number.isSafeInteger(balance)) ||
        row.state.days.some(
          (day, index, all) => !isDay(day) || (index > 0 && day <= all[index - 1]!),
        ) ||
        (row.state.equipped !== null && !owns(row.state, row.state.equipped))
      )
        throw new Error(
          'El historial del perfil presenta inconsistencias. Se conservaron los datos.',
        )
      for (const entry of row.state.sessions) {
        const session = entry?.state
        if (
          !session?.settings ||
          !Array.isArray(session.queue) ||
          !Array.isArray(session.attempts) ||
          session.queue.length !== session.settings.count ||
          !Number.isInteger(session.index) ||
          !session.queue[session.index] ||
          !['answer', 'feedback', 'complete'].includes(session.stage) ||
          !['active', 'complete', 'abandoned'].includes(entry.status)
        ) {
          throw new Error('Una sesión tiene un formato incompatible. El perfil quedó intacto.')
        }
        if (entry.status === 'active') {
          try {
            verifyQuestion(session.queue[session.index]!.question)
          } catch {
            throw new Error('Un ejercicio guardado no se puede abrir. El historial quedó intacto.')
          }
        }
      }
    }
    return row
  }
  async function existing(id: string) {
    const found = checked(await db.profiles.get(id))
    if (!found) throw new Error('El perfil ya no está disponible.')
    return found
  }
  function assertRevision(revision: number, expected: number) {
    if (revision !== expected)
      throw new Error(
        'El perfil cambió en otra pestaña. Revisa la información e inténtalo de nuevo.',
      )
  }
  function assertGeneration(save: LocalSave, expected: string | undefined) {
    if (expected !== undefined && profileGeneration(save) !== expected)
      throw new Error('El perfil fue reemplazado. Vuelve a abrir la actividad para continuar.')
  }
  const repository: ProgressRepository = {
    async list(onInvalid) {
      const saves: LocalSave[] = []
      for (const row of await db.profiles.toArray()) {
        try {
          saves.push(checked(row)!)
        } catch (error) {
          if (!onInvalid) throw error
          onInvalid()
        }
      }
      return saves
    },
    async load(id) {
      return checked(await db.profiles.get(id))
    },
    async save(snapshot, expectedRevision, expectedGeneration) {
      checked(snapshot)
      await db.transaction('rw', db.profiles, async () => {
        if (expectedRevision === null) {
          await db.profiles.add({ ...snapshot, generation: crypto.randomUUID() })
          return
        }
        const current = await existing(snapshot.id)
        assertGeneration(current, expectedGeneration)
        assertRevision(current.revision, expectedRevision)
        // Al reemplazar, avanza la revisión local aunque el respaldo sea anterior.
        await db.profiles.put({
          ...snapshot,
          revision: Math.max(current.revision, snapshot.revision) + 1,
          generation: crypto.randomUUID(),
        })
      })
    },
    async remove(id, expected, expectedGeneration) {
      await db.transaction('rw', db.profiles, async () => {
        const current = await existing(id)
        assertGeneration(current, expectedGeneration)
        assertRevision(current.revision, expected)
        await db.profiles.delete(id)
      })
    },
    async edit(profile, expected, expectedGeneration) {
      checkProfile(profile)
      await db.transaction('rw', db.profiles, async () => {
        const current = await existing(profile.id)
        assertGeneration(current, expectedGeneration)
        assertRevision(current.revision, expected)
        await db.profiles.put({ ...current, profile, revision: current.revision + 1 })
      })
    },
    async preferences(id, patch, expectedGeneration) {
      return db.transaction('rw', db.profiles, async () => {
        const current = await existing(id)
        assertGeneration(current, expectedGeneration)
        const profile = checkProfile({
          ...current.profile,
          preferences: { ...current.profile.preferences, ...patch },
        })
        const revision = current.revision + 1
        await db.profiles.put({ ...current, profile, revision })
        return revision
      })
    },
    async commit(id, command: Command, expectedGeneration) {
      return db.transaction('rw', db.profiles, async () => {
        const current = await existing(id)
        assertGeneration(current, expectedGeneration)
        const next = applyCommand(current, command)
        if (next !== current) await db.profiles.put(next)
        return next
      })
    },
  }
  return { ...repository, db }
}
export const progress = createRepository()
