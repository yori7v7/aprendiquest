import { BookOpen } from 'lucide-react'
import { useState } from 'react'
import { lessons, lessonFor, unitsFor } from '../../catalog/lessons'
import { worlds } from '../../catalog/math'
import { Action, Heading } from '../../ui/Controls'
import { link, practiceLink } from '../routes'
import './practice.css'
import { LessonGuide } from './LessonGuide'

export function HelpLibrary({ assessmentId }: { assessmentId: string | undefined }) {
  const [current, setCurrent] = useState('')
  const selected = lessonFor(current)
  return (
    <section className="help-library">
      <Heading title="Biblioteca de ayuda">
        <p>Busca conceptos, ejemplos y procedimientos de los mundos de AprendiQuest.</p>
      </Heading>
      {assessmentId ? (
        <div className="panel" role="status">
          <p>La ayuda estará disponible cuando termines la evaluación independiente.</p>
          <Action
            href={assessmentId === 'diagnostico' ? link('diagnostico') : practiceLink(assessmentId)}
          >
            Volver a mi evaluación
          </Action>
        </div>
      ) : (
        <>
          <div className="panel">
            <label htmlFor="help-lesson">Concepto o procedimiento</label>
            <select
              id="help-lesson"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
            >
              <option value="">Elige una lección</option>
              {worlds.map((world) => (
                <optgroup key={world.id} label={world.title}>
                  {lessons
                    .filter((lesson) => lesson.worldId === world.id)
                    .map((lesson) => (
                      <option key={lesson.id} value={lesson.id}>
                        {lesson.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>
          {selected ? (
            <>
              <h2>{selected.title}</h2>
              <LessonGuide key={selected.id} id={selected.id} assessment={false} expanded />
              <Action variant="secondary" href={practiceLink(selected.id)}>
                Practicar esta lección
              </Action>
            </>
          ) : (
            <div className="panel">
              <h2>
                <BookOpen aria-hidden size={20} /> Encuentra ayuda por mundo
              </h2>
              {worlds.map((world) => (
                <details key={world.id}>
                  <summary>{world.title}</summary>
                  {Array.from(unitsFor(world.id), ([unit, items]) => (
                    <div key={unit}>
                      <h3>{unit}</h3>
                      <div className="help-links">
                        {items.map((lesson) => (
                          <button
                            type="button"
                            key={lesson.id}
                            className="action text"
                            onClick={() => {
                              setCurrent(lesson.id)
                              document.getElementById('help-lesson')?.focus()
                            }}
                          >
                            {lesson.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </details>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
