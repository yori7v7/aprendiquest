import { useState } from 'react'
import { activityFor } from '../../catalog/activities'
import { learningGraph, transferTarget } from '../../catalog/learning'
import { lessonFor } from '../../catalog/lessons'
import { worlds, type WorldId } from '../../catalog/math'
import { companionReport } from '../../domain/adaptive/companion'
import { stages } from '../../domain/adaptive/mastery'
import { systemClock } from '../../domain/adaptive/policy'
import type { LocalSave } from '../../domain/game/types'
import { Action, DifficultyLabel, Heading, InfoCard, Progress } from '../../ui/Controls'
import { link, practiceLink, reviewLink } from '../routes'
import { Questy } from '../../ui/Questy'
import './companion.css'

type Report = ReturnType<typeof companionReport>
const date = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
const lessonId = (activityId: string) => {
  const lesson = lessonFor(activityId)
  return lesson?.table ? lesson.objectiveId : lesson?.id
}

function PracticeSummary({ report }: { report: Report }) {
  const { answered, first } = report
  return (
    <InfoCard title="Práctica registrada">
      <dl className="companion-metrics">
        <div>
          <dt>Lecciones practicadas</dt>
          <dd>{report.practiced}</dd>
        </div>
        <div>
          <dt>Lecciones con sesión terminada</dt>
          <dd>{report.completed}</dd>
        </div>
        <div>
          <dt>Ejercicios distintos resueltos</dt>
          <dd>{report.solved}</dd>
        </div>
        <div>
          <dt>Precisión al primer intento</dt>
          <dd>{answered ? Math.round((first * 100) / answered) + '%' : 'Sin respuestas'}</dd>
          {answered > 0 && (
            <dd className="companion-detail">
              {first} de {answered} ejercicios distintos respondidos
            </dd>
          )}
        </div>
      </dl>
      {answered > 0 && (
        <p className="companion-detail">
          De los {report.solved} resueltos, {report.independent} en evaluación independiente,{' '}
          {report.assisted} con pistas o tras corregir y {report.free} en práctica sin pistas.
        </p>
      )}
    </InfoCard>
  )
}

function ObjectiveSummary({
  report,
  assessment,
  world,
}: {
  report: Report
  assessment: boolean
  world: WorldId | undefined
}) {
  return (
    <InfoCard title="Estado de los objetivos">
      <p>{report.objectives.length} objetivos del catálogo, incluidos refuerzos y ampliaciones.</p>
      <dl className="companion-metrics">
        {Object.entries(stages).map(([id, label]) => (
          <div key={id}>
            <dt>{label}</dt>
            <dd>{report.stages[id as keyof typeof stages]}</dd>
          </div>
        ))}
      </dl>
      {world ? (
        <details>
          <summary>Ver los {report.objectives.length} objetivos</summary>
          <ul className="local-list companion-list">
            {report.objectives.map(({ node, report: objective, showDifficulty }) => (
              <li key={node.id}>
                {assessment ? (
                  <strong>{node.title}</strong>
                ) : (
                  <a href={practiceLink(node.activity)}>{node.title}</a>
                )}
                <p>
                  {stages[objective.stage]}
                  {objective.needsSupport && ' · Conviene reforzar'}
                  {objective.due && ' · Repaso pendiente'}
                </p>
                {showDifficulty && (
                  <p>
                    Dificultad sugerida <DifficultyLabel level={objective.difficulty.difficulty} />
                  </p>
                )}
              </li>
            ))}
          </ul>
        </details>
      ) : (
        <p>
          Elige un mundo para consultar sus objetivos y la dificultad sugerida cuando hay evidencia
          suficiente.
        </p>
      )}
    </InfoCard>
  )
}

function ProgressByWorld({ report, world }: { report: Report; world: WorldId | undefined }) {
  return (
    <InfoCard title="Progreso por mundo">
      <p>
        La cobertura indica qué objetivos del grado se han practicado. El dominio requiere
        confirmación independiente.
      </p>
      <ul className="companion-worlds">
        {worlds
          .filter(({ id }) => !world || id === world)
          .map(({ id, title }) => {
            const { observed, attained, required } = report.coverage(id)
            return (
              <li key={id}>
                <h3>{title}</h3>
                {required > 0 ? (
                  <>
                    <Progress label="Cobertura del grado" completed={observed} total={required} />
                    <p>
                      Dominio demostrado o retenido · {attained} de {required}
                    </p>
                  </>
                ) : (
                  <p>Desafíos integradores de los otros mundos.</p>
                )}
              </li>
            )
          })}
      </ul>
    </InfoCard>
  )
}

