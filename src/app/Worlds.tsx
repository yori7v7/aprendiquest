import {
  Map,
  List,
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
import { Heading, Status } from '../ui/Controls'
import { WorldArt } from '../ui/Scenery'
import { link, listLink, worldLink } from './paths'

export type World = (typeof worlds)[number]
export type EducationalSummary = { required: number; observed: number; attained: number }
export function EducationalLine({ summary }: { summary: EducationalSummary }) {
  return summary.required > 0 ? (
    <span className="educational-progress">
      {summary.attained} de {summary.required} objetivos con dominio actual
    </span>
  ) : null
}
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
export function NumberTag({ world }: { world: World }) {
  const Icon = icons[world.id]
  return (
    <span className="number">
      <Icon aria-hidden size={17} />
      Mundo {worlds.indexOf(world) + 1}
    </span>
  )
}
export function WorldCard({
  world,
  list = false,
  summary,
}: {
  world: World
  list?: boolean
  summary?: EducationalSummary | undefined
}) {
  return (
    <a className="world-card" href={worldLink(world.id, list)}>
      <WorldArt id={world.id} />
      <div className="caption">
        <NumberTag world={world} />
        <strong>{world.title}</strong>
        {summary && <EducationalLine summary={summary} />}
        {list && <Status value={world.availability} />}
        <ChevronRight aria-hidden />
      </div>
    </a>
  )
}

export function Worlds({
  list,
  summaries,
}: {
  list: boolean
  summaries?: ReadonlyMap<string, EducationalSummary>
}) {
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
            <WorldCard world={world} list={list} summary={summaries?.get(world.id)} />
          </li>
        ))}
      </ol>
    </>
  )
}
