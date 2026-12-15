import { describe, expect, it } from 'vitest'
import { complementLessons, lessons } from './index'
import { difficulties, generate, replay } from '../../domain/education/generator'
import { evaluate, solutionResponse, type Question } from '../../domain/education/question'
import { startSession } from '../../domain/education/session'
import {
  boundary,
  classify,
  cubeNet,
  fixedHexominoes,
  normalizeCells,
  vertexCells,
} from '../../domain/math/geometry'
import { clockAngles, elapsed, monthLength, plusDays } from '../../domain/math/calendar'
import { summarizeFrequencies, barScale } from '../../domain/math/frequency'
import type { Cell } from '../../domain/education/complement-models'

function fields(question: Question) {
  const response = question.response
  if (response.kind === 'number' || response.kind === 'fraction' || response.kind === 'procedure')
    return response.fields.map(({ expected }) => expected)
  return []
}
function integerAnswer(question: Question) {
  return Number(fields(question)[0]?.numerator)
}
function independentChecks(id: string, q: Question) {
  const [a, b, c, d, e] = q.operands as readonly [number, number, number, number, number]
  const response = q.response
  const model = q.model
  if (model?.kind === 'portions') {
    expect(
      model.portions.every(
        (part) =>
          part.denominator >= 2 && part.numerator >= 0 && part.numerator <= part.denominator,
      ),
    ).toBe(true)
  }
  if (id === 'frac-meaning' || id === 'frac-circle' || id === 'frac-old') {
    expect(response).toMatchObject({ kind: 'visual', parts: b, target: a })
    expect(b).toBeGreaterThan(a)
    expect(id === 'frac-old' ? [2, 4, 8, 16] : [3, 5, 6, 9, 10]).toContain(b)
  } else if (id === 'frac-equal') {
    expect(response).toMatchObject({ expected: c === 1 })
  } else if (id === 'frac-like' || id === 'frac-unlike' || id === 'frac-context') {
    const result = fields(q)[0]!
    expect(result.numerator * BigInt(b * d)).toBe(
      result.denominator * BigInt(a * d + (e ? -1 : 1) * b * c),
    )
  } else if (id === 'frac-whole' || id === 'frac-set') {
    expect(integerAnswer(q)).toBe((id === 'frac-whole' ? b : a) * c)
  } else if (id === 'frac-equiv' || id === 'frac-parts') {
    const result = fields(q)[0]!
    expect(result.numerator * BigInt(b)).toBe(result.denominator * BigInt(a))
  } else if (id.startsWith('frac-same-') || id === 'frac-general') {
    const delta = a * d - b * c
    expect(response).toMatchObject({ correctId: delta < 0 ? '<' : delta > 0 ? '>' : '=' })
  } else if (id === 'frac-split') {
    const val = fields(q)[0]!
    expect(val.numerator * BigInt(c)).toBe(val.denominator * BigInt(b))
  } else if (id === 'frac-line') {
    expect(response).toMatchObject({ expected: a })
  } else if (response.kind === 'basket') {
    if (model?.kind !== 'shopping') throw new Error('Falta la lista de precios')
    const subtotal = model.products
      .filter((item) => response.wanted.includes(item.id))
      .reduce((t, x) => t + x.cents, 0)
    expect(response.total.numerator * 100n).toBe(BigInt(subtotal) * response.total.denominator)
    expect(response.change.numerator * 100n).toBe(
      BigInt(model.bill - subtotal) * response.change.denominator,
    )
  } else if (id === 'dec-add' || id === 'dec-subtract' || id === 'dec-vertical') {
    const val = fields(q).at(-1)!
    expect(100n * val.numerator).toBe(val.denominator * BigInt(a + (c ? -1 : 1) * b))
    if (id === 'dec-vertical')
      expect(integerAnswer(q)).toBe(Number(c ? a % 100 < b % 100 : (a % 100) + (b % 100) >= 100))
  } else if (
    id === 'dec-tenths' ||
    id === 'dec-hundred' ||
    id === 'dec-words' ||
    id === 'dec-fraction'
  ) {
    if (id === 'dec-tenths') expect(a % 10).toBe(0)
    if (response.kind === 'visual') expect(response).toMatchObject({ parts: 100, target: a })
    else {
      const exact = fields(q)[0]!
      expect(exact.numerator * 100n).toBe(exact.denominator * BigInt(a))
    }
  } else if (id === 'dec-place') {
    const cents = String(a).padStart(2, '0')
    expect(integerAnswer(q)).toBe(Number(cents.at(b ? -2 : -1)))
  } else if (id === 'dec-estimate') {
    const rounded = Math.round(a / 100) + (c ? -1 : 1) * Math.round(b / 100)
    const expected = fields(q)[0]!
    expect(expected.numerator).toBe(expected.denominator * BigInt(rounded))
  } else if (id === 'dec-order' && response.kind === 'order') {
    const sorted = response.items.map((item) => item.value).sort((x, y) => Number(x) - Number(y))
    expect(response.expected).toEqual(sorted)
  } else if (id === 'dec-zeros') {
    expect(response).toMatchObject({ correctId: a === b ? '=' : '<' })
  } else if (id === 'dec-line') {
    expect(response).toMatchObject({ expected: c })
  } else if (model?.kind === 'net') {
    if (id === 'geo-net') expect(response).toMatchObject({ expected: cubeNet(model.cells) })
    else {
      const available = model.choices!.filter((cell) => cubeNet([...model.cells, cell]))
      expect(available).toHaveLength(1)
      expect(response).toMatchObject({
        correctId: 'Columna ' + (available[0]![0] + 1) + ', fila ' + (available[0]![1] + 1),
      })
    }
  } else if (id === 'geo-diagonal' && model?.kind === 'polygon') {
    if (model.diagonals) {
      // Longitudes al cuadrado y la identidad pitagórica dan un oráculo independiente.
      const squares = [0, 1].map((i) => {
        const from = model.points[i]!,
          to = model.points[i + 2]!
        return {
          dx: to[0] - from[0],
          dy: to[1] - from[1],
          len: (to[0] - from[0]) ** 2 + (to[1] - from[1]) ** 2,
        }
      })
      const [x, y] = squares as [(typeof squares)[number], (typeof squares)[number]]
      const equal = x.len === y.len
      const perpendicular = (x.dx + y.dx) ** 2 + (x.dy + y.dy) ** 2 === x.len + y.len
      expect(response).toMatchObject({
        correctId: equal
          ? perpendicular
            ? 'Cumplen ambas propiedades'
            : 'Tienen la misma longitud'
          : perpendicular
            ? 'Son perpendiculares'
            : 'No cumplen ninguna',
      })
    } else
      expect(response).toMatchObject({
        expected: Math.abs(b - c) !== 1 && Math.abs(b - c) !== a - 1,
      })
  } else if (id === 'geo-parts') {
    expect(integerAnswer(q)).toBe([a + 2, 3 * a, 2 * a][b])
  } else if (id === 'geo-prism') {
    expect(integerAnswer(q)).toBe(a)
  } else if (id === 'geo-triangular') {
    expect(integerAnswer(q)).toBe((b - a) * [1, 3, 2][c]!)
  } else if (id === 'med-area-perimeter') {
    expect(fields(q).map((f) => Number(f.numerator))).toEqual([2 * a + 2 * b, a * b])
  } else if (id === 'med-perimeter' || id === 'med-fence') {
    expect(integerAnswer(q)).toBe(2 * a + 2 * b)
  } else if (id === 'med-tiles') {
    expect(integerAnswer(q)).toBe(a * b - c)
  } else if (id === 'med-length') {
    expect(integerAnswer(q)).toBe(a * c + b)
  } else if (id === 'med-mass' || id === 'med-capacity') {
    expect(integerAnswer(q)).toBe(1000 * a + (1000 * b) / c)
  } else if (id === 'time-calendar') {
    const independent = new Date(Date.UTC(a, b - 1, c + d))
    expect(fields(q).map((f) => Number(f.numerator))).toEqual([
      independent.getUTCDate(),
      independent.getUTCMonth() + 1,
      independent.getUTCFullYear(),
    ])
  } else if (id === 'time-read' || id === 'time-set' || id === 'time-formats') {
    expect(response).toMatchObject({ minutes: a })
    if (model?.kind === 'clock') expect(model.minutes).toBe(a)
  } else if (id === 'time-midnight') {
    expect(integerAnswer(q)).toBe(1440 - a + b)
  } else if (id === 'time-duration') {
    expect(integerAnswer(q)).toBe(b - a)
  } else if (id === 'time-equivalence' || id === 'time-basic') {
    expect(integerAnswer(q)).toBe([60, 60, 24, 3600][c]! * a + b)
  } else if (id === 'time-end') {
    expect(response).toMatchObject({ minutes: (a + b) % 1440 })
  } else if (id === 'time-periods' || id === 'time-eras') {
    expect(integerAnswer(q)).toBe(b * c)
  } else if (model?.kind === 'frequencies') {
    const highest = [...model.rows].sort((x, y) => y.count - x.count)[0]!.count
    if (id === 'data-mode')
      expect(response).toMatchObject({
        correctId: model.rows.find((item) => item.count === highest)?.label,
      })
    if (id === 'data-ties')
      expect(response).toMatchObject({
        expected: model.rows.filter((item) => item.count === highest).map((item) => item.label),
      })
    if (id === 'data-scale') expect(integerAnswer(q)).toBe(highest > 20 ? 5 : highest > 10 ? 2 : 1)
    if (id === 'data-table' || id === 'data-bars')
      expect(integerAnswer(q)).toBe(model.rows[q.operands.at(-1)!]?.count)
    if (id === 'data-compare') {
      const i = q.operands.at(-1)!
      expect(integerAnswer(q)).toBe(
        Math.abs(model.rows[i]!.count - model.rows[(i + 1) % model.rows.length]!.count),
      )
    }
    if (id === 'data-conclude')
      expect(response).toMatchObject({
        expected: model.rows
          .filter((row) => row.count >= q.operands.at(-1)!)
          .map((row) => row.label),
      })
    if (id === 'data-count')
      expect(integerAnswer(q)).toBe(model.rows.reduce((t, x) => t + x.count, 0))
    expect(model.rows.every((row) => row.count >= 0)).toBe(true)
  } else if (id.startsWith('mission-') && a === 0) {
    expect(fields(q).map((f) => Number(f.numerator))).toEqual([Math.floor(d / b), d % b])
  }
}

