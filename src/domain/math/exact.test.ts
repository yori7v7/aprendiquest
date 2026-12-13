import { expect, it } from 'vitest'
import {
  add,
  centsString,
  compare,
  decimal,
  divide,
  divmod,
  equivalent,
  fraction,
  gcd,
  money,
  multiply,
  parse,
  subtract,
} from './exact'

it('conserva enteros mayores que el rango exacto de number', () => {
  const big = 9_007_199_254_740_993n
  expect(add(fraction(big), fraction(1n))).toEqual(fraction(9_007_199_254_740_994n))
  expect(subtract(fraction(big), fraction(big + 1n))).toEqual(fraction(-1n))
})
it('opera con fracciones exactas, simplifica y ordena', () => {
  expect(fraction(4n, -6n)).toEqual({ numerator: -2n, denominator: 3n })
  expect(gcd(-36n, 24n)).toBe(12n)
  expect(fraction(0n, 8n).denominator).toBe(1n)
  expect(add(fraction(1n, 6n), fraction(1n, 3n))).toEqual(fraction(1n, 2n))
  expect(multiply(fraction(1n, 2n), fraction(2n, 3n))).toEqual(fraction(1n, 3n))
  expect(divide(fraction(2n, 3n), fraction(1n, 3n))).toEqual(fraction(2n))
  expect(compare(fraction(2n, 3n), fraction(3n, 5n))).toBe(1)
  expect(equivalent(fraction(6n, 9n), fraction(2n, 3n))).toBe(true)
})
it('suma decimales y resta centavos con exactitud', () => {
  expect(add(decimal(1n, 1), decimal(2n, 1))).toEqual(decimal(3n, 1))
  expect(subtract(money(1000n), money(235n))).toEqual(decimal(765n, 2))
  expect(centsString(5n)).toBe('0.05')
  expect(centsString(-125n)).toBe('-1.25')
})
it('rechaza ceros inválidos y restringe la división euclídea a naturales', () => {
  expect(() => divide(fraction(1n), fraction(0n))).toThrow()
  expect(() => fraction(1n, 0n)).toThrow()
  expect(() => decimal(1n, 7)).toThrow()
  expect(() => divmod(-1n, 4n)).toThrow()
  expect(() => divmod(1n, 0n)).toThrow()
  expect(divmod(0n, 5n)).toEqual({ quotient: 0n, remainder: 0n })
  expect(divmod(999n, 99n)).toEqual({ quotient: 10n, remainder: 9n })
})
it('distingue entradas vacías, incompletas y formatos ambiguos', () => {
  expect(parse('  ', 'natural').kind).toBe('incomplete')
  expect(parse('0', 'natural').kind).toBe('valid')
  expect(parse('  2 /  ', 'fraction').kind).toBe('incomplete')
  expect(parse('5,', 'decimal').kind).toBe('incomplete')
  for (const invalid of [
    '1,234',
    '1.234,56',
    '1e2',
    '$2',
    '-2',
    '1+2',
    '1.2.3',
    '1 000',
    '9'.repeat(44),
  ])
    expect(parse(invalid, 'decimal').kind).toBe('invalid')
  expect(parse(' 0,30 ', 'decimal')).toMatchObject({ kind: 'valid', value: fraction(3n, 10n) })
  expect(parse(' 0.30 ', 'decimal')).toMatchObject({ kind: 'valid', value: fraction(3n, 10n) })
  expect(parse('4/0', 'fraction').kind).toBe('invalid')
  expect(parse('4/6', 'irreducible')).toMatchObject({ kind: 'valid', irreducible: false })
})
