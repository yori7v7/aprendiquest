import { useRef, useState } from 'react'
import { profileGeneration, type LocalSave } from '../../domain/game/types'
import { progress } from '../../infra/progress'

export type Preferences = { reduce: boolean; large: boolean }
type Key = keyof Preferences
type Change = { generation: string; token: number; value: boolean; revision?: number }
const fields = ['reduce', 'large'] as const

export function usePreferences(save: LocalSave | undefined) {
  const [guest, setGuest] = useState<Preferences>({ reduce: false, large: false })
  const [changes, setChanges] = useState<Partial<Record<Key, Change>>>({})
  const [failure, setFailure] = useState<{ generation: string; message: string }>()
  const serial = useRef(0)
  const generation = save ? profileGeneration(save) : undefined
  const outstanding = (key: Key) => {
    const entry = changes[key]
    if (!entry || entry.generation !== generation || !save) return
    if (entry.revision === undefined || save.revision < entry.revision) return entry
  }
  const prefs = save
    ? {
        reduce: outstanding('reduce')?.value ?? save.profile.preferences.reduceMotion,
        large: outstanding('large')?.value ?? save.profile.preferences.largeText,
      }
    : guest
  const change = (patch: Partial<Preferences>) => {
    if (!save || !generation) {
      setGuest((old) => ({ ...old, ...patch }))
      return
    }
    const token = ++serial.current
    setFailure(undefined)
    setChanges((old) => {
      const next = { ...old }
      for (const key of fields)
        if (patch[key] !== undefined) next[key] = { token, generation, value: patch[key] }
      return next
    })
    const finish = (revision?: number) =>
      setChanges((old) => {
        const next = { ...old }
        for (const key of fields) {
          const entry = next[key]
          if (entry?.token !== token) continue
          if (revision === undefined) delete next[key]
          else next[key] = { ...entry, revision }
        }
        return next
      })
    void progress
      .preferences(
        save.id,
        {
          ...(patch.reduce === undefined ? {} : { reduceMotion: patch.reduce }),
          ...(patch.large === undefined ? {} : { largeText: patch.large }),
        },
        generation,
      )
      .then((revision) => finish(revision))
      .catch((error: unknown) => {
        finish()
        setFailure({
          generation,
          message: error instanceof Error ? error.message : 'No se pudieron guardar los ajustes.',
        })
      })
  }
  return {
    prefs,
    change,
    saving: fields.some((key) => !!outstanding(key)),
    error: failure?.generation === generation ? failure?.message : undefined,
  }
}
