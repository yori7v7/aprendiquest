import { liveQuery } from 'dexie'
import { useEffect, useState } from 'react'
import { progress } from '../../infra/progress'
import type { LocalSave } from '../../domain/game/types'

const selectedKey = 'aprendiquest-profile'
function selected() {
  try {
    return sessionStorage.getItem(selectedKey) ?? localStorage.getItem(selectedKey) ?? ''
  } catch {
    return ''
  }
}
export function useProfiles() {
  const [rows, setRows] = useState<readonly LocalSave[]>([])
  const [active, setActive] = useState(selected)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const subscription = liveQuery(() => progress.list()).subscribe({
      next(saves) {
        setRows(saves)
        setReady(true)
        setError('')
      },
      error() {
        setError('No pudimos abrir los perfiles guardados. Los datos se conservaron.')
        setReady(true)
      },
    })
    return () => subscription.unsubscribe()
  }, [])
  const select = (id: string) => {
    setActive(id)
    try {
      sessionStorage.setItem(selectedKey, id)
      localStorage.setItem(selectedKey, id)
    } catch {
      /* La selección sigue disponible en esta pestaña. */
    }
  }
  return { rows, active: rows.find((row) => row.id === active), select, error, ready }
}
export type Profiles = ReturnType<typeof useProfiles>
