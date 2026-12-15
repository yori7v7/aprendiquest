import { worlds, type WorldId } from '../catalog/math'
import type { Pilot } from '../catalog/pilots'
export const pages = {
  inicio: 'Inicio',
  mundos: 'Mundos',
  practica: 'Práctica',
  ayuda: 'Biblioteca de ayuda',
  logros: 'Logros',
  perfil: 'Perfil',
  configuracion: 'Configuración',
  informacion: 'Información',
}
export type Page = keyof typeof pages
export type LearningPage = 'ruta' | 'diagnostico' | 'tutores'
export type Route = {
  page: Page | LearningPage | 'missing'
  title: string
  world?: (typeof worlds)[number]
  list?: boolean
  pilot?: Pilot
  review?: true
}
export const link = (page: Page | LearningPage) => '#/' + page
export const worldLink = (id: WorldId, list = false) =>
  link('mundos') + '/' + id + (list ? '?vista=lista' : '')
export const listLink = link('mundos') + '?vista=lista'
export const practiceLink = (id: string) => link('practica') + '/' + id

export const reviewLink = (id: string) => practiceLink(id) + '?modo=repaso'

export function resolvePath(hash: string, activityFor?: (id: string) => Pilot | undefined): Route {
  if (!hash || hash === '#' || hash === '#/') return { page: 'inicio', title: pages.inicio }
  if (hash === link('ruta')) return { page: 'ruta', title: 'Mi ruta de aprendizaje' }
  if (hash === link('diagnostico')) return { page: 'diagnostico', title: 'Misión diagnóstica' }
  if (hash === link('tutores')) return { page: 'tutores', title: 'Acompañamiento' }
  const review = hash.endsWith('?modo=repaso')
  const target = review ? hash.slice(0, -'?modo=repaso'.length) : hash
  const list = hash.endsWith('?vista=lista')
  const pilot = target.startsWith(link('practica') + '/')
    ? activityFor?.(target.slice(link('practica').length + 1))
    : undefined
  if (pilot)
    return {
      page: 'practica',
      title: pilot.title,
      pilot,
      ...(review ? { review: true as const } : {}),
    }
  const path = list ? hash.slice(0, -'?vista=lista'.length) : hash
  const world = worlds.find((w) => worldLink(w.id) === path)
  if (world) return { page: 'mundos', world, title: world.title, list }
  const page = (Object.keys(pages) as Page[]).find((p) => link(p) === path)
  if (page && (!list || page === 'mundos')) return { page, title: pages[page], list }
  return { page: 'missing', title: 'Ruta desconocida' }
}
