import {
  Map,
  List,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Crown,
  Trees,
  Mountain,
  Building2,
  Palmtree,
  Orbit,
  Store,
  Shapes,
  Ruler,
  Clock,
  Search,
  Flag,
} from 'lucide-react'
import { worlds } from '../catalog/math'
import { unitsFor } from '../catalog/lessons'
import { pilotsFor } from '../catalog/pilots'
import type { LocalSave } from '../domain/game/types'
import { WorldLessons } from './practice/LessonDirectory'
import { WorldActivity } from './local/StatusCards'
import { Heading, Action, Status, InfoCard } from '../ui/Controls'
import { Questy } from '../ui/Questy'
import { Objectives } from '../ui/TopicDialog'
import { WorldArt } from '../ui/Scenery'
import { link, listLink, worldLink, practiceLink } from './routes'

type World = (typeof worlds)[number]
const icons = {
  numeros: Crown,
  sumas: Trees,
  restas: Mountain,
  multiplicacion: Building2,
  divisiones: Palmtree,
  fracciones: Orbit,
  decimales: Store,
  geometria: Shapes,
  medidas: Ruler,
  tiempo: Clock,
  datos: Search,
  aventura: Flag,
}
function NumberTag({ world }: { world: World }) {
  const Icon = icons[world.id]
  return (
    <span className="number">
      <Icon aria-hidden size={17} />
      Mundo {worlds.indexOf(world) + 1}
    </span>
  )
}
export function WorldCard({ world, list = false }: { world: World; list?: boolean }) {
  return (
    <a className="world-card" href={worldLink(world.id, list)}>
      <WorldArt id={world.id} />
      <div className="caption">
        <NumberTag world={world} />
        <strong>{world.title}</strong>
        {list && <Status value={world.availability} />}
        <ChevronRight aria-hidden />
      </div>
    </a>
  )
}

export function Worlds({ list }: { list: boolean }) {
  return (
    <>
      <div className="catalog-head">
        <Heading title="Explora los mundos">
          <p>
            Elige un mundo para conocer sus temas. Descubre las lecciones de Matemáticas de cuarto.
          </p>
        </Heading>
        <div className="toggle" role="group" aria-label="Vista de mundos">
          <a href={link('mundos')} aria-current={!list ? 'page' : undefined}>
            <Map aria-hidden />
            Mapa
          </a>
          <a href={listLink} aria-current={list ? 'page' : undefined}>
            <List aria-hidden />
            Lista
          </a>
        </div>
      </div>
      <ol className={list ? 'world-list' : 'trail'}>
        {worlds.map((world) => (
          <li key={world.id}>
            <WorldCard world={world} list={list} />
          </li>
        ))}
      </ol>
    </>
  )
}
export function Detail({
  world,
  list,
  save,
}: {
  world: World
  list: boolean
  save: LocalSave | undefined
}) {
  const index = worlds.indexOf(world)
  const activities = pilotsFor(world.id)
  const prev = worlds[index - 1]
  const next = worlds[index + 1]
  return (
    <div className="detail">
      <a className="more back" href={list ? listLink : link('mundos')}>
        <ArrowLeft aria-hidden size={20} />
        Volver {list ? 'a la lista' : 'al mapa'}
      </a>
      <div className="banner">
        <WorldArt id={world.id} />
        <div>
          <div className="world-labels">
            <NumberTag world={world} />
            <Status value={world.availability} />
          </div>
          <Heading title={world.title}>
            <p>{world.description}</p>
          </Heading>
        </div>
      </div>
      <div className="columns">
        <InfoCard title="¿Qué aprenderás?">
          <Objectives items={world.objectives} />
        </InfoCard>
        <aside className="tip">
          <Questy pose={world.id === 'fracciones' ? 'think' : 'explain'} />
          <div>
            <h2>Pista de Questy</h2>
            <p>{world.clue}</p>
          </div>
        </aside>
      </div>
      <WorldLessons worldId={world.id} save={save} />
      {activities.length > 0 ? (
        <InfoCard title="Actividades iniciales">
          <p>
            {world.availability === 'available'
              ? 'Retoma las actividades rápidas de este mundo.'
              : 'Prueba estas actividades mientras seguimos preparando el resto del mundo.'}
          </p>
          <ul>
            {activities.map((activity) => (
              <li key={activity.id}>
                <a className="more" href={practiceLink(activity.id)}>
                  {activity.title}
                  <ArrowRight aria-hidden size={18} />
                </a>
                <WorldActivity save={save} activityId={activity.id} />
              </li>
            ))}
          </ul>
        </InfoCard>
      ) : unitsFor(world.id).size === 0 ? (
        <p className="notice">
          Estamos creando las actividades de este mundo. Mientras tanto, puedes visitar los demás.
        </p>
      ) : null}
      <div className="spread steps">
        {prev && (
          <Action variant="secondary" href={worldLink(prev.id, list)}>
            <ArrowLeft aria-hidden />
            Anterior
          </Action>
        )}
        {next && (
          <Action href={worldLink(next.id, list)}>
            Siguiente
            <ArrowRight aria-hidden />
          </Action>
        )}
      </div>
    </div>
  )
}
