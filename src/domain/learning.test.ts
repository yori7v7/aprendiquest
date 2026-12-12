import { describe, expect, it } from 'vitest'
import { phaseFor } from './curriculum'
import { isIndependentSuccess, type Attempt } from './learning'

it('asocia los seis grados de primaria a su fase', () => {
  expect(([1, 2, 3, 4, 5, 6] as const).map(phaseFor)).toEqual([3, 3, 4, 4, 5, 5])
})
describe('evidencia independiente', () => {
  const first: Attempt = {
    id: 'a',
    sessionId: 's',
    topicId: 't',
    presentationId: 'p',
    exercise: { activityId: 'x', seed: '42', generatorVersion: '1', difficulty: 'easy' },
    mode: 'assessment',
    submission: 1,
    hintsUsed: 0,
    correct: true,
    occurredAt: '2026-01-01T00:00:00Z',
  }
  it('acepta un acierto inicial sin ayuda', () => expect(isIndependentSuccess(first)).toBe(true))
  it.each([{ submission: 2 }, { correct: false }, { hintsUsed: 1 }, { mode: 'assisted' as const }])(
    'descarta %o',
    (change) => {
      expect(isIndependentSuccess({ ...first, ...change })).toBe(false)
    },
  )
})
