import { ArrowRight } from 'lucide-react'
import { Questy, type Pose } from '../ui/Questy'
import { Action, Heading, InfoCard, Status } from '../ui/Controls'
import { link, pages } from './routes'

const details = {
  practica: {
    pose: 'think',
    title: 'Práctica',
    text: 'Aquí podrás elegir un tema y practicar a tu ritmo, con pistas cuando las necesites. Por ahora, explora los temas de cada mundo.',
  },
  logros: {
    pose: 'cheer',
    title: 'Logros',
    text: 'Aquí podrás ver lo que has aprendido y celebrar tus esfuerzos. El álbum aún está en preparación.',
  },
  perfil: {
    pose: 'neutral',
    title: 'Perfil',
    text: 'Más adelante podrás elegir un apodo y un avatar. Hoy puedes explorar sin crear una cuenta ni compartir datos.',
  },
  missing: {
    pose: 'support',
    title: 'No encontramos ese camino',
    text: 'Revisa el enlace o vuelve al mapa para elegir un mundo.',
  },
} as const
export function EmptyState({
  pose,
  title,
  text,
  missing,
}: {
  pose: Pose
  title: string
  text: string
  missing: boolean
}) {
  return (
    <section className="empty">
      <Questy pose={pose} />
      <div>
        {!missing && <Status value="planned" />}
        <Heading title={title}>
          <p>{text}</p>
        </Heading>
        <Action href={link('mundos')}>
          Explorar mundos
          <ArrowRight aria-hidden />
        </Action>
      </div>
    </section>
  )
}
export type Preferences = { reduce: boolean; large: boolean }
export function OtherPages({
  page,
  prefs,
  change,
}: {
  page: keyof typeof details | 'informacion' | 'configuracion'
  prefs: Preferences
  change: (value: Preferences) => void
}) {
  if (page === 'configuracion')
    return (
      <div className="reading">
        <Heading title={pages[page]}>
          <p>Estos ajustes duran hasta que recargues o cierres la página.</p>
        </Heading>
        <InfoCard title="Lectura y movimiento">
          <label className="setting">
            Texto más grande
            <input
              type="checkbox"
              checked={prefs.large}
              onChange={(e) => change({ ...prefs, large: e.target.checked })}
            />
          </label>
          <label className="setting">
            Reducir movimiento
            <input
              type="checkbox"
              checked={prefs.reduce}
              onChange={(e) => change({ ...prefs, reduce: e.target.checked })}
            />
          </label>
          <p>Si tu dispositivo ya reduce el movimiento, respetamos esa opción en todo momento.</p>
        </InfoCard>
        <div className="tip">
          <Questy pose="rest" />
          <p>Puedes hacer una pausa cuando quieras. ¡Explora a tu ritmo!</p>
        </div>
      </div>
    )
  if (page === 'informacion')
    return (
      <div className="reading">
        <Heading title="Sobre AprendiQuest">
          <p>Cada día, una nueva aventura por aprender.</p>
        </Heading>
        <InfoCard title="Matemáticas de cuarto de primaria">
          <p>
            Questy te acompaña por doce mundos inspirados en el programa de la Fase 4 de la SEP. La
            organización de la aventura es propia de AprendiQuest.
          </p>
          <p>
            Elige un mundo en el mapa o en la lista para descubrir sus temas y leer una pista. Las
            lecciones y los ejercicios todavía están en preparación.
          </p>
          <Action href={link('mundos')}>
            Ver mundos <ArrowRight aria-hidden />
          </Action>
        </InfoCard>
        <InfoCard title="Tu privacidad">
          <p>
            Puedes explorar sin registrarte. Esta versión no guarda datos personales ni progreso. No
            tiene anuncios ni compras.
          </p>
        </InfoCard>
      </div>
    )
  return <EmptyState {...details[page]} missing={page === 'missing'} />
}
