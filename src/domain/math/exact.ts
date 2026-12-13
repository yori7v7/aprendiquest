export type Rational = Readonly<{ numerator: bigint; denominator: bigint }>

export function gcd(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a
  b = b < 0n ? -b : b
  while (b !== 0n) [a, b] = [b, a % b]
  return a
}

export function fraction(numerator: bigint, denominator = 1n): Rational {
  if (denominator === 0n) throw new RangeError('Denominador cero')
  const divisor = gcd(numerator, denominator) * (denominator < 0n ? -1n : 1n)
  return { numerator: numerator / divisor, denominator: denominator / divisor }
}

export function divmod(dividend: bigint, divisor: bigint) {
  if (dividend < 0n || divisor <= 0n)
    throw new RangeError('Se requiere un dividendo natural y un divisor positivo')
  return { quotient: dividend / divisor, remainder: dividend % divisor }
}

export const add = (a: Rational, b: Rational) =>
  fraction(a.numerator * b.denominator + b.numerator * a.denominator, a.denominator * b.denominator)
export const subtract = (a: Rational, b: Rational) => add(a, fraction(-b.numerator, b.denominator))
export const multiply = (a: Rational, b: Rational) =>
  fraction(a.numerator * b.numerator, a.denominator * b.denominator)
export const divide = (a: Rational, b: Rational) =>
  fraction(a.numerator * b.denominator, a.denominator * b.numerator)
export function compare(a: Rational, b: Rational): -1 | 0 | 1 {
  const delta = a.numerator * b.denominator - b.numerator * a.denominator
  return delta < 0n ? -1 : delta > 0n ? 1 : 0
}
export const equivalent = (a: Rational, b: Rational) => compare(a, b) === 0

export function decimal(coefficient: bigint, scale: number): Rational {
  if (!Number.isInteger(scale) || scale < 0 || scale > 6)
    throw new RangeError('Escala fuera de 0 a 6')
  return fraction(coefficient, 10n ** BigInt(scale))
}
export function money(centavos: bigint): Rational {
  return decimal(centavos, 2)
}
export function centsString(centavos: bigint): string {
  const digits = (centavos < 0n ? -centavos : centavos).toString().padStart(3, '0')
  return (centavos < 0n ? '-' : '') + digits.slice(0, -2) + '.' + digits.slice(-2)
}

type Parsed =
  | { kind: 'valid'; value: Rational; irreducible: boolean; written?: Rational }
  | { kind: 'incomplete' | 'invalid' }
export type NumberFormat = 'natural' | 'decimal' | 'fraction' | 'irreducible'

export function parse(raw: unknown, format: NumberFormat): Parsed {
  if (typeof raw !== 'string' || raw.length > 40) return { kind: 'invalid' }
  const text = raw.trim()
  if (text === '') return { kind: 'incomplete' }
  if (format === 'natural') {
    return /^\d{1,12}$/.test(text)
      ? { kind: 'valid', value: fraction(BigInt(text)), irreducible: true }
      : { kind: 'invalid' }
  }
  if (format === 'decimal') {
    if (/^\d{1,12}[.,]$/.test(text)) return { kind: 'incomplete' }
    const match = /^(\d{1,12})(?:[.,](\d{1,2}))?$/.exec(text)
    if (!match?.[1]) return { kind: 'invalid' }
    const tail = match[2] ?? ''
    return {
      kind: 'valid',
      value: decimal(BigInt(match[1] + tail), tail.length),
      irreducible: true,
    }
  }
  if (/^\d{1,12}\s*\/$/.test(text)) return { kind: 'incomplete' }
  const match = /^(\d{1,12})\s*\/\s*(\d{1,12})$/.exec(text)
  if (!match?.[1] || !match[2]) return { kind: 'invalid' }
  const n = BigInt(match[1]),
    d = BigInt(match[2])
  if (d === 0n) return { kind: 'invalid' }
  return {
    kind: 'valid',
    value: fraction(n, d),
    irreducible: gcd(n, d) === 1n,
    written: { numerator: n, denominator: d },
  }
}
