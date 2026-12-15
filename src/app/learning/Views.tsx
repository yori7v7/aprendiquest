import { useMemo } from 'react'
import { learningGraph, transferTarget } from '../../catalog/learning'
import { worlds } from '../../catalog/math'
import { activeDiagnosis } from '../../domain/game/learning-state'
import { localDay } from '../../domain/game/dates'
import type { LocalSave } from '../../domain/game/types'
import { stages } from '../../domain/adaptive/mastery'
import {
  personalizedRoute,
  progressFor,
  readiness,
  worldProgress,
} from '../../domain/adaptive/route'
import { systemClock } from '../../domain/adaptive/policy'
import { difficultyLabels } from '../../domain/education/generator'
import { Action, Heading } from '../../ui/Controls'
import { Questy } from '../../ui/Questy'
import { link, practiceLink, reviewLink, worldLink, type Route } from '../routes'
import { Worlds } from '../Worlds'
import Detail from '../WorldDetail'
import { useLearningCommit } from './useLearningCommit'
import './learning.css'

function useReports(save: LocalSave | undefined) {
  return useMemo(
    () => (save ? progressFor(save, learningGraph(), systemClock, transferTarget) : undefined),
    [save],
  )
}
const kinds = {
  resume: 'Continuar',
  review: 'Repasar',
  support: 'Reforzar',
  new: 'Descubrir',
  prepare: 'Preparar',
  practice: 'Practicar',
} as const
export function PersonalRoute({
  save,
  compact = false,
}: {
  save: LocalSave | undefined
  compact?: boolean
}) {
  const reports = useReports(save)
  const { commit, error, pending } = useLearningCommit(save)
  if (!save || !reports)
    return compact ? null : (
      <section className="learning-space">
        <Heading title="Mi ruta de aprendizaje">
          <p>Elige un perfil para guardar tu propia ruta.</p>
        </Heading>
        <Action href={link('perfil')}>Elegir perfil</Action>{' '}
        <Action variant="secondary" href={link('mundos')}>
          Explorar mundos
        </Action>
      </section>
    )
  const graph = learningGraph()
  const learning = save.state.learning
  const diagnosis = activeDiagnosis(learning)
  const recommendations = personalizedRoute(save, graph, reports, localDay())
  const current = worlds.map((world) => ({ ...world, ...worldProgress(graph, reports, world.id) }))
  const covered = [...reports.values()].filter((item) => item.evidence > 0).length
  const due = [...reports.values()].filter((item) => item.due).length
  const chosen = [...reports.entries()].filter(([, item]) => item.evidence > 0)
  const challenge = graph.nodes.get('mission-final')!
  const preparation = readiness(challenge, reports)
  const date = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long' })
  return (
    <section className={compact ? 'panel learning-home' : 'learning-space'}>
      {compact ? (
        <h2>Tu próxima aventura</h2>
      ) : (
        <Heading title="Mi ruta de aprendizaje">
          <p>Elige una aventura. Puedes combinar repasos, temas nuevos y exploración libre.</p>
        </Heading>
      )}
      <div className="learning-intro">
        <Questy pose="explain" />
        <div>
          <p>
            {covered} de {graph.nodes.size} objetivos explorados
          </p>
          {due > 0 && (
            <p>
              {due} {due === 1 ? 'tema listo' : 'temas listos'} para repasar. Empieza por uno.
            </p>
          )}
          <div className="learning-actions">
            <Action variant="secondary" href={link('diagnostico')}>
              {diagnosis ? 'Continuar diagnóstico' : 'Diagnóstico opcional'}
            </Action>
            {compact ? (
              <Action href={link('ruta')}>Ver mi ruta</Action>
            ) : (
              <Action variant="secondary" href={link('mundos')}>
                Explorar libremente
              </Action>
            )}
          </div>
        </div>
      </div>
      {error && (
        <p className="storage-message" role="alert">
          {error}
        </p>
      )}
      {!compact && (
        <div className="panel learning-interest">
          <label htmlFor="study-world">Mundo que te gustaría explorar</label>
          <select
            id="study-world"
            value={learning?.world ?? ''}
            disabled={pending}
            onChange={(event) =>
              void commit({ type: 'select-world', world: event.target.value || null })
            }
          >
            <option value="">Cualquier mundo</option>
            {worlds.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </div>
      )}
      <ol className="learning-list recommendations" aria-label="Aventuras sugeridas">
        {recommendations.map(({ objective, kind, reason }) => (
          <li className="panel" key={objective.id}>
            <span className="status">{kinds[kind]}</span>
            <h3>{objective.title}</h3>
            <p>{reason}</p>
            <div className="learning-actions">
              <Action
                href={
                  kind === 'review'
                    ? reviewLink(objective.activity)
                    : practiceLink(objective.activity)
                }
              >
                {kind === 'resume'
                  ? 'Seguir mi sesión'
                  : kind === 'review'
                    ? 'Empezar repaso'
                    : 'Abrir actividad'}
              </Action>
              {!compact && kind !== 'resume' && (
                <Action
                  variant="text"
                  disabled={pending}
                  onClick={() =>
                    void commit({ type: 'defer-objective', objectiveId: objective.id })
                  }
                >
                  Para mañana
                </Action>
              )}
            </div>
          </li>
        ))}
      </ol>
      {!compact && (
        <>
          <section className="panel learning-stack">
            <h2>Prepara la aventura final</h2>
            {preparation.length ? (
              <>
                <p>
                  Para seguir este camino guiado, practica hasta reunir dos aciertos independientes
                  sin dificultad reciente o demostrar dominio en cada preparación.
                </p>
                <ul className="learning-list">
                  {preparation.map((id) => {
                    const node = graph.nodes.get(id)!
                    return (
                      <li key={id}>
                        <a className="more" href={practiceLink(node.activity)}>
                          {node.title}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </>
            ) : (
              <Action href={practiceLink(challenge.activity)}>Abrir la aventura final</Action>
            )}
          </section>
          <section className="panel learning-stack">
            <h2>Por mundo</h2>
            <ul className="learning-list">
              {current.map((world) => (
                <li key={world.id}>
                  <a className="more" href={worldLink(world.id)}>
                    {world.title}
                  </a>
                  {world.required > 0 && (
                    <p>
                      {world.attained} de {world.required} objetivos de cuarto con dominio actual
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
          <section className="panel learning-stack">
            <h2>Objetivos con evidencia</h2>
            {chosen.length === 0 ? (
              <p>Los objetivos aparecen conforme registras tus respuestas.</p>
            ) : (
              <ul className="learning-list">
                {chosen.map(([id, report]) => {
                  const objective = graph.nodes.get(id)!
                  const waiting = readiness(objective, reports)
                  return (
                    <li key={id}>
                      <a className="more" href={practiceLink(objective.activity)}>
                        {objective.title}
                      </a>
                      <span className="status">{stages[report.stage]}</span>
                      <p>
                        {report.independent} aciertos independientes · {report.evidence} ejercicios
                        distintos · {difficultyLabels[report.difficulty.difficulty]}
                      </p>
                      {report.historic && report.stage === 'consolidating' && (
                        <p>
                          Historial: {stages[report.historic]}. Puedes reforzar lo que estás
                          practicando.
                        </p>
                      )}
                      {report.due ? (
                        <Action href={reviewLink(objective.activity)}>Repasar ahora</Action>
                      ) : (
                        report.nextReview !== undefined && (
                          <p>Repaso programado para el {date.format(report.nextReview)}.</p>
                        )
                      )}
                      {waiting.length > 0 && (
                        <p>
                          Para la ruta guiada, puedes preparar:{' '}
                          {waiting.map((candidate) => graph.nodes.get(candidate)?.title).join(', ')}
                          .
                        </p>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </section>
  )
}

export function LearningWorlds({ save, route }: { save: LocalSave; route: Route }) {
  const reports = useReports(save)!
  const graph = learningGraph()
  if (route.world) {
    const summary = worldProgress(graph, reports, route.world.id)
    const labels = new Map([...reports].map(([key, report]) => [key, stages[report.stage]]))
    return (
      <Detail
        world={route.world}
        list={!!route.list}
        save={save}
        educational={{ summary, labels }}
      />
    )
  }
  const summaries = new Map(worlds.map(({ id }) => [id, worldProgress(graph, reports, id)]))
  return <Worlds list={!!route.list} summaries={summaries} />
}
