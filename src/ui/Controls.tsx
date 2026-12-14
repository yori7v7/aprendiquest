import type { ReactNode, RefObject } from 'react'
import { Sprout, X, Lock, Check } from 'lucide-react'
import type { Destination } from '../catalog/math'
import type { Difficulty } from '../domain/exercises'

type ActionProps = { children: ReactNode; variant?: 'primary' | 'secondary' | 'text' } & (
  { href: string } | { onClick: () => void; dialog?: boolean; disabled?: boolean }
)
export function Action(props: ActionProps) {
  const className = 'action ' + (props.variant ?? 'primary')
  return 'href' in props ? (
    <a className={className} href={props.href}>
      {props.children}
    </a>
  ) : (
    <button
      type="button"
      className={className}
      onClick={props.onClick}
      disabled={props.disabled}
      aria-haspopup={props.dialog ? 'dialog' : undefined}
    >
      {props.children}
    </button>
  )
}
export function Container({ children }: { children: ReactNode }) {
  return <div className="wrap">{children}</div>
}
export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="heading">
      <h1>{title}</h1>
      {children}
    </div>
  )
}
export function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  )
}
export function Status({ value }: { value: Destination['availability'] }) {
  const [Icon, label] = (
    {
      planned: [Sprout, 'En preparación'],
      available: [Check, 'Disponible'],
      locked: [Lock, 'Por desbloquear'],
    } as const
  )[value]
  return (
    <span className={'status ' + value}>
      <Icon aria-hidden size={18} />
      {label}
    </span>
  )
}
export function Dialog({
  dialog,
  title,
  children,
}: {
  dialog: RefObject<HTMLDialogElement | null>
  title: string
  children: ReactNode
}) {
  return (
    <dialog ref={dialog} aria-label={title}>
      <div className="spread">
        <h2>{title}</h2>
        <form method="dialog">
          <button className="icon-btn" aria-label="Cerrar">
            <X aria-hidden />
          </button>
        </form>
      </div>
      {children}
    </dialog>
  )
}
export function DifficultyLabel({ level }: { level: Difficulty }) {
  return (
    <span className="status">
      {
        {
          beginner: 'Principiante',
          easy: 'Fácil',
          intermediate: 'Intermedio',
          hard: 'Difícil',
          master: 'Maestro',
        }[level]
      }
    </span>
  )
}
export function Progress({
  label,
  completed,
  total,
}: {
  label: string
  completed: number
  total: number
}) {
  if (
    !Number.isSafeInteger(total) ||
    !Number.isSafeInteger(completed) ||
    completed < 0 ||
    total < 1 ||
    completed > total
  )
    return null
  return (
    <label>
      {label} · {completed} de {total}
      <progress value={completed} max={total} />
    </label>
  )
}
