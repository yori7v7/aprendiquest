import { useState } from 'react'
import { avatars } from '../../domain/game/catalog'
import {
  defaultPreferences,
  freshSave,
  profileGeneration,
  type LocalSave,
} from '../../domain/game/types'
import { lastSevenDays, localDay } from '../../domain/game/dates'
import { checkProfile } from '../../domain/game/profile'
import { objectiveProgress } from '../../domain/game/objectives'
import { summarize } from '../../domain/education/session'
import { activities, activityFor } from '../../catalog/activities'
import { progress } from '../../infra/progress'
import { Action, Heading, InfoCard } from '../../ui/Controls'
import { Questy } from '../../ui/Questy'
import { link, practiceLink } from '../routes'
import { Avatar, PlayerStats } from './Badges'
import type { Profiles } from './useProfiles'

function ProfileForm({
  save,
  after,
  close,
}: {
  save?: LocalSave
  after: (id: string) => void
  close: () => void
}) {
  const [alias, setAlias] = useState(save?.profile.alias ?? '')
  const [avatar, setAvatar] = useState(save?.profile.avatarId ?? 'questy')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <InfoCard title={save ? 'Editar mi perfil' : 'Ponle un apodo a tu aventura'}>
      <form
        className="profile-form"
        onSubmit={async (event) => {
          event.preventDefault()
          if (busy) return
          setBusy(true)
          setError('')
          try {
            const profile = checkProfile({
              id: save?.id ?? crypto.randomUUID(),
              alias: alias.trim(),
              avatarId: avatar,
              preferences: save?.profile.preferences ?? defaultPreferences,
            })
            if (save) await progress.edit(profile, save.revision, profileGeneration(save))
            else await progress.save(freshSave(profile), null)
            after(profile.id)
          } catch (e) {
            setError(e instanceof Error ? e.message : 'No se pudo guardar el perfil.')
          } finally {
            setBusy(false)
          }
        }}
      >
        <label htmlFor="alias">Tu apodo</label>
        <input
          id="alias"
          maxLength={24}
          autoComplete="off"
          aria-describedby="alias-help"
          value={alias}
          onChange={(event) => setAlias(event.target.value)}
        />
        <small id="alias-help">Elige un apodo que te guste. Evita tu nombre completo.</small>
        <fieldset className="avatar-options">
          <legend>Elige tu avatar</legend>
          {avatars.map((item) => (
            <label key={item.id}>
              <input
                type="radio"
                name="avatar"
                checked={avatar === item.id}
                onChange={() => setAvatar(item.id)}
              />
              <span aria-hidden="true">
                <Avatar avatarId={item.id} />
              </span>
              <span>{item.label}</span>
            </label>
          ))}
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <div className="local-actions">
          <button type="submit" className="action primary" disabled={busy}>
            {save ? 'Guardar cambios' : 'Crear perfil'}
          </button>
          {save && (
            <Action variant="secondary" onClick={close}>
              Cancelar
            </Action>
          )}
        </div>
      </form>
    </InfoCard>
  )
}

