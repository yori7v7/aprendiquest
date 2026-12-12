import { useRef } from 'react'
import { ArrowRight, BookOpen, Compass, Map, CircleHelp } from 'lucide-react'
import { course, worlds, preview } from '../catalog/math'
import { Action } from '../ui/Controls'
import { Landscape } from '../ui/Scenery'
import { Questy } from '../ui/Questy'
import { TopicDialog } from '../ui/TopicDialog'
import { WorldCard } from './Worlds'
import { link } from './routes'

export function Home() {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <section className="hero">
        <div className="intro">
          <span className="subject">
            <BookOpen aria-hidden size={20} />
            {course.title} <span>·</span> {course.grade}.º de primaria
          </span>
          <h1>
            ¡Tu aventura
            <br />
            <span>empieza aquí!</span>
          </h1>
          <p>Cada día, una nueva aventura por aprender.</p>
          <div className="actions">
            <Action href={link('mundos')}>
              <Compass aria-hidden />
              Explorar mundos
              <ArrowRight aria-hidden />
            </Action>
            <Action variant="text" dialog onClick={() => dialog.current?.showModal()}>
              <CircleHelp aria-hidden size={20} />
              ¿Cómo funciona?
            </Action>
          </div>
        </div>
        <div className="scene">
          <Landscape />
          <Questy />
          <span className="bubble">¡Hola! Soy Questy</span>
        </div>
      </section>
      <section className="picks">
        <div className="spread">
          <h2>
            <Map aria-hidden />
            Mundos destacados
          </h2>
          <a className="more" href={link('mundos')}>
            Ver todos
            <ArrowRight aria-hidden size={20} />
          </a>
        </div>
        <div className="featured">
          {worlds
            .filter((w) => ['numeros', 'sumas', 'fracciones'].includes(w.id))
            .map((w) => (
              <WorldCard key={w.id} world={w} />
            ))}
        </div>
      </section>
      <TopicDialog dialog={dialog} objectives={preview} />
    </>
  )
}
