import { expect, it } from 'vitest'
import { worlds } from '../catalog/math'
import { resolve, worldLink } from './routes'
it('resuelve actividades y repasos con el catálogo diferido', () => {
  expect(resolve('#/practica/sumar').pilot?.id).toBe('sumar')
  expect(resolve('#/practica/sumar?modo=repaso').review).toBe(true)
  expect(resolve('#/practica/inexistente').page).toBe('missing')
})
it('distingue los detalles y preserva la vista de procedencia', () => {
  for (const world of worlds) {
    for (const list of [true, false])
      expect(resolve(worldLink(world.id, list))).toEqual({
        page: 'mundos',
        title: world.title,
        world,
        list,
      })
  }
})
it('acepta la raíz y rechaza rutas ajenas o mal formadas', () => {
  expect(resolve('').page).toBe('inicio')
  for (const hash of [
    '#/%ZZ',
    '#/constructor',
    '#/mundos/otro',
    '#/mundos/numeros/extra',
    '#/logros?vista=lista',
  ])
    expect(resolve(hash).page).toBe('missing')
})
