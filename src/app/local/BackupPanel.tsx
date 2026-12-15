import { profileGeneration } from '../../domain/game/types'
import { useState } from 'react'
import { backup, maxBackupBytes } from '../../infra/backup'
import { progress } from '../../infra/progress'
import { Action, InfoCard } from '../../ui/Controls'
import type { Profiles } from './useProfiles'

export function BackupPanel({ profiles }: { profiles: Profiles }) {
  const [selected, setSelected] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const perform = async (action: () => Promise<void>) => {
    if (busy) return
    setError('')
    setMessage('')
    setBusy(true)
    try {
      await action()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo completar el respaldo.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <InfoCard title="Respaldo local">
      <p>
        Guarda una copia para recuperar tu aventura. El archivo incluye el apodo y el progreso de
        ese perfil.
      </p>
      <div className="local-actions">
        {profiles.active && (
          <Action
            variant="secondary"
            onClick={() =>
              void perform(async () => {
                const save = await progress.load(profiles.active!.id)
                if (!save) throw new Error('El perfil ya no está disponible.')
                const url = URL.createObjectURL(
                  new Blob([backup.export(save)], { type: 'application/json' }),
                )
                const link = document.createElement('a')
                link.href = url
                link.download = 'aprendiquest-respaldo.json'
                link.click()
                window.setTimeout(() => URL.revokeObjectURL(url), 1000)
                setMessage('Respaldo preparado.')
              })
            }
          >
            Descargar respaldo
          </Action>
        )}
      </div>
      <div className="file-control">
        <label htmlFor="backup-file">Archivo de respaldo</label>
        <input
          id="backup-file"
          type="file"
          accept=".json,application/json"
          onChange={(event) => {
            setSelected(event.target.files?.[0] ?? null)
            setMessage('')
            setError('')
          }}
        />
      </div>
      {selected && (
        <Action
          onClick={() =>
            void perform(async () => {
              if (selected.size > maxBackupBytes)
                throw new Error('El archivo supera el límite de 8 MiB.')
              const result = backup.validateAndMigrate(await selected.text())
              if (!result.ok) throw new Error('Respaldo inválido. ' + result.reason)
              const old = await progress.load(result.data.id)
              if (
                old &&
                !window.confirm('¿Reemplazar el perfil de este dispositivo con el del respaldo?')
              )
                return
              await progress.save(result.data, old?.revision ?? null, old && profileGeneration(old))
              profiles.select(result.data.id)
              setMessage('Respaldo recuperado.')
            })
          }
        >
          Importar respaldo
        </Action>
      )}
      <p role="status">{message}</p>
      {error && <p role="alert">{error}</p>}
    </InfoCard>
  )
}
