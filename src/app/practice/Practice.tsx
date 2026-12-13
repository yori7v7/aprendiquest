import { useState } from 'react'
import { ArrowLeft, ArrowRight, Compass, Pencil } from 'lucide-react'
import { pilots, type Pilot } from '../../catalog/pilots'
import { worlds } from '../../catalog/math'
import { difficulties, difficultyLabels } from '../../domain/education/generator'
import type { Difficulty } from '../../domain/exercises'
import { startSession, type Mode, type Session } from '../../domain/education/session'
import { Heading, Action } from '../../ui/Controls'
import { WorldArt } from '../../ui/Scenery'
import { link, practiceLink, worldLink } from '../routes'
import { Exercise } from './Exercise'
import './practice.css'

export function Practice({ pilot }: { pilot: Pilot | undefined }) {
  if (pilot) return <PracticeActivity pilot={pilot} />
  return (
    <section className="practice">
      <Heading title="Práctica">
        <p>
          Elige una actividad y aprende a tu ritmo. Puedes usar pistas o resolver por tu cuenta.
        </p>
      </Heading>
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

function PracticeActivity({ pilot }: { pilot: Pilot }) {
  const [session, setSession] = useState<Session | null>(null)
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner')
  const [mode, setMode] = useState<Mode>('practice')
  const [error, setError] = useState('')
  const world = worlds.find((w) => w.id === pilot.worldId)!
  const begin = () => {
    const id = crypto.randomUUID()
    try {
      setSession(
        startSession(pilot, {
          id,
          seed: id,
          difficulty,
          mode,
          count: mode === 'assessment' ? 10 : 5,
        }),
      )
      setError('')
    } catch {
      setError('No pudimos preparar la actividad. Intenta iniciar otra vez.')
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
      {session ? (
        <Exercise session={session} update={setSession} restart={() => setSession(null)} />
      ) : (
        <div className="panel setup">
          <WorldArt id={world.id} />
          <div>
            <h2>Prepara tu actividad</h2>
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
            <label htmlFor="modo">Modo</label>
            <select id="modo" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="practice">Práctica con ayuda</option>
              <option value="assessment">Evaluación independiente</option>
            </select>
            <p>
              {mode === 'practice'
                ? 'Cinco ejercicios con pistas y opción de volver a intentar.'
                : 'Diez ejercicios, un intento por pregunta. Podrás ver las soluciones al terminar.'}{' '}
              La sesión se reinicia si recargas o sales.
            </p>
            {error && <p role="alert">{error}</p>}
            <Action onClick={begin}>
              <Pencil aria-hidden size={20} /> Iniciar actividad
            </Action>
          </div>
        </div>
      )}
    </section>
  )
}
