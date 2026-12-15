import { useLayoutEffect, useRef, useState } from 'react'
import { diagnosticPlan } from '../../catalog/learning'
import { worlds } from '../../catalog/math'
import {
  diagnosisReports,
  nextProbe,
  type DiagnosticMove,
  type Probe,
} from '../../domain/adaptive/diagnosis'
import { evaluate } from '../../domain/education/question'
import { activeDiagnosis } from '../../domain/game/learning-state'
import type { LocalSave } from '../../domain/game/types'
import { Action, Heading } from '../../ui/Controls'
import { Questy } from '../../ui/Questy'
import { link } from '../routes'
import { AnswerInput, initialDraft } from '../practice/AnswerInput'
import { MathModel } from '../practice/MathModel'
import { solutionText } from '../practice/solutionText'
import { useLearningCommit } from './useLearningCommit'
import '../practice/practice.css'
import './learning.css'

export function DiagnosisView({
  save,
  assessment,
}: {
  save: LocalSave | undefined
  assessment: boolean
}) {
  const { commit, error, pending } = useLearningCommit(save)
  const saved = save?.state.learning
  const running = activeDiagnosis(saved)
  const closed = saved?.diagnoses.filter((item) => item.finished) ?? []
  const latest = closed.at(-1)
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const resultId = latest?.plan.id
  useLayoutEffect(() => {
    if (resultId && !running) resultHeading.current?.focus()
  }, [resultId, running])
  const question = running && nextProbe(running)
  const send = (move: DiagnosticMove) => {
    if (running) void commit({ type: 'diagnostic-step', diagnosisId: running.plan.id, move })
  }
  return (
    <section className="learning-space practice diagnostic-space">
      <Heading title="Misión diagnóstica">
        <p>
          Explora una muestra de los once mundos de Matemáticas. Puedes saltar preguntas o volver
          después.
        </p>
      </Heading>
      {error && (
        <p className="storage-message" role="alert">
          {error}
        </p>
      )}
      {!running && latest && !assessment && (
        <div className="panel learning-stack">
          <h2 ref={resultHeading} tabIndex={-1}>
            Resultados del diagnóstico
          </h2>
          <p>Estas respuestas orientan la práctica de hoy. Puedes explorar cualquier lección.</p>
          <ul className="learning-list">
            {diagnosisReports(latest).map((report) => (
              <li key={report.world}>
                <strong>
                  {worlds.find((world) => world.id === report.world)?.title ?? report.world}
                </strong>
                <span className="status">{outcomes[report.status]}</span>
                {report.entries.length > 0 && (
                  <details>
                    <summary>Ver respuestas y explicaciones</summary>
                    {report.entries.map(({ probe, value }) => (
                      <div key={probe.id} className="learning-explanation">
                        <p>{probe.question.prompt}</p>
                        <p>
                          {value.result === 'positive'
                            ? 'Respuesta correcta'
                            : value.result === 'skipped'
                              ? 'Pregunta omitida'
                              : 'Conviene revisar esta idea'}
                        </p>
                        <p>{solutionText(probe.question.answerLabel)}</p>
                        <ol className="solution">
                          {probe.question.solution.map((step) => (
                            <li key={step}>{solutionText(step)}</li>
                          ))}
                        </ol>
                      </div>
                    ))}
                  </details>
                )}
              </li>
            ))}
          </ul>
          {closed.length > 1 && <p>Misiones anteriores guardadas: {closed.length - 1}.</p>}
        </div>
      )}
      {!save ? (
        <div className="panel">
          <p>Tu perfil guarda las respuestas para que puedas continuar otro día.</p>
          <Action href={link('perfil')}>Elegir un perfil</Action>
        </div>
      ) : running && question ? (
        <div className="learning-stack">
          <p role="status">
            {running.answers.length}{' '}
            {running.answers.length === 1 ? 'pregunta registrada' : 'preguntas registradas'} ·{' '}
            {running.answers.length >= running.plan.samples.length
              ? 'Seguimiento'
              : 'Muestra inicial'}
          </p>
          <DiagnosisQuestion
            probe={question}
            key={running.plan.id + ':' + question.id}
            pending={pending}
            send={send}
          />
          <div className="learning-actions">
            <Action variant="secondary" href={link('inicio')}>
              Guardar y volver después
            </Action>
            <Action
              variant="text"
              disabled={pending}
              onClick={() => send({ type: 'finish', revision: running.answers.length })}
            >
              Terminar con lo que respondí
            </Action>
          </div>
        </div>
      ) : (
        <div className="panel learning-stack">
          <Questy pose="explain" />
          <p>
            Elige esta misión si quieres encontrar un punto de partida. Las explicaciones aparecen
            al terminar.
          </p>
          <div className="learning-actions">
            <Action
              disabled={assessment || pending}
              onClick={() => {
                const id = crypto.randomUUID()
                void commit({ type: 'diagnostic-start', plan: diagnosticPlan(id, id) })
              }}
            >
              {latest ? 'Repetir misión diagnóstica' : 'Comenzar diagnóstico'}
            </Action>
            <Action variant="secondary" href={link('ruta')}>
              Explorar mi ruta
            </Action>
          </div>
          {assessment && <p>Continúa tu evaluación abierta antes de empezar esta misión.</p>}
        </div>
      )}
    </section>
  )
}

const outcomes = {
  favorable: 'Evidencia favorable',
  difficulty: 'Conviene reforzar',
  insufficient: 'Evidencia insuficiente',
  unseen: 'Sin evaluar',
} as const

function DiagnosisQuestion({
  probe,
  pending,
  send,
}: {
  probe: Probe
  pending: boolean
  send: (move: DiagnosticMove) => void
}) {
  const [value, change] = useState(() => initialDraft(probe.question.response))
  const [error, setError] = useState('')
  const title = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => title.current?.focus(), [])
  const { question } = probe
  return (
    <section className="panel learning-stack">
      <h2 tabIndex={-1} ref={title}>
        {worlds.find((world) => world.id === probe.world)?.title}
      </h2>
      <p className="prompt">{question.prompt}</p>
      {question.model &&
        question.model.kind !== 'line' &&
        question.response.kind !== 'visual' &&
        question.response.kind !== 'scaled-line' &&
        question.response.kind !== 'basket' && <MathModel model={question.model} />}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (pending) return
          const outcome = evaluate(question, value)
          if (outcome.status === 'invalid' || outcome.status === 'incomplete') {
            setError(outcome.message)
            return
          }
          send({ type: 'answer', probeId: probe.id, response: value, at: new Date().toISOString() })
        }}
      >
        <AnswerInput
          spec={question.response}
          draft={value}
          model={question.model}
          change={change}
        />
        {error && (
          <p className="answer-warning" role="alert">
            {error}
          </p>
        )}
        <div className="learning-actions">
          <button type="submit" className="action primary" disabled={pending}>
            Registrar respuesta
          </button>
          <Action
            variant="secondary"
            disabled={pending}
            onClick={() => send({ type: 'skip', probeId: probe.id, at: new Date().toISOString() })}
          >
            Omitir pregunta
          </Action>
        </div>
      </form>
    </section>
  )
}
