import {
  use,
  lazy,
  Suspense,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { Navigation } from './Navigation'
import { Home } from './Home'
import { Worlds } from './Worlds'
import { authorName } from './credits'
import type { GuestAssessment } from './practice/Practice'
import { Container } from '../ui/Controls'
import { practiceLink, resolvePath } from './paths'
import type * as Routes from './routes'
import { useProfiles } from './local/useProfiles'
import { HomeProfile } from './local/StatusCards'
import { usePreferences } from './local/usePreferences'
import { activeDiagnosis } from '../domain/game/learning-state'
import { profileGeneration, publishedProgress } from '../domain/game/types'
import './local/local.css'

const Detail = lazy(() => import('./WorldDetail'))
const OtherPages = lazy(() =>
  import('./OtherPages').then(({ OtherPages }) => ({ default: OtherPages })),
)
let catalog: Promise<typeof Routes> | undefined
function loadCatalog() {
  return (catalog ??= import('./routes'))
}

const Practice = lazy(() =>
  import('./practice/Practice').then(({ Practice }) => ({ default: Practice })),
)
const HelpLibrary = lazy(() =>
  import('./practice/HelpLibrary').then(({ HelpLibrary }) => ({ default: HelpLibrary })),
)
const ProfilePage = lazy(() =>
  import('./local/ProfilePage').then(({ ProfilePage }) => ({ default: ProfilePage })),
)
const AwardsPage = lazy(() =>
  import('./local/AwardsPage').then(({ AwardsPage }) => ({ default: AwardsPage })),
)

const PersonalRoute = lazy(() =>
  import('./learning/Views').then(({ PersonalRoute }) => ({ default: PersonalRoute })),
)
const LearningWorlds = lazy(() =>
  import('./learning/Views').then(({ LearningWorlds }) => ({ default: LearningWorlds })),
)
const Companion = lazy(() =>
  import('./learning/Companion').then(({ Companion }) => ({ default: Companion })),
)
const DiagnosisView = lazy(() =>
  import('./learning/DiagnosisView').then(({ DiagnosisView }) => ({ default: DiagnosisView })),
)

function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
const readHash = () => location.hash

export function App() {
  const hash = useSyncExternalStore(subscribe, readHash)
  const route = hash.startsWith(practiceLink(''))
    ? use(loadCatalog()).resolve(hash)
    : resolvePath(hash)
  const main = useRef<HTMLElement>(null)
  const previous = useRef(hash)
  const profiles = useProfiles()
  const active = useMemo(
    () => profiles.active && publishedProgress(profiles.active),
    [profiles.active],
  )
  const [guestAssessment, setGuestAssessment] = useState<GuestAssessment | null>(null)
  const diagnostic = activeDiagnosis(active?.state.learning)
  const assessmentId =
    (diagnostic ? 'diagnostico' : undefined) ??
    active?.state.sessions.find(
      (record) => record.status === 'active' && record.state.settings.mode === 'assessment',
    )?.activityId ??
    (guestAssessment && guestAssessment.state.stage !== 'complete'
      ? guestAssessment.activityId
      : undefined)
  const { prefs, change, saving, error: prefsError } = usePreferences(active)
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
        <Navigation
          page={
            route.page === 'ayuda' || route.page === 'ruta' || route.page === 'diagnostico'
              ? 'practica'
              : route.page === 'tutores'
                ? 'perfil'
                : route.page
          }
        />
        <main key={hash} ref={main} tabIndex={-1} aria-label={route.title}>
          <Container>
            {(profiles.error || profiles.warning) && (
              <p className="storage-message" role="alert">
                {profiles.error || profiles.warning}
              </p>
            )}
            {saving && route.page === 'configuracion' && <p role="status">Guardando ajustes…</p>}
            {prefsError && route.page === 'configuracion' && (
              <p className="storage-message" role="alert">
                {prefsError}
              </p>
            )}
            <Suspense fallback={<p role="status">Abriendo el espacio…</p>}>
              {route.page === 'inicio' ? (
                <>
                  <Home />
                  <HomeProfile save={active} />
                  {active && <PersonalRoute save={active} compact />}
                </>
              ) : route.page === 'mundos' ? (
                active ? (
                  <LearningWorlds save={active} route={route} />
                ) : route.world ? (
                  <Detail world={route.world} list={!!route.list} save={active} />
                ) : (
                  <Worlds list={!!route.list} />
                )
              ) : route.page === 'ruta' ? (
                profiles.ready ? (
                  <PersonalRoute save={active} />
                ) : (
                  <p role="status">Buscando tu avance…</p>
                )
              ) : route.page === 'diagnostico' ? (
                profiles.ready ? (
                  <DiagnosisView save={active} assessment={!!assessmentId && !diagnostic} />
                ) : (
                  <p role="status">Buscando tu avance…</p>
                )
              ) : route.page === 'ayuda' ? (
                profiles.ready ? (
                  <HelpLibrary assessmentId={assessmentId} />
                ) : (
                  <p role="status">Buscando tu avance…</p>
                )
              ) : route.page === 'practica' ? (
                profiles.ready ? (
                  <Practice
                    key={active ? profileGeneration(active) : 'invitado'}
                    pilot={route.pilot}
                    save={profiles.active}
                    assessmentId={assessmentId}
                    review={route.review === true}
                    guestAssessment={guestAssessment}
                    setGuestAssessment={setGuestAssessment}
                  />
                ) : (
                  <p role="status">Buscando tu avance…</p>
                )
              ) : route.page === 'tutores' ? (
                profiles.ready ? (
                  <Companion save={active} assessment={!!assessmentId} />
                ) : (
                  <p role="status">Buscando tu avance…</p>
                )
              ) : route.page === 'perfil' ? (
                <ProfilePage profiles={{ ...profiles, active }} />
              ) : route.page === 'logros' ? (
                <AwardsPage key={active ? profileGeneration(active) : 'invitado'} save={active} />
              ) : (
                <OtherPages page={route.page} prefs={prefs} change={change} profiles={profiles} />
              )}
            </Suspense>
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