describe('fases A–G · 200 semillas por nivel de cada lección nueva', () => {
  it.each(complementLessons.map((lesson) => [lesson.id, lesson] as const))('%s', (_id, lesson) => {
    for (const difficulty of difficulties) {
      for (let i = 0; i < 200; i++) {
        const q = generate(
          lesson,
          difficulty,
          lesson.worldId === 'aventura' ? JSON.stringify(['p05-' + i, i % 5]) : 'p05-' + i,
        )
        expect(evaluate(q, solutionResponse(q)).status).toBe('correct')
        independentChecks(lesson.id, q)
        expect(q.hints.length).toBeGreaterThanOrEqual(2)
        if (i === 0) expect(replay(lesson, q.key)).toEqual(q)
      }
      const session = startSession(lesson, {
        id: 'prueba',
        seed: 'prueba-' + lesson.id,
        difficulty,
        mode: 'assessment',
        count: 10,
      })
      expect(new Set(session.queue.map(({ question }) => question.fingerprint)).size).toBe(10)
      if (lesson.worldId === 'aventura')
        expect(session.queue.map(({ question }) => question.prompt.split(' · ')[0])).toEqual(
          Array.from({ length: 10 }, (_, i) => 'Etapa ' + ((i % 5) + 1) + ' de 5'),
        )
    }
  })
})

