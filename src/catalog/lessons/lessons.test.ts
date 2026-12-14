import { describe, expect, it } from 'vitest'
import { activityFor } from '../activities'
import { arithmeticActivities, arithmeticLessons as lessons, unitsFor } from './index'
import { difficulties, generate, replay } from '../../domain/education/generator'
import { evaluate, solutionResponse, type Question } from '../../domain/education/question'
import { startSession } from '../../domain/education/session'
import { columns, divisionSteps, products } from '../../domain/math/written'
import { words } from './shared'

type Sample = { lesson: (typeof lessons)[number]; question: Question }
function numericAnswer(question: Question): number[] {
  const spec = question.response
  if (spec.kind === 'number' || spec.kind === 'procedure')
    return spec.fields.map(({ expected }) => {
      expect(expected.denominator).toBe(1n)
      return Number(expected.numerator)
    })
  if (spec.kind === 'choice')
    return [Number(spec.options.find((option) => option.id === spec.correctId)!.value)]
  throw new Error('Se esperaba una respuesta numérica')
}

function verifyNumbers({ lesson, question }: Sample) {
  const [n, x, y, z] = question.operands as readonly [number, number, number, number]
  const spec = question.response
  const skill = lesson.id.slice(4)
  expect(n).toBeGreaterThanOrEqual(0)
  expect(n).toBeLessThanOrEqual(99999)
  if (skill === 'ordinal') {
    expect(n).toBeGreaterThan(0)
    expect(n).toBeLessThanOrEqual(x)
    expect(x).toBeLessThanOrEqual(20)
    expect(numericAnswer(question).at(-1)).toBe(n)
  } else if (skill === 'value' || skill === 'zero') {
    const digit = Number(String(n).at(-1 - x))
    expect(numericAnswer(question)[0]).toBe(digit * 10 ** x)
    if (skill === 'zero') expect(digit).toBe(0)
  } else if (skill === 'compare') {
    expect(x).toBeLessThanOrEqual(99999)
    expect(spec).toMatchObject({ correctId: n < x ? '<' : n > x ? '>' : '=' })
  } else if (spec.kind === 'order') {
    const values = spec.items.map((item) => Number(item.value))
    const sort = (a: number, b: number) => (skill === 'descend' ? b - a : a - b)
    expect(spec.expected).toEqual(values.sort(sort).map((value) => 'n' + value))
  } else if (spec.kind === 'line') {
    expect(spec.marks[spec.expected]).toBe(n + x * y)
    expect(question.prompt.replaceAll(' ', '')).toContain(String(n + x * y))
  } else if (spec.kind === 'match') {
    for (const row of spec.rows) {
      const sum = row.label
        .split('+')
        .reduce((total, part) => total + Number(part.replaceAll(' ', '')), 0)
      expect(spec.options.find((item) => item.id === row.expected)?.value).toBe(String(sum))
    }
  } else {
    expect(numericAnswer(question).at(-1)).toBe(skill === 'pattern' ? n + x * (z ? 4 - y : y) : n)
  }
}

function verifyAdditive({ lesson, question }: Sample) {
  const [a, b, c = 0] = question.operands as readonly [number, number, number?]
  const add = lesson.worldId === 'sumas'
  const skill = lesson.id.slice(4)
  const value = add ? a + b : a - b
  expect(a >= 0 && a <= 9999 && b >= 0 && b <= 9999 && value >= 0).toBe(true)
  const expected =
    skill === 'missing'
      ? b
      : skill === 'check'
        ? add
          ? b
          : a
        : skill === 'integrated'
          ? value + c
          : skill === 'estimate'
            ? c * (Math.floor((a + c / 2) / c) + (add ? 1 : -1) * Math.floor((b + c / 2) / c))
            : value
  expect(numericAnswer(question).at(-1)).toBe(expected)
  const steps = columns(a, b, add ? 'add' : 'subtract')
  const rebuilt =
    steps.reduce((sum, step) => sum + step.digit * 10 ** step.place, 0) +
    (add ? steps.at(-1)!.outgoing * 10 ** steps.length : 0)
  expect(rebuilt).toBe(value)
  if (skill === 'plain' || skill === 'single' || skill === 'multiple') {
    const transfers = steps.filter((step) => step.outgoing).length
    if (skill === 'plain') {
      expect(transfers).toBe(0)
      expect(Math.max(a, b)).toBeLessThanOrEqual(999)
    }
    if (skill === 'single') expect(transfers).toBe(1)
    if (skill === 'multiple') expect(transfers).toBeGreaterThanOrEqual(2)
  }
  if (question.response.kind === 'procedure') {
    for (const f of question.response.fields.slice(0, -1)) {
      const step = [...steps]
        .reverse()
        .find((column) =>
          f.label.endsWith(
            ['unidades', 'decenas', 'centenas', 'unidades de millar'][column.place]!,
          ),
        )!
      const place = 10 ** step.place
      const subtotal = (a % (place * 10)) + (add ? 1 : -1) * (b % (place * 10))
      const reference = f.label.startsWith('Cifra')
        ? Math.floor(value / place) % 10
        : Number(add ? subtotal >= place * 10 : subtotal < 0)
      expect(Number(f.expected.numerator)).toBe(reference)
    }
  }
}

