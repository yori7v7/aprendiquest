import type { LocalSave } from '../../domain/game/types'
import { summarize } from '../../domain/education/session'
import { Action } from '../../ui/Controls'
import { link, practiceLink } from '../routes'
import { Avatar, PlayerStats } from './Badges'

export function HomeProfile({ save }: { save: LocalSave | undefined }) {
  if (!save)
    return (
      <aside className="home-profile panel">
        <div>
          <strong>Guarda tu aventura</strong>
          <p>Elige un apodo y un avatar para volver a donde te quedaste.</p>
        </div>
        <Action variant="secondary" href={link('perfil')}>
          Crear mi perfil
        </Action>
      </aside>
    )
  const active = save.state.sessions.find((s) => s.status === 'active')
  return (
    <aside className="home-profile panel" aria-label="Tu aventura">
      <Avatar avatarId={save.profile.avatarId} equipped={save.state.equipped} />
      <div>
        <strong>Hola, {save.profile.alias}</strong>
        <PlayerStats save={save} />
      </div>
      <Action variant="secondary" href={active ? practiceLink(active.activityId) : link('perfil')}>
        {active ? 'Volver a tu sesión' : 'Ver mi perfil'}
      </Action>
    </aside>
  )
}
export function WorldActivity({
  save,
  activityId,
}: {
  save: LocalSave | undefined
  activityId: string
}) {
  const records = save?.state.sessions.filter((s) => s.activityId === activityId) ?? []
  const active = records.some((s) => s.status === 'active')
  const past = records.filter((s) => s.status === 'complete')
  if (active) return <span className="status">Sesión guardada</span>
  if (!past.length) return null
  const last = summarize(past.at(-1)!.state)
  return (
    <span className="status">
      {last.correct} de {last.total} aciertos en la última sesión
    </span>
  )
}
