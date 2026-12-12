import { useRef } from 'react'
import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react'
import { course, preview } from '../catalog/math'
import { TopicDialog } from '../ui/TopicDialog'
import mark from '../ui/compass.svg'
import island from '../ui/island.svg'

export function App() {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <div className="page">
      <header className="wrap flex items-center justify-between gap-2">
        <div className="brand flex items-center">
          <img src={mark} width="54" height="54" alt="" />
          <span>
            Aprendi<span>Quest</span>
          </span>
        </div>
        <div className="grade flex items-center gap-2">
          <GraduationCap aria-hidden size={23} />
          {course.grade}.º de primaria
        </div>
      </header>
      <main className="wrap">
        <section aria-labelledby="welcome">
          <p className="subject inline-flex items-center gap-2">
            <BookOpen size={22} aria-hidden strokeWidth={2.6} />
            {course.title}
          </p>
          <h1 id="welcome">
            Cada día, una <br />
            <span>nueva aventura</span>
            <br /> por aprender.
          </h1>
          <button
            type="button"
            className="action inline-flex items-center justify-center gap-4"
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          >
            Ver temas <ArrowRight aria-hidden size={25} strokeWidth={3} />
          </button>
        </section>
        <img className="island" src={island} width="640" height="560" alt="" />
        <TopicDialog dialog={dialog} objectives={preview} />
      </main>
      <footer className="wrap flex flex-wrap justify-center">
        <span>Creado por Diego Yorel Castellán Silva</span>
        <span>© 2026 AprendiQuest</span>
      </footer>
    </div>
  )
}
