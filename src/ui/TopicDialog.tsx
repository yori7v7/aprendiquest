import type { RefObject } from 'react'
import { Star } from 'lucide-react'
import type { Objective } from '../domain/curriculum'
import { Dialog } from './Controls'
export function Objectives({ items }: { items: readonly Objective[] }) {
  return (
    <ul className="goals">
      {items.map((goal) => (
        <li key={goal.id}>
          <Star aria-hidden size={21} fill="#ffd450" color="#905209" />
          {goal.title}
        </li>
      ))}
    </ul>
  )
}
export function TopicDialog({
  dialog,
  objectives,
}: {
  dialog: RefObject<HTMLDialogElement | null>
  objectives: readonly Objective[]
}) {
  return (
    <Dialog dialog={dialog} title="¿Cómo funciona?">
      <p>
        Elige un mundo en el mapa o en la lista. Abre su tarjeta para descubrir qué aprenderás y
        leer una pista de Questy.
      </p>
      <p>Las actividades están en preparación. Estos son algunos de los temas que encontrarás.</p>
      <Objectives items={objectives} />
    </Dialog>
  )
}