function NextSteps({ report, assessment }: { report: Report; assessment: boolean }) {
  const support = report.objectives.filter(({ report }) => report.needsSupport)
  return (
    <InfoCard title="Qué acompañar ahora">
      <p>
        {report.due === 1
          ? '1 objetivo con repaso pendiente'
          : report.due + ' objetivos con repaso pendiente'}
        .
      </p>
      {support.length > 0 ? (
        <details>
          <summary>Temas que conviene reforzar ({support.length})</summary>
          <ul className="companion-list local-list">
            {support.map(({ node }) => (
              <li key={node.id}>
                {assessment ? node.title : <a href={practiceLink(node.activity)}>{node.title}</a>}
              </li>
            ))}
          </ul>
        </details>
      ) : (
        <p>Por ahora no hay temas señalados para refuerzo.</p>
      )}
      {assessment ? (
        <p>Podrás abrir las sugerencias de práctica cuando termine la evaluación en curso.</p>
      ) : (
        report.recommendations.length > 0 && (
          <ul className="companion-list local-list" aria-label="Recomendaciones">
            {report.recommendations.map(({ objective, kind, reason }) => (
              <li key={objective.id}>
                <a
                  href={
                    kind === 'review'
                      ? reviewLink(objective.activity)
                      : practiceLink(objective.activity)
                  }
                >
                  {objective.title}
                </a>
                <p>{reason}</p>
              </li>
            ))}
          </ul>
        )
      )}
    </InfoCard>
  )
}

function ProfileReport({ save, assessment }: { save: LocalSave; assessment: boolean }) {
  const [world, setWorld] = useState<WorldId>()
  const report = companionReport(
    save,
    learningGraph(),
    systemClock,
    lessonId,
    transferTarget,
    world,
  )
  return (
    <>
      <div className="companion-filter">
        <p>
          Perfil activo <strong>{save.profile.alias}</strong>
        </p>
        <label>
          Filtrar por mundo
          <select
            value={world ?? ''}
            onChange={(event) => setWorld(worlds.find(({ id }) => id === event.target.value)?.id)}
          >
            <option value="">Todos los mundos</option>
            {worlds.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
      </div>
      {report.answered === 0 && (
        <p className="tip">
          Aquí aparecerán los avances cuando haya respuestas registradas en esta selección.
        </p>
      )}
      {assessment && <p>Los resultados de una evaluación en curso se mostrarán al terminarla.</p>}
      <PracticeSummary report={report} />
      <NextSteps report={report} assessment={assessment} />
      <ObjectiveSummary report={report} assessment={assessment} world={world} />
      <ProgressByWorld report={report} world={world} />
      <InfoCard title="Días de práctica y sesiones recientes">
        <p>
          {report.week} de los últimos 7 días con práctica · {report.days} en total en el perfil.
        </p>
        {report.recent.length ? (
          <ul className="local-list companion-list" aria-label="Sesiones recientes">
            {report.recent.map((session) => (
              <li key={session.id}>
                <strong>{activityFor(session.activity)?.title ?? 'Actividad anterior'}</strong>
                <p>
                  {date.format(session.at)} ·{' '}
                  {session.mode === 'assessment' ? 'Evaluación independiente' : 'Práctica'}
                  {' · '}
                  {session.status === 'complete'
                    ? 'Terminada'
                    : session.status === 'active'
                      ? 'En curso'
                      : 'Interrumpida'}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p>No hay sesiones con respuestas registradas en esta selección.</p>
        )}
      </InfoCard>
    </>
  )
}

export function Companion({
  save,
  assessment,
}: {
  save: LocalSave | undefined
  assessment: boolean
}) {
  return (
    <section className="local-page companion">
      <Heading title="Acompañamiento">
        <p>Consulta lo que se ha practicado, lo que ya se comprende y qué conviene repasar.</p>
      </Heading>
      {save ? (
        <ProfileReport key={save.id} save={save} assessment={assessment} />
      ) : (
        <InfoCard title="Elige a quién acompañar">
          <div className="tip">
            <Questy pose="welcome" />
            <p>Selecciona o crea un perfil para consultar sus avances.</p>
          </div>
          <Action href={link('perfil')}>Ir a Perfil</Action>
        </InfoCard>
      )}
      <InfoCard title="Datos de este navegador">
        <p>
          El avance se guarda aquí. Borrar los datos del navegador puede eliminarlo. Guarda un
          respaldo si quieres conservar una copia.
        </p>
        <div className="local-actions">
          <Action href={link('perfil')} variant="secondary">
            Cambiar o eliminar perfil
          </Action>
          <Action href={link('configuracion')} variant="secondary">
            Preferencias y respaldos
          </Action>
        </div>
      </InfoCard>
    </section>
  )
}
