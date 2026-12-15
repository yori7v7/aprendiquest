import { solutionText } from './solutionText'
import { BookOpen } from 'lucide-react'
import type { WorldId } from '../../catalog/math'
import { lessonFor, type Lesson } from '../../catalog/lessons'
import { activityFor } from '../../catalog/activities'
import type { Question } from '../../domain/education/question'
import { generate } from '../../domain/education/generator'
import { MathModel } from './MathModel'

const roles = {
  grade: 'Contenido de cuarto',
  prerequisite: 'Prerrequisito',
  reinforcement: 'Refuerzo',
  extension: 'Ampliación',
}

function ExampleModel({ lesson, question }: { lesson: Lesson; question: Question }) {
  if (question.model) return <MathModel model={question.model} explore />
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
  if (
    lesson.worldId === 'sumas' ||
    lesson.worldId === 'restas' ||
    lesson.worldId === 'multiplicacion'
  ) {
    const sign = lesson.worldId === 'sumas' ? '+' : lesson.worldId === 'restas' ? '−' : '×'
    return <MathModel model={{ kind: 'columns', top, bottom, sign }} />
  }
  return null
}

const commonErrors: Partial<Record<WorldId, string>> = {
  fracciones:
    'Si sumaste denominadores, vuelve a mirar el tamaño de cada parte. Primero usa partes del mismo tamaño.',
  decimales: 'Si las cifras se movieron de lugar, revisa que los puntos decimales estén alineados.',
  geometria: 'Un cuadrado también cumple las propiedades de un rectángulo y de un rombo.',
  medidas:
    'El perímetro cuenta longitudes del borde y el área cuenta unidades cuadradas cubiertas.',
  tiempo:
    'Si contaste 100 minutos como una hora, cambia el grupo por 60 minutos y revisa la duración.',
  datos: 'La moda indica una categoría; el número más alto de registros es su frecuencia.',
  aventura:
    'Si se mezclan cantidades, escribe la unidad y el resultado de cada etapa antes de seguir.',
}

export function LessonGuide({
  id,
  assessment,
  expanded,
}: {
  id: string
  assessment: boolean
  expanded?: boolean
}) {
  const lesson = lessonFor(id)
  if (!lesson || assessment) return null
  const example = generate(lesson, 'easy', 'ejemplo-v1')
  return (
    <details className="panel lesson-guide" open={expanded}>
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
            <li key={i}>{solutionText(step)}</li>
          ))}
        </ol>
        {expanded && (
          <aside>
            <h3>Qué conviene revisar</h3>
            {commonErrors[lesson.worldId] && <p>{commonErrors[lesson.worldId]}</p>}
            <ul>
              {example.hints.map((hint) => (
                <li key={hint}>{hint}</li>
              ))}
            </ul>
          </aside>
        )}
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
