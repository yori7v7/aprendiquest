import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Lightbulb } from 'lucide-react'
import { current, summarize, type Session, type SessionEvent } from '../../domain/education/session'
import { defaultPolicy } from '../../domain/learning'
import { difficultyLabels } from '../../domain/education/generator'
import { Action, Progress } from '../../ui/Controls'
import { Questy } from '../../ui/Questy'
import { AnswerInput, initialDraft, type Draft } from './AnswerInput'
import { Frequencies } from './ComplementPanel'
import { MathModel } from './MathModel'
import { link } from '../routes'
import { solutionText } from './solutionText'

type Props = {
  session: Session
  onEvent: (event: SessionEvent) => void
  award?: { xp: number; coins: number; stars: number } | undefined
  restart: () => void
}
export function Exercise({ session, onEvent, restart, award }: Props) {
  const presentation = current(session)
  return session.stage === 'complete' ? (
    <Summary session={session} restart={restart} award={award} />
  ) : (
    <QuestionStep key={presentation.id} session={session} onEvent={onEvent} />
  )
}

function QuestionStep({ session, onEvent }: Pick<Props, 'session' | 'onEvent'>) {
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
    onEvent(event)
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
        {question.model?.kind === 'frequencies' &&
          (question.model.buildLabels || question.key.activityId === 'data-scale') && (
            <Frequencies
              key={id}
              model={question.model}
              explore={false}
              trial={draft as readonly string[]}
              readScale={question.key.activityId === 'data-scale'}
            />
          )}
        {question.model &&
          !(
            question.model.kind === 'frequencies' &&
            (question.model.buildLabels || question.key.activityId === 'data-scale')
          ) &&
          question.model.kind !== 'line' &&
          question.response.kind !== 'basket' &&
          question.response.kind !== 'scaled-line' &&
          !(
            question.response.kind === 'visual' &&
            ['portions', 'hundred'].includes(question.model.kind)
          ) && <MathModel model={question.model} />}
        {stage === 'answer' ? (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                send('submit')
              }}
            >
              <AnswerInput
                spec={question.response}
                draft={draft}
                change={change}
                model={question.model}
              />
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
                      <strong>Respuesta:</strong> {solutionText(question.answerLabel)}
                    </p>
                    <ol className="solution">
                      {scored.feedback.explanation.map((line, i) => (
                        <li key={i}>{solutionText(line)}</li>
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

function Summary({ session, restart, award }: Pick<Props, 'session' | 'restart' | 'award'>) {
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
          {session.settings.purpose === 'review' ? (
            <p>Repaso registrado en tu ruta.</p>
          ) : (
            session.settings.mode === 'assessment' && (
              <p>
                {result.independent >= defaultPolicy.requiredIndependent
                  ? 'Evaluación aprobada.'
                  : 'Puedes volver a prepararte para la evaluación.'}{' '}
                {result.independent} de {result.total} aciertos independientes.
              </p>
            )
          )}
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
      {award && (
        <aside className="earned-summary">
          <strong>Recompensas de la sesión</strong>
          <p>
            +{award.xp} XP · +{award.coins} monedas · +{award.stars} estrellas
          </p>
          {award.xp === 0 && award.coins === 0 && (
            <p>Puedes seguir practicando aunque la sesión no dé más recompensas.</p>
          )}
        </aside>
      )}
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
                <strong>Respuesta:</strong> {solutionText(question.answerLabel)}
              </p>
              <ol className="solution">
                {question.solution.map((line, i) => (
                  <li key={i}>{solutionText(line)}</li>
                ))}
              </ol>
            </details>
          )
        })}
      </div>
      <div className="exercise-actions">
        <Action onClick={restart}>Nueva sesión</Action>
        {session.settings.purpose === 'review' && (
          <Action variant="secondary" href={link('ruta')}>
            Volver a mi ruta
          </Action>
        )}
        <Action variant="secondary" href={link('practica')}>
          Ver otras actividades
        </Action>
      </div>
    </div>
  )
}
