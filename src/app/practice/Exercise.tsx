import { useLayoutEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { ArrowRight, Check, Lightbulb } from 'lucide-react'
import { current, summarize, transition, type Session } from '../../domain/education/session'
import { difficultyLabels } from '../../domain/education/generator'
import { Action, Progress } from '../../ui/Controls'
import { Questy } from '../../ui/Questy'
import { AnswerInput, initialDraft, type Draft } from './AnswerInput'
import { link } from '../routes'

type Props = {
  session: Session
  update: Dispatch<SetStateAction<Session | null>>
  restart: () => void
}
export function Exercise({ session, update, restart }: Props) {
  const presentation = current(session)
  return session.stage === 'complete' ? (
    <Summary session={session} restart={restart} />
  ) : (
    <QuestionStep key={presentation.id} session={session} update={update} />
  )
}

function QuestionStep({ session, update }: Omit<Props, 'restart'>) {
  const { id, question } = current(session)
  const [draft, change] = useState<Draft>(() => initialDraft(question.response))
  const focus = useRef<HTMLHeadingElement>(null)
  const stage = session.stage
  useLayoutEffect(() => focus.current?.focus(), [stage])
  type Command = 'hint' | 'retry' | 'next' | 'submit'
  const send = (type: Command) => {
    const base = { presentationId: id, revision: session.revision }
    const event =
      type === 'submit'
        ? { ...base, type, response: draft, at: new Date().toISOString() }
        : { ...base, type }
    update((prev) => (prev ? transition(prev, event) : prev))
  }
  const assessment = session.settings.mode === 'assessment'
  const scored = session.outcome && 'feedback' in session.outcome ? session.outcome : undefined
  const canRetry = !assessment && scored?.status === 'incorrect'
  const completed = session.index + (stage === 'feedback' && !canRetry ? 1 : 0)
  return (
    <div className="exercise">
      <div className="session-bar">
        <span className="status">{difficultyLabels[session.settings.difficulty]}</span>
        <Progress label="Avance" completed={completed} total={session.queue.length} />
      </div>
      <div className="panel question-panel" data-presentation={id}>
        <h2 ref={focus} tabIndex={-1}>
          {stage === 'feedback'
            ? assessment
              ? 'Respuesta registrada'
              : scored?.status === 'correct'
                ? '¡Bien hecho!'
                : 'Revisemos la respuesta'
            : 'Ejercicio ' + (session.index + 1) + ' de ' + session.queue.length}
        </h2>
        <p className="prompt">{question.prompt}</p>
        {stage === 'answer' ? (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                send('submit')
              }}
            >
              <AnswerInput spec={question.response} draft={draft} change={change} />
              {session.outcome && (
                <p className="answer-warning" role="alert">
                  {session.outcome.message}
                </p>
              )}
              <div className="exercise-actions">
                <button type="submit" className="action primary">
                  <Check aria-hidden size={20} /> {assessment ? 'Registrar respuesta' : 'Comprobar'}
                </button>
                {!assessment && session.hints < question.hints.length && (
                  <Action variant="secondary" onClick={() => send('hint')}>
                    <Lightbulb aria-hidden size={20} /> {session.hints ? 'Otra pista' : 'Ver pista'}
                  </Action>
                )}
              </div>
            </form>
            {!assessment && session.hints > 0 && (
              <aside className="exercise-feedback" aria-live="polite">
                <Questy pose="think" />
                <div>
                  <h3>Pista {session.hints}</h3>
                  <p>{question.hints[session.hints - 1]}</p>
                </div>
              </aside>
            )}
          </>
        ) : (
          <>
            {assessment ? (
              <p>Podrás revisar el resultado y las soluciones al terminar.</p>
            ) : (
              scored && (
                <aside className="exercise-feedback">
                  <Questy pose={scored.status === 'correct' ? 'cheer' : 'support'} />
                  <div>
                    <p>{scored.message}</p>
                    <p>
                      <strong>Respuesta:</strong> {question.answerLabel}
                    </p>
                    <ol className="solution">
                      {scored.feedback.explanation.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ol>
                  </div>
                </aside>
              )
            )}
            <div className={canRetry ? 'exercise-actions review-actions' : 'exercise-actions'}>
              {canRetry && (
                <Action
                  variant="secondary"
                  onClick={() => {
                    change(initialDraft(question.response))
                    send('retry')
                  }}
                >
                  Volver a intentar
                </Action>
              )}
              <Action onClick={() => send('next')}>
                {session.index === session.queue.length - 1 ? 'Ver resumen' : 'Siguiente ejercicio'}{' '}
                <ArrowRight aria-hidden size={20} />
              </Action>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Summary({ session, restart }: { session: Session; restart: () => void }) {
  const result = summarize(session)
  const focus = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => focus.current?.focus(), [])
  return (
    <div className="panel session-summary">
      <h2 ref={focus} tabIndex={-1}>
        Resumen de tu actividad
      </h2>
      <div className="exercise-feedback">
        <Questy pose="cheer" />
        <div>
          <p>¡Terminaste el recorrido!</p>
          <ul className="session-metrics">
            <li>
              <strong>
                {result.correct} de {result.total}
              </strong>{' '}
              ejercicios correctos
            </li>
            <li>
              <strong>{result.first}</strong> aciertos al primer intento
            </li>
            <li>
              <strong>{result.submitted}</strong> intentos registrados
            </li>
            {session.settings.mode === 'practice' && (
              <li>
                <strong>{result.hints}</strong> pistas consultadas
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="solutions">
        {session.queue.map(({ id, question }, index) => {
          const attempts = session.attempts.filter((a) => a.presentationId === id)
          return (
            <details key={id}>
              <summary>
                Ejercicio {index + 1} ·{' '}
                {attempts.some((a) => a.correct) ? 'Correcto' : 'Para repasar'}
              </summary>
              <p>{question.prompt}</p>
              <p>
                <strong>Respuesta:</strong> {question.answerLabel}
              </p>
              <ol className="solution">
                {question.solution.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ol>
            </details>
          )
        })}
      </div>
      <div className="exercise-actions">
        <Action onClick={restart}>Nueva sesión</Action>
        <Action variant="secondary" href={link('practica')}>
          Ver otras actividades
        </Action>
      </div>
    </div>
  )
}
