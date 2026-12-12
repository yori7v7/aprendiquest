import { House, Map, Target, Trophy, UserRound, Settings, Info } from 'lucide-react'
import mark from '../ui/compass.svg'
import { link, pages, type Route } from './routes'
import { Container } from '../ui/Controls'

const mainLinks = {
  inicio: House,
  mundos: Map,
  practica: Target,
  logros: Trophy,
  perfil: UserRound,
}
const tools = { configuracion: Settings, informacion: Info }
export function Navigation({ page }: { page: Route['page'] }) {
  return (
    <header>
      <button className="skip" onClick={() => document.querySelector('main')?.focus()}>
        Saltar al contenido
      </button>
      <Container>
        <a className="brand" href={link('inicio')}>
          <img src={mark} width="48" height="48" alt="" />
          <span>
            Aprendi<span>Quest</span>
          </span>
        </a>
        <nav aria-label="Principal">
          {(Object.keys(mainLinks) as (keyof typeof mainLinks)[]).map((key) => {
            const Icon = mainLinks[key]
            return (
              <a key={key} href={link(key)} aria-current={page === key ? 'page' : undefined}>
                <Icon aria-hidden strokeWidth={2.4} />
                {pages[key]}
              </a>
            )
          })}
        </nav>
        <div className="tools">
          {(Object.keys(tools) as (keyof typeof tools)[]).map((key) => {
            const Icon = tools[key]
            return (
              <a
                className="icon-btn"
                key={key}
                href={link(key)}
                aria-label={pages[key]}
                title={pages[key]}
                aria-current={page === key ? 'page' : undefined}
              >
                <Icon aria-hidden />
              </a>
            )
          })}
        </div>
      </Container>
    </header>
  )
}
