import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Navigation } from './Navigation'
import { Home } from './Home'
import { Worlds, Detail } from './Worlds'
import { OtherPages } from './OtherPages'
import { authorName } from './credits'
import { Practice } from './practice/Practice'
import { Container } from '../ui/Controls'
import { resolve } from './routes'

function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
const readHash = () => location.hash

export function App() {
  const hash = useSyncExternalStore(subscribe, readHash)
  const route = resolve(hash)
  const main = useRef<HTMLElement>(null)
  const previous = useRef(hash)
  const [prefs, change] = useState({ reduce: false, large: false })
  useLayoutEffect(() => {
    document.title = route.title + ' · AprendiQuest'
    if (previous.current !== hash) {
      previous.current = hash
      window.scrollTo(0, 0)
      main.current?.parentElement?.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
  }, [hash, route.title])
  return (
    <div className="app" data-motion={prefs.reduce ? 'reduce' : 'system'} data-large={prefs.large}>
      <div className="viewport">
        <Navigation page={route.page} />
        <main key={hash} ref={main} tabIndex={-1} aria-label={route.title}>
          <Container>
            {route.page === 'inicio' ? (
              <Home />
            ) : route.page === 'mundos' ? (
              route.world ? (
                <Detail world={route.world} list={!!route.list} />
              ) : (
                <Worlds list={!!route.list} />
              )
            ) : route.page === 'practica' ? (
              <Practice pilot={route.pilot} />
            ) : (
              <OtherPages page={route.page} prefs={prefs} change={change} />
            )}
          </Container>
        </main>
        <footer>
          <Container>
            <span>Creado por {authorName}</span>
            <span>© 2026 AprendiQuest</span>
          </Container>
        </footer>
      </div>
    </div>
  )
}