it('cubre 159 objetivos individuales y conserva la trazabilidad de prerrequisitos', () => {
  const ordered = new Set<string>()
  for (const lesson of lessons) {
    expect(ordered.has(lesson.id)).toBe(false)
    expect(lesson.prerequisites.every((id) => ordered.has(id))).toBe(true)
    ordered.add(lesson.id)
  }
  expect(ordered.size).toBe(159)
})

it('distingue categorías geométricas inclusivas y rechaza un polígono que se cruza', () => {
  expect(
    classify([
      [0, 0],
      [3, 0],
      [3, 3],
      [0, 3],
    ]),
  ).toEqual(['cuadrilátero', 'paralelogramo', 'rectángulo', 'rombo', 'cuadrado'])
  expect(
    classify([
      [0, 0],
      [4, 0],
      [3, 2],
      [0, 2],
    ]),
  ).toEqual(['cuadrilátero', 'trapecio'])
  expect(
    classify([
      [0, 0],
      [3, 3],
      [3, 0],
      [0, 3],
    ]),
  ).toEqual([])
})

it('examina los 216 hexominós fijos y encuentra las 11 redes libres del cubo', () => {
  const shapes = fixedHexominoes()
  const free = (shape: readonly Cell[]) => {
    let variant = [...shape]
    const representations: string[] = []
    for (let i = 0; i < 4; i++) {
      variant = variant.map(([x, y]) => [-y, x])
      representations.push(
        normalizeCells(variant).toString(),
        normalizeCells(variant.map(([x, y]) => [-x, y])).toString(),
      )
    }
    return representations.sort()[0]
  }
  expect(shapes).toHaveLength(216)
  expect(new Set(shapes.map(free)).size).toBe(35)
  // Un total de 11 también podría ocultar un falso positivo y un falso negativo.
  // Patrones planos de referencia, sin recurrir al cálculo de normales del plegado.
  const patterns = [
    // Una banda de cuatro caras y dos tapas opuestas.
    'X/XXXX/X',
    'X/XXXX/.X',
    'X/XXXX/..X',
    'X/XXXX/...X',
    '.X/XXXX/.X',
    '.X/XXXX/..X',
    // Tres caras en línea y la cuarta a la izquierda de la tapa superior.
    'XX/.XXX/.X',
    'XX/.XXX/..X',
    'XX/.XXX/...X',
    // Dos bandas de tres o tres pares escalonados.
    'XXX/..XXX',
    'XX/.XX/..XX',
  ]
  const reference = new Set(
    patterns.map((pattern) =>
      free(
        pattern
          .split('/')
          .flatMap((row, y) =>
            [...row].flatMap((mark, x): Cell[] => (mark === 'X' ? [[x, y]] : [])),
          ),
      ),
    ),
  )
  expect(reference.size).toBe(11)
  for (const shape of shapes) expect(cubeNet(shape)).toBe(reference.has(free(shape)))
  expect(
    cubeNet([
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
      [1, 2],
    ]),
  ).toBe(true)
  expect(
    cubeNet([
      [0, 0],
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ]),
  ).toBe(false)
})

