import {
  updateDiagnosis,
  type Diagnosis,
  type DiagnosisPlan,
  type DiagnosticMove,
} from '../adaptive/diagnosis'

export interface LearningState {
  diagnoses: readonly Diagnosis[]
  deferred: Readonly<Record<string, string>>
  world: string | null
}
export type LearningCommand =
  | { type: 'diagnostic-start'; plan: DiagnosisPlan; day: string }
  | { type: 'diagnostic-step'; diagnosisId: string; move: DiagnosticMove; day: string }
  | { type: 'select-world'; world: string | null; day: string }
  | { type: 'defer-objective'; objectiveId: string; day: string }

const empty: LearningState = { diagnoses: [], deferred: {}, world: null }
export const activeDiagnosis = (learning: LearningState | undefined) =>
  learning?.diagnoses.find((record) => !record.finished)

export function applyLearning(
  previous: LearningState | undefined,
  command: LearningCommand,
  day: string,
) {
  const state = previous ?? empty
  switch (command.type) {
    case 'diagnostic-start':
      if (activeDiagnosis(state) || state.diagnoses.some(({ plan }) => plan.id === command.plan.id))
        return previous
      return {
        ...state,
        diagnoses: [...state.diagnoses, { plan: command.plan, answers: [], finished: false }],
      }
    case 'diagnostic-step': {
      const active = activeDiagnosis(state)
      if (active?.plan.id !== command.diagnosisId) return previous
      const updated = updateDiagnosis(active, command.move)
      return updated === active
        ? previous
        : { ...state, diagnoses: state.diagnoses.map((item) => (item === active ? updated : item)) }
    }
    case 'select-world':
      return state.world === command.world ? previous : { ...state, world: command.world }
    case 'defer-objective': {
      const next = new Date(Date.parse(day + 'T00:00:00Z') + 86_400_000).toISOString().slice(0, 10)
      const existing = Object.hasOwn(state.deferred, command.objectiveId)
        ? state.deferred[command.objectiveId]
        : undefined
      if (existing && existing >= next) return previous
      return { ...state, deferred: { ...state.deferred, [command.objectiveId]: next } }
    }
  }
}
