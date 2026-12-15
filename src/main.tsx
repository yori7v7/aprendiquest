import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import './ui/style.css'

const root = document.getElementById('root')
if (!root) throw new Error('Falta el contenedor principal')
createRoot(root).render(
  <StrictMode>
    <Suspense fallback={<p role="status">Abriendo la actividad…</p>}>
      <App />
    </Suspense>
  </StrictMode>,
)