function verifyProduct({ lesson, question }: Sample) {
  const [a, b, c] = question.operands as readonly [number, number, number]
  const skill = lesson.id.split('-')[1]
  expect(a >= 0 && a <= 999 && b >= 0 && b <= 99).toBe(true)
  if (a > 0 && skill === 'table') expect(b >= 1 && b <= 10 && a <= 10).toBe(true)
  if (skill === 'double' || skill === 'triple') expect(a >= 10 && a <= 99).toBe(true)
  if (skill === 'commute') expect(question.response).toMatchObject({ expected: a * b === b * c })
  else
    expect(numericAnswer(question).at(-1)).toBe(
      skill === 'missing' ? b : skill === 'integrated' ? a * b - c : a * b,
    )
  if (question.response.kind === 'procedure') {
    const fields = question.response.fields
    expect(
      Number(fields.find((f) => f.label === 'Producto parcial de unidades')!.expected.numerator),
    ).toBe(a * (b % 10))
    expect(
      Number(fields.find((f) => f.label === 'Producto parcial de decenas')!.expected.numerator),
    ).toBe(a * (b - (b % 10)))
    for (const f of fields.filter((part) => part.label.startsWith('Llevada'))) {
      const place = f.label.startsWith('Llevada de unidades') ? 10 : 100
      const digit = f.label.endsWith('fila de unidades') ? b % 10 : Math.floor(b / 10)
      expect(Number(f.expected.numerator)).toBe(Math.floor(((a % place) * digit) / place))
    }
  }
}

function verifyDivision({ lesson, question }: Sample) {
  const [a, b, q, r, p] = question.operands as readonly [number, number, number, number, number]
  const skill = lesson.id.slice(4)
  expect(a >= 0 && a <= 999 && b > 0 && b <= 99 && r >= 0 && r < b).toBe(true)
  expect(BigInt(a) / BigInt(b)).toBe(BigInt(q))
  expect(BigInt(a) % BigInt(b)).toBe(BigInt(r))
  expect(a).toBe(b * q + r)
  if (skill === 'half') expect(a >= 10 && a <= 98 && b === 2 && r === 0).toBe(true)
  if (skill === 'two') expect(b).toBeGreaterThanOrEqual(10)
  if (skill === 'digit') expect(b).toBeLessThan(10)
  if (skill === 'challenge') expect(question.response).toMatchObject({ expected: p < b })
  else {
    const expected =
      skill === 'check'
        ? [a]
        : skill === 'integrated'
          ? [Math.ceil(a / b)]
          : skill === 'context'
            ? [p ? Math.ceil(a / b) : a % b]
            : skill === 'estimate'
              ? [q - (q % p)]
              : ['digit', 'two', 'written', 'remainder'].includes(skill)
                ? [q, r]
                : [q]
    expect(numericAnswer(question).slice(-expected.length)).toEqual(expected)
  }
  if (question.response.kind === 'procedure') {
    expect(
      question.response.fields.filter((f) => f.label.startsWith('Cifra del cociente')),
    ).toHaveLength(String(q).length)
    for (const f of question.response.fields.slice(0, -2)) {
      const place = ['unidades', 'decenas', 'centenas'].findIndex((name) => f.label.endsWith(name))
      const prefix = Math.trunc(a / 10 ** place)
      const answer = f.label.startsWith('Cifra')
        ? Math.trunc(prefix / b) % 10
        : f.label.startsWith('Producto')
          ? (Math.trunc(prefix / b) % 10) * b
          : prefix % b
      expect(Number(f.expected.numerator)).toBe(answer)
    }
  }
}

const verify = {
  numeros: verifyNumbers,
  sumas: verifyAdditive,
  restas: verifyAdditive,
  multiplicacion: verifyProduct,
  divisiones: verifyDivision,
} as const

describe('aritmética de fase 04 · 1,000 casos por lección', () => {
  it.each(lessons.map((lesson) => [lesson.id, lesson] as const))('%s', (_id, lesson) => {
    if (!(lesson.worldId in verify)) throw new Error('Familia sin oráculo')
    const oracle = verify[lesson.worldId as keyof typeof verify]
    const alternatives = new Set()
    const positions = new Map<number, number[]>()
    for (const difficulty of difficulties) {
      for (let sample = 0; sample < 200; sample++) {
        const question = generate(lesson, difficulty, 'phase04-' + sample)
        expect(evaluate(question, solutionResponse(question)).status).toBe('correct')
        oracle({ lesson, question })
        const response = question.response
        if (response.kind === 'choice') {
          const size = response.options.length
          const totals = positions.get(size) ?? Array<number>(size).fill(0)
          const index = response.options.findIndex((item) => item.id === response.correctId)
          totals[index] = totals[index]! + 1
          positions.set(size, totals)
        }
        alternatives.add(question.fingerprint)
        if (sample === 0) {
          expect(replay(lesson, question.key)).toEqual(question)
          expect(question.solution.every(Boolean)).toBe(true)
          expect(question.hints.length).toBeGreaterThanOrEqual(2)
        }
      }
      const session = startSession(lesson, {
        id: 'round',
        seed: lesson.id,
        mode: 'assessment',
        difficulty,
        count: 10,
      })
      expect(new Set(session.queue.map((s) => s.question.fingerprint)).size).toBe(10)
    }
    expect(alternatives.size).toBeGreaterThanOrEqual(10)
    for (const [size, totals] of positions) {
      const typical = totals.reduce((a, b) => a + b, 0) / size
      expect(totals.every((count) => count > typical / 2 && count < typical * 1.5)).toBe(true)
    }
  })
})

