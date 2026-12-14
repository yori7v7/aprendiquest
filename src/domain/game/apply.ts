import { transition } from '../education/session'
import { accessories } from './catalog'
import { activeDiagnosis, applyLearning } from './learning-state'
import { isDay } from './dates'
import { learningRewards, owns, wallet } from './reward-rules'
import { activeFor, type Command, type GameState, type LocalSave } from './types'

export function applyCommand(save: LocalSave, command: Command): LocalSave {
  if (!isDay(command.day)) throw new Error('Fecha inválida.')
  const state = changeState(save.state, command)
  return state === save.state
    ? save
    : { ...save, state, revision: save.revision + 1, history: [...save.history, command] }
}

function changeState(state: GameState, command: Command): GameState {
  const latest = state.days.at(-1)
  const day = latest && command.day < latest ? latest : command.day
  switch (command.type) {
    case 'diagnostic-start':
      if (
        state.sessions.some(
          (session) => session.status === 'active' && session.state.settings.mode === 'assessment',
        )
      )
        return state
      // Las acciones de aprendizaje se confirman en la misma transacción que el perfil.
      return withLearning(state, applyLearning(state.learning, command, day))
    case 'diagnostic-step':
    case 'select-world':
    case 'defer-objective':
      return withLearning(state, applyLearning(state.learning, command, day))
    case 'start':
      if (
        (command.state.settings.mode === 'assessment' && activeDiagnosis(state.learning)) ||
        activeFor(state, command.activityId) ||
        state.sessions.some((s) => s.state.settings.id === command.state.settings.id)
      )
        return state
      return {
        ...state,
        sessions: [
          ...state.sessions,
          {
            activityId: command.activityId,
            worldId: command.worldId,
            state: command.state,
            status: 'active',
          },
        ],
      }
    case 'buy': {
      if (owns(state, command.itemId)) return state
      const accessory = accessories.find((a) => a.id === command.itemId)
      if (!accessory) throw new Error('Accesorio desconocido.')
      if (wallet(state.rewards).coins < accessory.price)
        throw new Error('Aún te faltan monedas para este accesorio.')
      const id = 'purchase:' + accessory.id
      return {
        ...state,
        rewards: [
          ...state.rewards,
          {
            idempotencyKey: id + ':coins',
            evidenceId: id,
            kind: 'coins',
            amount: -accessory.price,
            day,
          },
          {
            idempotencyKey: id + ':item',
            evidenceId: id,
            kind: 'unlock',
            amount: 1,
            itemId: accessory.id,
            day,
          },
        ],
      }
    }
    case 'equip':
      if (command.itemId !== null && !owns(state, command.itemId))
        throw new Error('El accesorio aún no está en tu colección.')
      return state.equipped === command.itemId ? state : { ...state, equipped: command.itemId }
    case 'abandon':
    case 'step': {
      const previous = state.sessions.find((s) => s.state.settings.id === command.sessionId)
      if (!previous || previous.status !== 'active') return state
      const session =
        command.type === 'step' ? transition(previous.state, command.event) : previous.state
      if (command.type === 'step' && session === previous.state) return state
      const current = {
        ...previous,
        state: session,
        status:
          command.type === 'abandon'
            ? ('abandoned' as const)
            : session.stage === 'complete'
              ? ('complete' as const)
              : ('active' as const),
      }
      const next = { ...state, sessions: state.sessions.map((s) => (s === previous ? current : s)) }
      const scored = session.attempts.length > previous.state.attempts.length
      if (scored && !next.days.includes(day)) next.days = [...next.days, day]
      if (session.settings.purpose !== 'review' && (scored || current.status === 'complete'))
        next.rewards = learningRewards(next, previous, current, day)
      return next
    }
  }
}
function withLearning(state: GameState, learning: GameState['learning']): GameState {
  return !learning || learning === state.learning ? state : { ...state, learning }
}
