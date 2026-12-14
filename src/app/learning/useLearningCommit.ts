import { useState } from 'react'
import { localDay } from '../../domain/game/dates'
import type { LearningCommand } from '../../domain/game/learning-state'
import { profileGeneration, type LocalSave } from '../../domain/game/types'
import { progress } from '../../infra/progress'

type DraftCommand = LearningCommand extends infer C
  ? C extends LearningCommand
    ? Omit<C, 'day'>
    : never
  : never

export function useLearningCommit(save: LocalSave | undefined) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function commit(command: DraftCommand) {
    if (!save || pending) return
    setPending(true)
    setError('')
    try {
      await progress.commit(save.id, { ...command, day: localDay() }, profileGeneration(save))
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'El cambio quedó pendiente. Inténtalo otra vez.',
      )
    } finally {
      setPending(false)
    }
  }
  return { pending, error, commit }
}