it('mantiene identificadores estables, dependencias ordenadas y catorce unidades', () => {
  const ordered = new Set<string>()
  for (const lesson of lessons) {
    expect(lesson.prerequisites.every((id) => ordered.has(id))).toBe(true)
    expect(lesson.version).toBe('1')
    ordered.add(lesson.id)
  }
  const ids = arithmeticActivities.map((a) => a.id)
  expect(new Set(ids).size).toBe(ids.length)
  expect(
    Object.keys(verify).reduce((total, id) => total + unitsFor(id as keyof typeof verify).size, 0),
  ).toBe(14)
})

it.each(Array.from({ length: 10 }, (_, i) => i + 1))(
  'la tabla %s cubre los diez factores con todas las dificultades',
  (table) => {
    const activity = activityFor('mul-table-' + table)!
    for (const difficulty of difficulties) {
      const session = startSession(activity, {
        id: 'table',
        seed: 'tabla-' + table,
        mode: 'assessment',
        difficulty,
        count: 10,
      })
      expect(
        session.queue.map(({ question }) => question.operands[1]!).sort((a, b) => a - b),
      ).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
      for (const { question } of session.queue) {
        expect(question.operands[0]).toBe(table)
        expect(numericAnswer(question)[0]).toBe(table * question.operands[1]!)
      }
    }
  },
)

it('verifica ceros, llevadas, reagrupación a través de ceros y límites de división', () => {
  expect(columns(1000, 1, 'subtract').map((c) => [c.digit, c.outgoing])).toEqual([
    [9, 1],
    [9, 1],
    [9, 1],
    [0, 0],
  ])
  expect(columns(9999, 9999, 'add').map((c) => [c.digit, c.outgoing])).toEqual([
    [8, 1],
    [9, 1],
    [9, 1],
    [9, 1],
  ])
  expect(products(999, 99).map((r) => r.product)).toEqual([8991, 89910])
  expect(products(0, 1)[0]?.product).toBe(0)
  expect(divisionSteps(0, 99)[0]).toMatchObject({ times: 0, remainder: 0 })
  expect(divisionSteps(990, 99).map((step) => [step.times, step.remainder])).toEqual([
    [0, 9],
    [1, 0],
    [0, 0],
  ])
  expect(divisionSteps(999, 10).at(-1)?.remainder).toBe(9)
  expect(() => divisionSteps(100, 0)).toThrow()
  expect(() => divisionSteps(1000, 10)).toThrow()
  expect(() => columns(0, 1, 'subtract')).toThrow()
  expect([
    'cien',
    'veintiún mil',
    'treinta y un mil',
    'noventa y nueve mil novecientos noventa y nueve',
  ]).toEqual([100, 21000, 31000, 99999].map(words))
})

it('distingue un procedimiento incompleto, un paso erróneo y un resultado correcto', () => {
  const lesson = activityFor('res-vertical')!
  const question = generate(lesson, 'master', 'steps')
  const solution = solutionResponse(question) as string[]
  expect(
    evaluate(
      question,
      solution.map((v, i) => (i === 1 ? '' : v)),
    ).status,
  ).toBe('incomplete')
  expect(
    evaluate(
      question,
      solution.map((v, i) => (i === 1 ? '−1' : v)),
    ).status,
  ).toBe('invalid')
  expect(
    evaluate(
      question,
      solution.map((v, i) => (i === 1 ? String(Number(v) + 1) : v)),
    ),
  ).toMatchObject({
    status: 'incorrect',
    feedback: { misconceptionId: 'procedure-2' },
  })
  expect(evaluate(question, solution).status).toBe('correct')
})

it('valida parejas faltantes, repetidas y permutaciones incorrectas', () => {
  const lesson = activityFor('num-compose')!
  const question = generate(lesson, 'easy', 'parejas')
  const answer = solutionResponse(question) as string[]
  expect(evaluate(question, ['', answer[1], answer[2]]).status).toBe('incomplete')
  expect(evaluate(question, [answer[0], answer[0], answer[2]]).status).toBe('invalid')
  expect(evaluate(question, [answer[1], answer[0], answer[2]]).status).toBe('incorrect')
  expect(evaluate(question, answer).status).toBe('correct')
})
