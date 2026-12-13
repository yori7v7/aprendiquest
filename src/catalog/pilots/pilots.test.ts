import { describe, expect, it } from 'vitest'
import { worlds } from '../math'
import { difficulties, generate, replay } from '../../domain/education/generator'
import { evaluate, type Question } from '../../domain/education/question'
import { startSession } from '../../domain/education/session'
import { pilots } from './index'

const fmt = new Intl.NumberFormat('es-MX')
const fractionDenominators = [3, 5, 6, 9, 10]
function decimalString(cents: number) {
  return Math.floor(cents / 100) + '.' + String(cents % 100).padStart(2, '0')
}

// Independent oracle over bounded integers. It never calls the production arithmetic helpers.
function check(question: Question, index: number): unknown {
  const [a, b, c] = question.operands as readonly [number, number, number?]
  const { prompt, solution, response } = question
  const steps = solution.join(' ')
  const id = question.key.activityId
  const asks = (...args: string[]) => args.forEach((value) => expect(prompt).toContain(value))
  const explains = (value: string) => expect(steps).toContain(value)
  function numeric(value: number) {
    explains(String(value))
    return [String(value)]
  }
  switch (id) {
    case 'valor-posicional': {
      const place = ['unidades', 'decenas', 'centenas', 'unidades de millar', 'decenas de millar'][
        b
      ]!
      asks(fmt.format(a), place)
      expect(b).toBeLessThanOrEqual([1, 2, 3, 4, 4][index]!)
      expect(a).toBeLessThan(100000)
      const value = (Math.floor(a / 10 ** b) % 10) * 10 ** b
      explains(fmt.format(value))
      if (response.kind !== 'choice') throw Error('Modalidad incorrecta')
      return response.options.find((o) => o.value === String(value))?.id
    }
    case 'ordenar':
      expect(a < b && b < c! && c! <= 99999).toBe(true)
      expect(a).toBeGreaterThanOrEqual([10, 40, 100, 1000, 10000][index]!)
      for (const operand of [a, b, c!]) explains(fmt.format(operand))
      if (response.kind !== 'order') throw Error('Modalidad incorrecta')
      return [...response.items].sort((x, y) => Number(x.value) - Number(y.value)).map((x) => x.id)
    case 'sumar':
      expect(Math.max(a, b)).toBeLessThanOrEqual([29, 89, 350, 1700, 4999][index]!)
      asks(String(a), String(b))
      return numeric(a + b)
    case 'restar':
      expect(a > b && b > 0 && a <= [49, 99, 599, 2499, 9999][index]!).toBe(true)
      asks(String(a), String(b))
      return numeric(a - b)
    case 'multiplicar':
      expect(a).toBeLessThanOrEqual([9, 22, 99, 399, 999][index]!)
      expect(b).toBeLessThanOrEqual([9, 9, 15, 39, 99][index]!)
      asks(a + ' ventanas', b + ' edificios')
      explains(a + ' × ' + b + ' = ' + a * b)
      if (response.kind !== 'choice') throw Error('Modalidad incorrecta')
      for (const option of response.options)
        expect(/^\d+$/.test(option.value) && Number(option.value) >= 0).toBe(true)
      return response.options.find((o) => o.value === String(a * b))?.id
    case 'dividir': {
      expect(a <= 999 && b >= 2 && b <= [6, 9, 19, 49, 99][index]!).toBe(true)
      asks('Reparte ' + a, 'en ' + b + ' bolsas')
      let q = 0,
        r = a
      while (r >= b) {
        q++
        r -= b
      }
      explains(b + ' × ' + q + ' = ' + (a - r))
      explains('Sobran ' + r)
      expect(b * q + r).toBe(a)
      return [String(q), String(r)]
    }
    case 'fracciones-visuales':
      expect(fractionDenominators).toContain(b)
      expect(a > 0 && a < b).toBe(true)
      asks(a + '/' + b)
      explains('1/' + b)
      if (response.kind !== 'visual') throw Error('Modalidad incorrecta')
      expect(response.parts).toBe(b)
      return Array.from({ length: a }, (_, i) => b - i - 1)
    case 'equivalencias': {
      expect(fractionDenominators).toContain(b)
      asks(a + '/' + b)
      let divisor = Math.min(a, b)
      while (a % divisor !== 0 || b % divisor !== 0) divisor--
      const result =
        index >= 3 || divisor > 1 ? a / divisor + '/' + b / divisor : a * 2 + '/' + b * 2
      explains(result)
      return [result]
    }
    case 'comparar-decimales':
      asks(decimalString(a), decimalString(b))
      explains(a + ' centésimos')
      explains(b + ' centésimos')
      return a < b
    case 'cambio':
      expect(a > b && b <= [499, 999, 2499, 4999, 9999][index]!).toBe(true)
      asks('$' + decimalString(a), '$' + decimalString(b))
      explains(a - b + ' centavos')
      return [decimalString(a - b)]
    default:
      throw Error('Falta oráculo para ' + id)
  }
}

describe('pilotos con oráculo independiente', () => {
  it.each(pilots)('$id · 1,000 semillas, restricciones, enunciados y soluciones', (pilot) => {
    const distinct = new Set<string>()
    const positions = [0, 0, 0, 0]
    for (let i = 0; i < 1000; i++) {
      const index = i % 5,
        level = difficulties[index]!,
        seed = 'fase02:' + i
      const question = generate(pilot, level, seed)
      const duplicate = generate(pilot, level, seed)
      expect(duplicate).toEqual(question)
      expect(evaluate(question, check(question, index)).status).toBe('correct')
      expect(question.hints).toHaveLength(2)
      distinct.add(question.fingerprint)
      if (question.response.kind === 'choice') {
        const response = question.response
        expect(new Set(response.options.map((o) => Number(o.value))).size).toBe(4)
        const position = response.options.findIndex((o) => o.id === response.correctId)
        positions[position] = (positions[position] ?? 0) + 1
        const wrong = response.options.find((o) => o.id !== response.correctId)
        expect(evaluate(question, wrong?.id).status).toBe('incorrect')
      }
    }
    expect(distinct.size).toBeGreaterThan(9)
    if (positions.some(Boolean)) for (const n of positions) expect(n).toBeGreaterThan(195)
  })
  it('mantiene trazabilidad, identidades y variedad dentro de 50 sesiones', () => {
    expect(new Set(pilots.map((p) => p.id)).size).toBe(10)
    for (const pilot of pilots) {
      const world = worlds.find((w) => w.id === pilot.worldId)
      expect(
        world?.objectives.find((o) => o.id === pilot.objectiveId)?.references.length,
      ).toBeGreaterThan(0)
      for (const difficulty of difficulties) {
        const queue = startSession(pilot, {
          id: 'demo',
          seed: 'revisar ' + pilot.id + difficulty,
          mode: 'assessment',
          difficulty,
          count: 10,
        }).queue
        expect(new Set(queue.map((p) => p.id)).size).toBe(10)
        expect(new Set(queue.map((p) => p.question.fingerprint)).size).toBe(10)
        const positions = [0, 0, 0, 0]
        for (const { question } of queue) {
          expect(replay(pilot, question.key)).toEqual(question)
          const response = question.response
          if (response.kind === 'choice') {
            const col = response.options.findIndex((o) => o.id === response.correctId)
            positions[col] = (positions[col] ?? 0) + 1
          }
        }
        expect(Math.max(...positions) - Math.min(...positions)).toBeLessThanOrEqual(1)
      }
    }
  })
})
