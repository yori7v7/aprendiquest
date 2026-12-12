import { expect, it } from 'vitest'
import { course, preview } from './math'

it('evita identificadores repetidos en la vista previa', () => {
  expect(new Set(preview.map((goal) => goal.id)).size).toBe(preview.length)
})
it('cada objetivo del grado apunta a la sección matemática de Fase 4', () => {
  for (const goal of preview) {
    expect(goal.role).toBe('grade')
    expect(goal.references.length).toBeGreaterThan(0)
    for (const link of goal.references) {
      expect(link.grade).toBe(course.grade)
      expect(link.sourceId).toBe('sep-f4')
      expect(link.page).toBeGreaterThanOrEqual(48)
      expect(link.page).toBeLessThanOrEqual(51)
      expect(link.pdaId).toMatch(/^[A-Z]\d+$/)
    }
  }
})