export function ProfilePage({ profiles }: { profiles: Profiles }) {
  const { active, rows, select, ready } = profiles
  const [editing, setEditing] = useState(false)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  return (
    <section className="local-page">
      <Heading title="Perfil">
        <p>Tu aventura se guarda en este dispositivo.</p>
        <Action href={link('tutores')} variant="secondary">
          Panel de acompañamiento
        </Action>
      </Heading>
      {!ready ? (
        <p role="status">Abriendo perfiles…</p>
      ) : (
        <>
          {rows.length > 0 && (
            <InfoCard title="Cambia de explorador">
              <label htmlFor="explorador">Perfil activo</label>
              <select
                id="explorador"
                value={active?.id ?? ''}
                onChange={(e) => {
                  select(e.target.value)
                  setCreating(false)
                  setEditing(false)
                  setError('')
                }}
              >
                <option value="">Sin perfil</option>
                {rows.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.profile.alias}
                  </option>
                ))}
              </select>
              <Action
                variant="text"
                onClick={() => {
                  setCreating(!creating)
                  setEditing(false)
                }}
              >
                {creating ? 'Cerrar formulario' : 'Añadir un perfil'}
              </Action>
            </InfoCard>
          )}
          {((!active && !rows.length) || creating) && !profiles.error && (
            <div className="onboarding">
              <Questy pose="welcome" />
              <ProfileForm
                after={(id) => {
                  select(id)
                  setCreating(false)
                }}
                close={() => setCreating(false)}
              />
            </div>
          )}
          {!active && rows.length > 0 && !creating && (
            <p>
              Elige un perfil para seguir su aventura. Puedes practicar sin perfil si lo prefieres.
            </p>
          )}
          {active && (
            <>
              <InfoCard title={active.profile.alias}>
                <div className="player-overview">
                  <Avatar avatarId={active.profile.avatarId} equipped={active.state.equipped} />
                  <PlayerStats save={active} />
                </div>
                <div className="local-actions">
                  <Action href={link('practica')}>Ir a Práctica</Action>
                  <Action
                    variant="secondary"
                    onClick={() => {
                      setEditing(!editing)
                      setCreating(false)
                    }}
                  >
                    Editar perfil
                  </Action>
                  <Action
                    variant="text"
                    onClick={async () => {
                      if (
                        !window.confirm('¿Eliminar este perfil y su progreso de este dispositivo?')
                      )
                        return
                      try {
                        await progress.remove(active.id, active.revision, profileGeneration(active))
                        select('')
                        setEditing(false)
                        setError('')
                      } catch (e) {
                        setError(e instanceof Error ? e.message : 'No se pudo eliminar el perfil.')
                      }
                    }}
                  >
                    Eliminar perfil
                  </Action>
                </div>
                {error && <p role="alert">{error}</p>}
              </InfoCard>
              {editing && (
                <ProfileForm
                  key={profileGeneration(active)}
                  save={active}
                  after={() => setEditing(false)}
                  close={() => setEditing(false)}
                />
              )}
              <History save={active} />
            </>
          )}
        </>
      )}
    </section>
  )
}

function History({ save }: { save: LocalSave }) {
  const recent = lastSevenDays(localDay())
  const practiced = recent.filter((day) => save.state.days.includes(day))
  const active = save.state.sessions.filter((s) => s.status === 'active')
  const past = save.state.sessions.filter((s) => s.status === 'complete')
  const objectives = objectiveProgress(save.state)
  return (
    <>
      <InfoCard title="Días de aventura">
        <p>
          {practiced.length} de los últimos 7 días con práctica. Tienes {save.state.days.length}{' '}
          {save.state.days.length === 1 ? 'día' : 'días'} de práctica en total.
        </p>
        <p>Haz pausas cuando quieras. Tus avances se conservan.</p>
      </InfoCard>
      {active.length > 0 && (
        <InfoCard title="Sesiones guardadas">
          <ul className="local-list">
            {active.map((session) => (
              <li key={session.state.settings.id}>
                <a className="more" href={practiceLink(session.activityId)}>
                  Continuar · {activityFor(session.activityId)?.title ?? session.activityId}
                </a>
              </li>
            ))}
          </ul>
        </InfoCard>
      )}
      <InfoCard title="Tu recorrido">
        {past.length === 0 ? (
          <p>Aquí aparecerán las sesiones que termines.</p>
        ) : (
          <ul className="local-list">
            {activities.map((pilot) => {
              const records = past.filter((s) => s.activityId === pilot.id)
              if (!records.length) return null
              const last = summarize(records.at(-1)!.state)
              return (
                <li key={pilot.id}>
                  <a className="more" href={practiceLink(pilot.id)}>
                    {pilot.title}
                  </a>
                  <p>
                    {records.length} {records.length === 1 ? 'sesión' : 'sesiones'} · Última sesión
                    con {last.correct} de {last.total} aciertos
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </InfoCard>
      {objectives.length > 0 && (
        <InfoCard title="Objetivos practicados">
          <ul className="local-list">
            {objectives.map((goal) => (
              <li key={goal.objectiveId}>
                <strong>
                  {activities.find((pilot) => pilot.objectiveId === goal.objectiveId)?.objective ??
                    goal.objectiveId}
                </strong>
                <p>
                  {goal.solved} ejercicios resueltos · {goal.first} al primer intento ·{' '}
                  {goal.attempts} intentos
                </p>
              </li>
            ))}
          </ul>
        </InfoCard>
      )}
    </>
  )
}
