import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { DifficultyLabel, Progress, Status } from './Controls'
import { Questy, type Pose } from './Questy'

it('no presenta avances sin un total válido ni fuera de rango', () => {
  const render = (completed: number, total: number) =>
    renderToStaticMarkup(createElement(Progress, { label: 'Prueba', completed, total }))
  expect(render(0, 0)).toBe('')
  expect(render(4, 3)).toBe('')
  expect(render(-1, 2)).toBe('')
  expect(render(1, 3)).toContain('<progress')
})
it('distingue dificultad y disponibilidad de desarrollo o progreso', () => {
  expect(renderToStaticMarkup(createElement(DifficultyLabel, { level: 'master' }))).toContain(
    'Maestro',
  )
  expect(renderToStaticMarkup(createElement(Status, { value: 'planned' }))).toContain(
    'En preparación',
  )
  expect(renderToStaticMarkup(createElement(Status, { value: 'locked' }))).toContain(
    'Por desbloquear',
  )
})
it('describe las siete poses de Questy', () => {
  const poses: Pose[] = ['welcome', 'neutral', 'think', 'explain', 'cheer', 'support', 'rest']
  for (const pose of poses)
    expect(renderToStaticMarkup(createElement(Questy, { pose }))).toContain('aria-label="Questy')
})
