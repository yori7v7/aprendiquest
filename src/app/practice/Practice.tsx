import { evidenceKey } from '../../domain/education/question'
import { useState, type Dispatch, type SetStateAction } from 'react'
import { ArrowLeft, ArrowRight, Compass, Pencil } from 'lucide-react'
import { pilots, type Pilot } from '../../catalog/pilots'
import { activityFor } from '../../catalog/activities'
import { transferTarget } from '../../catalog/learning'
import { indexEvidence } from '../../domain/adaptive/evidence'
import { recommendDifficulty } from '../../domain/adaptive/difficulty'
import { prepareReview } from '../../domain/adaptive/review'
import { worlds } from '../../catalog/math'
import { difficulties, difficultyLabels } from '../../domain/education/generator'
import type { Difficulty } from '../../domain/exercises'
import { freshSession, transition, type Mode, type Session } from '../../domain/education/session'
import { Heading, Action } from '../../ui/Controls'
import { WorldArt } from '../../ui/Scenery'
import { link, practiceLink, worldLink } from '../routes'
import { LessonGuide } from './LessonGuide'
import { TableLinks } from './LessonDirectory'
import { Exercise } from './Exercise'
import { activeFor, profileGeneration, type Command, type LocalSave } from '../../domain/game/types'
import { localDay } from '../../domain/game/dates'
import { wallet } from '../../domain/game/reward-rules'
import { progress } from '../../infra/progress'
import { Questy } from '../../ui/Questy'

