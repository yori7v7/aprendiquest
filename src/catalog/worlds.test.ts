import { expect, it } from 'vitest'
import { worlds, course } from './math'
import { unitsFor } from './lessons'

it('incluye doce destinos informativos con identidad estable y sin actividades simuladas', () => {
  expect(worlds).toHaveLength(12)
  expect(new Set(worlds.map((w) => w.id)).size).toBe(worlds.length)
  for (const w of worlds) {
    expect(w.id).toMatch(/^[a-z]+$/)
    expect(w.availability).toBe(unitsFor(w.id).size ? 'available' : 'planned')
    expect(w.objectives.length).toBeGreaterThan(0)
    expect(w.description).toBeTruthy()
    expect(w.clue).toBeTruthy()
  }
})

it('mantiene las claves de la matriz por mundo y grado, incluida la integración propia', () => {
  const keys = [
    'N1 N2',
    'S1',
    'S1',
    'M1 M3',
    'M2 M3',
    'F1 F2 S3',
    'N3 S2',
    'G1 G2',
    'G3',
    'T1',
    'D1',
    'G3 S1 M2 D1',
  ]
  const goals = worlds.flatMap((w) => w.objectives)
  expect(new Set(goals.map((g) => g.id)).size).toBe(goals.length)
  worlds.forEach((w, index) => {
    const refs = w.objectives.flatMap((g) => g.references)
    expect([...new Set(refs.map((r) => r.pdaId))].join(' ')).toBe(keys[index])
    for (const g of w.objectives) {
      expect(g.role).toBe(w.id === 'aventura' ? 'integration' : 'grade')
      expect(g.references.length).toBeGreaterThan(0)
      for (const r of g.references) {
        expect(r.grade).toBe(course.grade)
        expect(r.sourceId).toBe('sep-f4')
        expect(r.page).toBeGreaterThanOrEqual(48)
        expect(r.page).toBeLessThanOrEqual(51)
      }
    }
  })
})
