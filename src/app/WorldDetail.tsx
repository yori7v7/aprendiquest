import { ArrowLeft, ArrowRight } from 'lucide-react'
import { worlds } from '../catalog/math'
import { unitsFor } from '../catalog/lessons'
import { pilotsFor } from '../catalog/pilots'
import type { LocalSave } from '../domain/game/types'
import { WorldLessons } from './practice/LessonDirectory'
import { WorldActivity } from './local/StatusCards'
import { Heading, Action, Status, InfoCard } from '../ui/Controls'
import { Questy } from '../ui/Questy'
import { Objectives } from '../ui/TopicDialog'
import { WorldArt } from '../ui/Scenery'
import { link, listLink, worldLink, practiceLink } from './routes'
import { NumberTag, EducationalLine, type EducationalSummary, type World } from './Worlds'

export default function Detail({
  world,
  list,
  save,
  educational,
}: {
  world: World
  list: boolean
  save: LocalSave | undefined
  educational?: { summary: EducationalSummary; labels: ReadonlyMap<string, string> }
}) {
  const index = worlds.indexOf(world)
  const activities = pilotsFor(world.id)
  const prev = worlds[index - 1]
  const next = worlds[index + 1]
  return (
    <div className="detail">
      <a className="more back" href={list ? listLink : link('mundos')}>
        <ArrowLeft aria-hidden size={20} />
        Volver {list ? 'a la lista' : 'al mapa'}
      </a>
      <div className="banner">
        <WorldArt id={world.id} />
        <div>
          <div className="world-labels">
            <NumberTag world={world} />
            <Status value={world.availability} />
          </div>
          <Heading title={world.title}>
            <p>{world.description}</p>
          </Heading>
        </div>
      </div>
      <div className="columns">
        <InfoCard title="¿Qué aprenderás?">
          <Objectives items={world.objectives} />
        </InfoCard>
        <aside className="tip">
          <Questy pose={world.id === 'fracciones' ? 'think' : 'explain'} />
          <div>
            <h2>Pista de Questy</h2>
            <p>{world.clue}</p>
          </div>
        </aside>
      </div>
      {educational && educational.summary.required > 0 && (
        <div className="panel">
          <h2>Progreso educativo</h2>
          <EducationalLine summary={educational.summary} />
          <p>
            {educational.summary.observed} de {educational.summary.required} objetivos explorados
          </p>
        </div>
      )}
      <WorldLessons worldId={world.id} save={save} learningLabels={educational?.labels} />
      {activities.length > 0 ? (
        <InfoCard title="Actividades iniciales">
          <p>
            {world.availability === 'available'
              ? 'Retoma las actividades rápidas de este mundo.'
              : 'Prueba estas actividades mientras seguimos preparando el resto del mundo.'}
          </p>
          <ul>
            {activities.map((activity) => (
              <li key={activity.id}>
                <a className="more" href={practiceLink(activity.id)}>
                  {activity.title}
                  <ArrowRight aria-hidden size={18} />
                </a>
                {educational?.labels.has(activity.objectiveId) && (
                  <span className="status">{educational.labels.get(activity.objectiveId)}</span>
                )}
                <WorldActivity save={save} activityId={activity.id} />
              </li>
            ))}
          </ul>
        </InfoCard>
      ) : unitsFor(world.id).size === 0 ? (
        <p className="notice">
          Estamos creando las actividades de este mundo. Mientras tanto, puedes visitar los demás.
        </p>
      ) : null}
      <div className="spread steps">
        {prev && (
          <Action variant="secondary" href={worldLink(prev.id, list)}>
            <ArrowLeft aria-hidden />
            Anterior
          </Action>
        )}
        {next && (
          <Action href={worldLink(next.id, list)}>
            Siguiente
            <ArrowRight aria-hidden />
          </Action>
        )}
      </div>
    </div>
  )
}
