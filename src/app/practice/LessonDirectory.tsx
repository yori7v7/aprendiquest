import { Route } from 'lucide-react'
import { lessonFor, unitsFor } from '../../catalog/lessons'
import { activityFor } from '../../catalog/activities'
import type { WorldId } from '../../catalog/math'
import type { LocalSave } from '../../domain/game/types'
import { WorldActivity } from '../local/StatusCards'
import { practiceLink } from '../routes'
import './practice.css'

const tables = ['mul-table', ...Array.from({ length: 10 }, (_, i) => 'mul-table-' + (i + 1))]
export function TableLinks({ id, save }: { id: string; save: LocalSave | undefined }) {
  if (!tables.includes(id)) return null
  return (
    <details className="panel lesson-guide table-picker">
      <summary>Tablas para practicar</summary>
      <p>
        Combina tablas o enfócate en una. También puedes practicar con{' '}
        <a href={practiceLink('mul-missing')}>factores faltantes</a>.
      </p>
      <ul>
        {tables.map((key, i) => (
          <li key={key}>
            <a
              className="action secondary"
              href={practiceLink(key)}
              aria-current={key === id ? 'page' : undefined}
            >
              {i ? 'Tabla del ' + i : 'Tablas combinadas'}
            </a>
            <WorldActivity save={save} activityId={key} />
          </li>
        ))}
      </ul>
    </details>
  )
}

export function WorldLessons({
  worldId,
  save,
  learningLabels,
}: {
  worldId: WorldId
  save: LocalSave | undefined
  learningLabels?: ReadonlyMap<string, string> | undefined
}) {
  const units = unitsFor(worldId)
  if (!units.size) return null
  const records = save?.state.sessions ?? []
  const items = [...units.values()].flat()
  const ids = new Set(items.map((lesson) => lesson.id))
  const completed = new Set(
    records
      .filter((s) => s.worldId === worldId && s.status === 'complete')
      .map((s) => activityFor(s.activityId)?.objectiveId)
      .filter((id) => id && ids.has(id)),
  )
  const active = records.find(
    (s) => s.worldId === worldId && s.status === 'active' && lessonFor(s.activityId),
  )
  return (
    <section className="panel world-lessons" aria-labelledby="lessons-title">
      <h2 id="lessons-title">
        <Route aria-hidden size={22} /> Ruta de aprendizaje
      </h2>
      <p>
        {items.length} lecciones · Empieza por la primera unidad o elige la que quieras practicar.
      </p>
      {save && (
        <p>
          {completed.size} de {items.length} lecciones con una sesión terminada.
        </p>
      )}
      {active && (
        <p>
          <a className="action secondary" href={practiceLink(active.activityId)}>
            Continuar sesión guardada
          </a>
        </p>
      )}
      {[...units].map(([title, lessons], i) => (
        <details key={title} open={i === 0 || undefined}>
          <summary>
            {title} <span>{lessons.length} lecciones</span>
          </summary>
          <ol>
            {lessons.map((lesson) => (
              <li key={lesson.id}>
                <a href={practiceLink(lesson.id)}>{lesson.title}</a>
                <p>{lesson.objective}</p>
                {learningLabels?.has(lesson.id) && (
                  <span className="status">{learningLabels.get(lesson.id)}</span>
                )}
                <WorldActivity save={save} activityId={lesson.id} />
              </li>
            ))}
          </ol>
        </details>
      ))}
    </section>
  )
}
