import { BookOpen, Route } from 'lucide-react'
import { lessonFor, unitsFor, type Lesson } from '../../catalog/lessons'
import { activityFor } from '../../catalog/activities'
import type { Question } from '../../domain/education/question'
import { generate } from '../../domain/education/generator'
import type { LocalSave } from '../../domain/game/types'
import type { WorldId } from '../../catalog/math'
import { WorldActivity } from '../local/StatusCards'
import { practiceLink } from '../routes'
import { MathModel } from './MathModel'

const roles = {
  grade: 'Contenido de cuarto',
  prerequisite: 'Prerrequisito',
  reinforcement: 'Refuerzo',
  extension: 'Ampliación',
}

function ExampleModel({ lesson, question }: { lesson: Lesson; question: Question }) {
  if (question.model) return <MathModel model={question.model} />
  const [top = 0, bottom = 0] = question.operands
  if (lesson.id === 'num-ordinal')
    return (
      <ol className="ordinal-example" aria-label="Lugares de la fila">
        {Array.from({ length: bottom }, (_, i) => (
          <li key={i} aria-current={i + 1 === top ? 'true' : undefined}>
            {i + 1}.º
          </li>
        ))}
      </ol>
    )
  if (lesson.worldId === 'numeros') {
    if (['num-read', 'num-write', 'num-value', 'num-zero'].includes(lesson.id))
      return <MathModel model={{ kind: 'place', digits: [...String(top)].map(Number) }} />
    if (question.response.kind === 'match')
      return (
        <ul className="example-trail" aria-label="Parejas del ejemplo">
          {question.response.rows.map((row) => (
            <li key={row.label}>
              {row.label} →{' '}
              {question.response.kind === 'match' &&
                question.response.options.find((option) => option.id === row.expected)?.label}
            </li>
          ))}
        </ul>
      )
    return (
      <p className="example-trail">
        {lesson.id === 'num-compare'
          ? top + ' ' + question.answerLabel + ' ' + bottom
          : question.response.kind === 'order'
            ? question.answerLabel
            : question.prompt}
      </p>
    )
  }
  if (lesson.worldId === 'divisiones')
    return <MathModel model={{ kind: 'division', dividend: top, divisor: bottom }} />
  const sign = lesson.worldId === 'sumas' ? '+' : lesson.worldId === 'restas' ? '−' : '×'
  return <MathModel model={{ kind: 'columns', top, bottom, sign }} />
}

export function LessonGuide({ id, assessment }: { id: string; assessment: boolean }) {
  const lesson = lessonFor(id)
  if (!lesson || assessment) return null
  const example = generate(lesson, 'easy', 'ejemplo-v1')
  return (
    <details className="panel lesson-guide">
      <summary>
        <BookOpen aria-hidden size={20} /> Explicación y ejemplo
      </summary>
      <div className="lesson-copy">
        <p className="status">{roles[lesson.role]}</p>
        <p>{lesson.explanation}</p>
        <h2>Ejemplo resuelto</h2>
        <p>{example.prompt}</p>
        <ExampleModel lesson={lesson} question={example} />
        <ol className="solution">
          {example.solution.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
        {lesson.prerequisites.length > 0 && (
          <p>
            Antes puedes repasar{' '}
            {lesson.prerequisites.map((key) => activityFor(key)?.title).join(', ')} desde la lista
            de lecciones.
          </p>
        )}
      </div>
    </details>
  )
}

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

export function WorldLessons({ worldId, save }: { worldId: WorldId; save: LocalSave | undefined }) {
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
                <WorldActivity save={save} activityId={lesson.id} />
              </li>
            ))}
          </ol>
        </details>
      ))}
    </section>
  )
}
