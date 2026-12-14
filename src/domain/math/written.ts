export type Column = {
  place: number
  top: number
  bottom: number
  incoming: number
  outgoing: number
  digit: number
}

export function columns(top: number, bottom: number, operation: 'add' | 'subtract'): Column[] {
  if (
    ![top, bottom].every((n) => Number.isInteger(n) && n >= 0 && n <= 9999) ||
    (operation === 'subtract' && bottom > top)
  )
    throw new RangeError('Operandos fuera de las columnas')
  let incoming = 0
  return Array.from({ length: String(Math.max(top, bottom)).length }, (_, place) => {
    const tens = 10 ** place
    const a = Math.floor(top / tens) % 10
    const b = Math.floor(bottom / tens) % 10
    const total = operation === 'add' ? a + b + incoming : a - b - incoming
    const outgoing = Number(total >= 10 || total < 0)
    const digit = (total + 10) % 10
    const result = { place, top: a, bottom: b, incoming, outgoing, digit }
    incoming = outgoing
    return result
  })
}

export type ProductRow = {
  factor: number
  place: number
  columns: readonly { incoming: number; outgoing: number; digit: number; source: number }[]
  product: number
}

export function products(top: number, bottom: number): ProductRow[] {
  if (
    !Number.isInteger(top) ||
    top < 0 ||
    top > 999 ||
    !Number.isInteger(bottom) ||
    bottom < 0 ||
    bottom > 99
  )
    throw new RangeError('Factores fuera de las columnas')
  return [...String(bottom)].reverse().map((symbol, place) => {
    const factor = Number(symbol)
    let carry = 0
    const steps = [...String(top)].reverse().map((n) => {
      const source = Number(n)
      const incoming = carry
      const raw = source * factor + incoming
      carry = Math.floor(raw / 10)
      return { source, incoming, outgoing: carry, digit: raw % 10 }
    })
    return { factor, place, columns: steps, product: top * factor * 10 ** place }
  })
}

export type DivisionStep = {
  place: number
  digit: number
  partial: number
  times: number
  product: number
  remainder: number
}

export function divisionSteps(dividend: number, divisor: number): DivisionStep[] {
  if (
    !Number.isInteger(dividend) ||
    dividend < 0 ||
    dividend > 999 ||
    !Number.isInteger(divisor) ||
    divisor < 1 ||
    divisor > 99
  )
    throw new RangeError('División fuera del rango')
  let remainder = 0
  return [...String(dividend)].map((symbol, index, digits) => {
    const digit = Number(symbol)
    const partial = remainder * 10 + digit
    const times = Math.floor(partial / divisor)
    const product = times * divisor
    remainder = partial - product
    return { place: digits.length - 1 - index, digit, partial, times, product, remainder }
  })
}
