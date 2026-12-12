import type { RefObject } from 'react'
import { X, Star } from 'lucide-react'
import type { Objective } from '../domain/curriculum'

interface Props {
  dialog: RefObject<HTMLDialogElement | null>
  objectives: readonly Objective[]
}
export function TopicDialog({ dialog, objectives }: Props) {
  return (
    <dialog ref={dialog} aria-labelledby="topics">
      <div className="flex items-center justify-between gap-2">
        <h2 id="topics">¿Qué aprenderás?</h2>
        <form method="dialog">
          <button aria-label="Cerrar" className="close grid place-items-center">
            <X aria-hidden />
          </button>
        </form>
      </div>
      <p className="mt-3">Estamos preparando las lecciones. Aquí tienes un adelanto.</p>
      <ul className="mt-5 grid gap-4">
        {objectives.map((goal) => (
          <li key={goal.id} className="flex items-start gap-3">
            <Star className="mt-1 shrink-0" size={18} aria-hidden fill="#ffd450" color="#905209" />
            {goal.title}
          </li>
        ))}
      </ul>
    </dialog>
  )
}
