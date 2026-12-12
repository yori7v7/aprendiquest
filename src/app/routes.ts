import { worlds, type WorldId } from '../catalog/math'
export const pages = {
  inicio: 'Inicio',
  mundos: 'Mundos',
  practica: 'Práctica',
  logros: 'Logros',
  perfil: 'Perfil',
  configuracion: 'Configuración',
  informacion: 'Información',
}
export type Page = keyof typeof pages
export type Route = {
  page: Page | 'missing'
  title: string
  world?: (typeof worlds)[number]
  list?: boolean
}
export const link = (page: Page) => '#/' + page
export const worldLink = (id: WorldId, list = false) =>
  link('mundos') + '/' + id + (list ? '?vista=lista' : '')
export const listLink = link('mundos') + '?vista=lista'

export function resolve(hash: string): Route {
  if (!hash || hash === '#' || hash === '#/') return { page: 'inicio', title: pages.inicio }
  const list = hash.endsWith('?vista=lista')
  const path = list ? hash.slice(0, -'?vista=lista'.length) : hash
  const world = worlds.find((w) => worldLink(w.id) === path)
  if (world) return { page: 'mundos', world, title: world.title, list }
  const page = (Object.keys(pages) as Page[]).find((p) => link(p) === path)
  if (page && (!list || page === 'mundos')) return { page, title: pages[page], list }
  return { page: 'missing', title: 'Ruta desconocida' }
}