export type GuestAssessment = { activityId: string; state: Session }
type Access = {
  assessmentId: string | undefined
  review: boolean
  guestAssessment: GuestAssessment | null
  setGuestAssessment: Dispatch<SetStateAction<GuestAssessment | null>>
}
export function Practice({
  pilot,
  save,
  ...access
}: { pilot: Pilot | undefined; save: LocalSave | undefined } & Access) {
  if (pilot) return <PracticeActivity key={pilot.id} pilot={pilot} save={save} {...access} />
  return (
    <section className="practice">
      <Heading title="Práctica">
        <p>
          Elige una actividad y aprende a tu ritmo. Puedes usar pistas o resolver por tu cuenta.
        </p>
      </Heading>
      {save?.state.sessions.some((s) => s.status === 'active') && (
        <div className="storage-message">
          <p>Continúa una sesión guardada desde su actividad.</p>
          <ul>
            {save.state.sessions
              .filter((s) => s.status === 'active')
              .map((record) => (
                <li key={record.state.settings.id}>
                  <a className="more" href={practiceLink(record.activityId)}>
                    {activityFor(record.activityId)?.title ?? record.activityId}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      )}
      <nav className="panel practice-worlds" aria-label="Lecciones por mundo">
        <h2>Aprende en los mundos</h2>
        <ul>
          {worlds
            .filter((w) => w.availability === 'available')
            .map((w) => (
              <li key={w.id}>
                <a href={worldLink(w.id)}>{w.title}</a>
              </li>
            ))}
        </ul>
      </nav>
      <p className="local-actions">
        <Action variant="secondary" href={link('ruta')}>
          Mi ruta
        </Action>
        <Action variant="secondary" href={link('ayuda')}>
          Biblioteca de ayuda
        </Action>
      </p>
      <h2>Actividades rápidas</h2>
      <ul className="pilot-list">
        {pilots.map((p) => (
          <li key={p.id}>
            <a className="pilot-card" href={practiceLink(p.id)}>
              <WorldArt id={p.worldId} />
              <span>
                <strong>{p.title}</strong>
                <span>{p.objective}</span>
              </span>
              <ArrowRight aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PracticeActivity({
  pilot,
  save,
  assessmentId,
  guestAssessment,
  review,
  setGuestAssessment,
}: { pilot: Pilot; save: LocalSave | undefined } & Access) {
  const [guest, setGuest] = useState<Session | null>(null)
  const [opened, setOpened] = useState('')
  const [starting, setStarting] = useState(false)
  const saved = save && activeFor(save.state, pilot.id)
  const openedRecord = save?.state.sessions.find(
    (record) => record.state.settings.id === opened && record.status !== 'abandoned',
  )
  const guestExam = guestAssessment?.activityId === pilot.id ? guestAssessment.state : undefined
  const session = save ? openedRecord?.state : (guestExam ?? guest)
  const commit = async (command: Command) => {
    if (!save) return
    setError('')
    try {
      return await progress.commit(save.id, command, profileGeneration(save))
    } catch (e) {
      setError(
        e instanceof Error && e.name !== 'QuotaExceededError'
          ? e.message
          : 'No pudimos guardar el cambio. El avance confirmado quedó intacto.',
      )
    }
  }
  const isReview = review && !!save
  const reviewContext =
    isReview || saved?.state.settings.purpose === 'review' || session?.settings.purpose === 'review'
  const [suggested] = useState(() =>
    recommendDifficulty(
      save ? (indexEvidence(save.state.sessions, transferTarget).get(pilot.objectiveId) ?? []) : [],
    ),
  )
  const [difficulty, setDifficulty] = useState<Difficulty>(
    isReview && ['beginner', 'easy'].includes(suggested.difficulty)
      ? 'intermediate'
      : suggested.difficulty,
  )
  const [mode, setMode] = useState<Mode>(isReview ? 'assessment' : 'practice')
  const [error, setError] = useState('')
  const world = worlds.find((w) => w.id === pilot.worldId)!
  const begin = async () => {
    if (starting) return
    setStarting(true)
    const id = crypto.randomUUID()
    try {
      const settings = {
        id,
        seed: id,
        difficulty,
        mode,
        count: mode === 'assessment' ? 10 : 5,
      }
      const known = new Set(
        save?.state.sessions
          .filter((entry) =>
            entry.state.queue.some(({ question }) => question.objectiveId === pilot.objectiveId),
          )
          .flatMap((entry) => entry.state.queue.map(({ question }) => evidenceKey(question))),
      )
      const state = isReview ? prepareReview(pilot, settings, known) : freshSession(pilot, settings)
      if (save) {
        const committed = await commit({
          type: 'start',
          activityId: pilot.id,
          worldId: pilot.worldId,
          state,
          day: localDay(),
        })
        if (committed && activeFor(committed.state, pilot.id)?.state.settings.id === id)
          setOpened(id)
      } else if (mode === 'assessment') setGuestAssessment({ activityId: pilot.id, state })
      else setGuest(state)
    } catch {
      setError('No pudimos preparar la actividad. Intenta iniciar otra vez.')
    } finally {
      setStarting(false)
    }
  }
  return (
    <section className="practice">
      <div className="practice-links">
        <a className="more" href={link('practica')}>
          <ArrowLeft aria-hidden size={18} /> Práctica
        </a>
        <a className="more" href={worldLink(world.id)}>
          <Compass aria-hidden size={18} /> {world.title}
        </a>
      </div>
      <Heading title={pilot.title}>
        <p>{pilot.objective}</p>
      </Heading>
      {error && (
        <p className="storage-message" role="alert">
          {error}
        </p>
      )}
      {reviewContext && <p className="status">Repaso independiente</p>}
      {assessmentId === 'diagnostico' && (
        <p className="storage-message">
          Para iniciar otra evaluación,{' '}
          <a className="more" href={link('diagnostico')}>
            regresa al diagnóstico
          </a>
          .
        </p>
      )}
      <LessonGuide
        id={pilot.id}
        assessment={assessmentId !== undefined || (isReview && session?.stage !== 'complete')}
      />
      {!session && <TableLinks id={pilot.id} save={save} />}
      {!save && guestExam && guestExam.stage !== 'complete' && (
        <Action
          variant="secondary"
          onClick={() => {
            if (window.confirm('¿Terminar la evaluación de invitado?')) setGuestAssessment(null)
          }}
        >
          Abandonar evaluación
        </Action>
      )}
      {session ? (
        <Exercise
          session={session}
          award={
            save && session.settings.purpose !== 'review'
              ? wallet(
                  save.state.rewards.filter((event) => event.evidenceId === session.settings.id),
                )
              : undefined
          }
          onEvent={(event) => {
            if (save) {
              void commit({ type: 'step', sessionId: session.settings.id, event, day: localDay() })
            } else if (guestExam) {
              setGuestAssessment((prev) =>
                prev?.activityId === pilot.id
                  ? { ...prev, state: transition(prev.state, event) }
                  : prev,
              )
            } else setGuest((prev) => (prev ? transition(prev, event) : prev))
          }}
          restart={() => {
            setGuest(null)
            if (guestExam) setGuestAssessment(null)
            setOpened('')
          }}
        />
      ) : saved ? (
        <div className="panel resume-card">
          <Questy pose="explain" />
          <h2>Sesión guardada</h2>
          <p>
            Ejercicio {saved.state.index + 1} de {saved.state.queue.length} ·{' '}
            {saved.state.settings.purpose === 'review'
              ? 'Repaso independiente'
              : saved.state.settings.mode === 'assessment'
                ? 'Evaluación independiente'
                : 'Práctica con ayuda'}
            .
          </p>
          <p>Tus respuestas, pistas y recompensas se conservan.</p>
          <div className="local-actions">
            <Action onClick={() => setOpened(saved.state.settings.id)}>Continuar sesión</Action>
            <Action
              variant="secondary"
              onClick={() => {
                if (
                  window.confirm(
                    '¿Abandonar esta sesión? Los intentos y recompensas confirmados quedarán en tu historial.',
                  )
                )
                  void commit({
                    type: 'abandon',
                    sessionId: saved.state.settings.id,
                    day: localDay(),
                  })
              }}
            >
              Abandonar sesión
            </Action>
          </div>
        </div>
      ) : (
        <div className="panel setup">
          <WorldArt id={world.id} />
          <div>
            <h2>Prepara tu actividad</h2>
            {isReview ? (
              <p>Dificultad del repaso: {difficultyLabels[difficulty]}</p>
            ) : (
              <>
                <label htmlFor="nivel">Dificultad</label>
                <select
                  id="nivel"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                >
                  {difficulties.map((level) => (
                    <option key={level} value={level}>
                      {difficultyLabels[level]}
                    </option>
                  ))}
                </select>
              </>
            )}
            {save && !isReview && <p>{suggested.reason}</p>}
            {!isReview && (
              <>
                <label htmlFor="modo">Modo</label>
                <select id="modo" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
                  <option value="practice">Práctica con ayuda</option>
                  <option value="assessment">Evaluación independiente</option>
                </select>
              </>
            )}
            <p>
              {isReview
                ? 'Cinco ejercicios sin pistas. Las explicaciones aparecen al terminar.'
                : mode === 'practice'
                  ? 'Cinco ejercicios con pistas y opción de volver a intentar.'
                  : 'Diez ejercicios, un intento por pregunta. Podrás ver las soluciones al terminar.'}{' '}
              {save
                ? 'Tu avance confirmado queda guardado.'
                : 'Sin perfil, la sesión se reinicia si recargas o sales.'}
            </p>
            {!save && mode === 'assessment' && assessmentId !== undefined && (
              <p>
                <a href={practiceLink(assessmentId)}>Ya tienes una evaluación en curso.</a>
              </p>
            )}
            <button
              className="action primary"
              type="button"
              onClick={() => void begin()}
              disabled={
                starting ||
                (mode === 'assessment' && assessmentId === 'diagnostico') ||
                (!save && mode === 'assessment' && assessmentId !== undefined)
              }
            >
              <Pencil aria-hidden size={20} /> Iniciar actividad
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
