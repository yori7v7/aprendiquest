import { useState } from 'react'
import { achievements, accessories } from '../../domain/game/catalog'
import { owns, rewardRules, wallet } from '../../domain/game/reward-rules'
import { localDay } from '../../domain/game/dates'
import { profileGeneration, type LocalSave } from '../../domain/game/types'
import { progress } from '../../infra/progress'
import { Action, Heading, InfoCard } from '../../ui/Controls'
import { link } from '../routes'
import { AccessoryMark, Avatar, PlayerStats } from './Badges'

export function AwardsPage({ save }: { save: LocalSave | undefined }) {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  return (
    <section className="local-page">
      <Heading title="Logros">
        <p>Celebra lo que aprendes y personaliza tu aventura.</p>
      </Heading>
      {save ? (
        <InfoCard title="Tu colección">
          <div className="player-overview">
            <Avatar avatarId={save.profile.avatarId} equipped={save.state.equipped} />
            <PlayerStats save={save} />
          </div>
          <details className="reward-rules">
            <summary>Cómo ganamos recompensas</summary>
            <p>
              Cada día puedes ganar hasta {rewardRules.dayXp} XP y {rewardRules.dayCoins} monedas
              con tus aciertos y hasta {rewardRules.rewardedSessionsPerActivity} sesiones por
              actividad. Cada ejercicio cuenta una vez al día para XP. Puedes seguir practicando al
              llegar al límite.
            </p>
          </details>
        </InfoCard>
      ) : (
        <InfoCard title="Una aventura por comenzar">
          <p>Crea un perfil para guardar estrellas, logros y accesorios cuando practiques.</p>
          <Action href={link('perfil')}>Ir a Perfil</Action>
        </InfoCard>
      )}
      <InfoCard title="Álbum de logros">
        <ul className="award-grid">
          {achievements.map((achievement) => {
            const earned = save?.state.rewards.some(
              (event) => event.kind === 'achievement' && event.itemId === achievement.id,
            )
            return (
              <li key={achievement.id} className={earned ? 'earned' : ''}>
                <strong>{achievement.label}</strong>
                <span className="status">{earned ? 'Conseguido' : 'Por descubrir'}</span>
                <p>{achievement.rule}</p>
              </li>
            )
          })}
        </ul>
      </InfoCard>
      {save && (
        <>
          <InfoCard title="Tienda e inventario">
            <p>Saldo disponible · {wallet(save.state.rewards).coins} monedas virtuales.</p>
            <p>Los accesorios decoran tu avatar. Puedes practicar sin comprarlos.</p>
            <p role="status">{message}</p>
            {error && <p role="alert">{error}</p>}
            <ul className="award-grid shop-grid">
              {accessories.map((item) => {
                const owned = owns(save.state, item.id)
                const equipped = save.state.equipped === item.id
                const affordable = wallet(save.state.rewards).coins >= item.price
                const action = owned ? (equipped ? 'Desequipar' : 'Equipar') : 'Comprar'
                return (
                  <li key={item.id}>
                    <AccessoryMark id={item.id} />
                    <strong>{item.label}</strong>
                    <p>
                      {owned
                        ? equipped
                          ? 'Equipado'
                          : 'En tu inventario'
                        : item.price + ' monedas'}
                    </p>
                    {owned || affordable ? (
                      <Action
                        variant="secondary"
                        onClick={async () => {
                          setMessage('')
                          setError('')
                          try {
                            await progress.commit(
                              save.id,
                              owned
                                ? {
                                    type: 'equip',
                                    itemId: equipped ? null : item.id,
                                    day: localDay(),
                                  }
                                : { type: 'buy', itemId: item.id, day: localDay() },
                              profileGeneration(save),
                            )
                            setMessage(
                              item.label +
                                ' · ' +
                                (owned
                                  ? equipped
                                    ? 'guardado en tu inventario'
                                    : 'equipado'
                                  : 'añadido a tu inventario'),
                            )
                          } catch (e) {
                            setError(
                              e instanceof Error ? e.message : 'No se pudo guardar el accesorio.',
                            )
                          }
                        }}
                      >
                        {action} {item.label}
                      </Action>
                    ) : (
                      <span className="status">
                        Faltan {item.price - wallet(save.state.rewards).coins} monedas
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </InfoCard>
        </>
      )}
    </section>
  )
}