it('verifica frontera, años de siglo, cruce de medianoche, manecillas y modos empatados', () => {
  expect(boundary(vertexCells(4, 3, 2))).toBe(14)
  expect(monthLength(1900, 2)).toBe(28)
  expect(monthLength(2000, 2)).toBe(29)
  expect(plusDays([2024, 2, 28], 2)).toEqual([2024, 3, 1])
  expect(plusDays([2026, 12, 31], 1)).toEqual([2027, 1, 1])
  expect(elapsed(23 * 60 + 50, 15, true)).toBe(25)
  expect(clockAngles(3 * 60 + 30)).toEqual({ hour: 105, minute: 180 })
  expect(clockAngles(12 * 60)).toEqual({ hour: 0, minute: 0 })
  expect(
    summarizeFrequencies([
      { label: 'A', count: 2 },
      { label: 'B', count: 2 },
      { label: 'C', count: 1 },
    ]),
  ).toEqual({ modes: ['A', 'B'], max: 2, total: 5 })
  expect(
    summarizeFrequencies([
      { label: 'A', count: 0 },
      { label: 'B', count: 0 },
    ]).modes,
  ).toEqual([])
  expect(barScale(31)).toEqual({ step: 5, maximum: 35 })
})

it('no acepta respuestas inválidas o incompletas en carrito, reloj y cuadrícula', () => {
  const question = (id: string) =>
    generate(
      complementLessons.find((item) => item.id === id)!,
      'beginner',
      'validacion',
    )
  const basket = question('dec-market')
  expect(evaluate(basket, ['', '']).status).toBe('incomplete')
  expect(evaluate(basket, ['12.03', '3.50', 'objeto-externo']).status).toBe('invalid')
  const clock = question('time-set')
  expect(evaluate(clock, ['23', '60']).status).toBe('invalid')
  expect(evaluate(clock, ['', '15']).status).toBe('incomplete')
  const hundred = question('dec-hundred')
  expect(evaluate(hundred, [0, 101]).status).toBe('invalid')
  expect(evaluate(hundred, [0, 0]).status).toBe('invalid')
})

it('asigna la misma huella a dos representaciones equivalentes de una misma fracción', () => {
  const generator = complementLessons.find((lesson) => lesson.id === 'frac-equiv')!
  const draw = (values: number[]) => ({ integer: () => values.shift()! })
  const third = generate(generator, 'master', 'a', undefined, draw([0, 1, 2]))
  const twoSixths = generate(generator, 'master', 'b', undefined, draw([2, 2, 2]))
  expect(third.prompt).not.toBe(twoSixths.prompt)
  expect(third.fingerprint).toBe(twoSixths.fingerprint)
})
