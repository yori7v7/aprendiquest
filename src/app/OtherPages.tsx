import { ArrowRight } from 'lucide-react'
import { Questy, type Pose } from '../ui/Questy'
import { Action, Heading, InfoCard, Status } from '../ui/Controls'
import { link, pages } from './routes'
import { authorName } from './credits'
import { BackupPanel } from './local/BackupPanel'
import type { Profiles } from './local/useProfiles'

const details = {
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
  profiles,
}: {
  page: keyof typeof details | 'informacion' | 'configuracion'
  prefs: Preferences
  change: (value: Partial<Preferences>) => void
  profiles: Profiles
}) {
  if (page === 'configuracion')
    return (
      <div className="reading">
        <Heading title={pages[page]}>
          <p>
            {profiles.active
              ? 'Tus ajustes se guardan en este perfil.'
              : 'Sin perfil, estos ajustes duran hasta que recargues o cierres la página.'}
          </p>
        </Heading>
        <InfoCard title="Lectura y movimiento">
          <label className="setting">
            Texto más grande
            <input
              type="checkbox"
              checked={prefs.large}
              onChange={(e) => change({ large: e.target.checked })}
            />
          </label>
          <label className="setting">
            Reducir movimiento
            <input
              type="checkbox"
              checked={prefs.reduce}
              onChange={(e) => change({ reduce: e.target.checked })}
            />
          </label>
          <p>Si tu dispositivo ya reduce el movimiento, respetamos esa opción en todo momento.</p>
        </InfoCard>
        <BackupPanel profiles={profiles} />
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
            Elige un mundo en el mapa o en la lista. En cada lección puedes consultar ejemplos,
            practicar con pistas y comprobar lo aprendido en una evaluación independiente.
          </p>
          <Action href={link('mundos')}>
            Ver mundos <ArrowRight aria-hidden />
          </Action>
        </InfoCard>
        <InfoCard title="Créditos">
          <p>Creado por {authorName}</p>
        </InfoCard>
        <InfoCard title="Tu privacidad">
          <p>
            Puedes explorar sin registrarte. Con un perfil, tu avance se guarda solo en este
            dispositivo. Los accesorios se compran con monedas virtuales que ganas al aprender. La
            aplicación no tiene anuncios ni compras con dinero real.
          </p>
        </InfoCard>
      </div>
    )
  return <EmptyState {...details[page]} missing={page === 'missing'} />
}
