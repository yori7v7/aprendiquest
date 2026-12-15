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
  const [warning, setWarning] = useState('')
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const subscription = liveQuery(async () => {
      let warning = ''
      const saves = await progress.list(() => {
        warning = 'Hay perfiles con datos incompatibles. Se conservaron y puedes usar los demás.'
      })
      return { saves, warning }
    }).subscribe({
      next({ saves, warning }) {
        setRows(saves)
        setReady(true)
        setWarning(warning)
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
  return { rows, active: rows.find((row) => row.id === active), select, warning, error, ready }
}
export type Profiles = ReturnType<typeof useProfiles>
