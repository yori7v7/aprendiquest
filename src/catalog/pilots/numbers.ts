import { choice, type ActivityDefinition } from '../../domain/education/generator'
import { shuffle } from '../../domain/education/random'
import { centsString, money } from '../../domain/math/exact'

const fmt = new Intl.NumberFormat('es-MX')

export const position: ActivityDefinition = {
  id: 'valor-posicional',
  version: '1',
  title: 'Torres del valor posicional',
  objectiveId: 'digit-value',
  objective: 'Identificar cuánto vale una cifra según su posición.',
  build(context) {
    const { level, random } = context
    const exponent = random.integer(1, [1, 2, 3, 4, 4][level]!)
    const unit = 10 ** exponent,
      digit = random.integer(1, 8),
      tail = random.integer(0, unit - 1)
    const leading = exponent < 4 ? random.integer(0, 9) : 0
    const value = leading * unit * 10 + digit * unit + tail
    const answer = digit * unit
    const place = ['unidades', 'decenas', 'centenas', 'unidades de millar', 'decenas de millar'][
      exponent
    ]!
    return {
      operands: [value, exponent],
      prompt:
        'En ' +
        fmt.format(value) +
        ', ¿cuánto vale la cifra que está en el lugar de las ' +
        place +
        '?',
      hints: [
        'Cuenta las posiciones desde la derecha, empezando por las unidades.',
        'Cada vez que avanzas una posición a la izquierda, el valor se multiplica por 10.',
      ],
      solution: [
        'En el lugar de las ' + place + ' hay un ' + digit + '.',
        digit + ' × ' + fmt.format(unit) + ' = ' + fmt.format(answer) + '.',
      ],
      answerLabel: String(answer),
      response: choice(
        answer,
        [
          {
            value: digit,
            id: 'face-value',
            message: 'Tal vez elegiste la cifra sola. Su posición también cambia lo que vale.',
          },
          {
            value: answer / 10,
            id: 'one-place',
            message: 'Cuenta de nuevo las posiciones desde las unidades.',
          },
          {
            value: (digit + 1) * unit,
            id: 'wrong-digit',
            message: 'Revisa qué cifra ocupa ese lugar.',
          },
          {
            value: answer + 1,
            id: 'place-value',
            message: 'Fíjate en cuántos grupos completos representa la cifra.',
          },
        ],
        context,
      ),
    }
  },
}

export const order: ActivityDefinition = {
  id: 'ordenar',
  version: '1',
  title: 'Camino de los números',
  objectiveId: 'read-natural',
  objective: 'Ordenar números naturales de menor a mayor.',
  build({ level, random }) {
    const max = [89, 490, 990, 9980, 99980][level]!
    const min = [10, 40, 100, 1000, 10000][level]!
    const a = random.integer(min, max),
      b = a + random.integer(1, 7),
      c = b + random.integer(1, 7)
    const items = [a, b, c].map((n) => ({ id: 'n' + n, value: String(n), label: fmt.format(n) }))
    return {
      operands: [a, b, c],
      prompt: 'Ordena estos números del menor al mayor.',
      hints: [
        'Empieza por el número más pequeño.',
        'Si tienen igual número de cifras, compara desde la izquierda hasta encontrar una diferencia.',
      ],
      solution: [
        fmt.format(a) + ' es menor que ' + fmt.format(b) + '.',
        fmt.format(b) + ' es menor que ' + fmt.format(c) + '.',
      ],
      answerLabel: items.map((x) => x.label).join(' < '),
      response: { kind: 'order', items: shuffle(items, random), expected: items.map((x) => x.id) },
    }
  },
}

export const decimals: ActivityDefinition = {
  id: 'comparar-decimales',
  version: '1',
  title: 'Centésimos en el mercado',
  objectiveId: 'compare-decimal',
  objective: 'Comparar valores expresados hasta los centésimos.',
  build({ level, random }) {
    const a = random.integer(1, [19, 99, 399, 999, 2499][level]!)
    const b = a + random.integer(1, [10, 24, 49, 75, 99][level]!)
    const ascending = random.integer(0, 1) === 1
    const [left, right] = ascending ? [a, b] : [b, a]
    const A = centsString(BigInt(left)),
      B = centsString(BigInt(right))
    return {
      operands: [left, right],
      prompt: '¿Es verdadero que ' + A + ' es menor que ' + B + '?',
      hints: [
        'Primero compara los enteros que están antes del punto.',
        'Si los enteros son iguales, compara cuántos centésimos tiene cada número.',
      ],
      solution: [
        A + ' equivale a ' + left + ' centésimos y ' + B + ' a ' + right + ' centésimos.',
        left +
          ' ' +
          (ascending ? '<' : '>') +
          ' ' +
          right +
          ', así que la afirmación es ' +
          (ascending ? 'verdadera.' : 'falsa.'),
      ],
      answerLabel: ascending ? 'Verdadero' : 'Falso',
      response: { kind: 'boolean', expected: ascending },
    }
  },
}

export const change: ActivityDefinition = {
  id: 'cambio',
  version: '1',
  title: 'Cambio en pesos',
  objectiveId: 'change',
  objective: 'Calcular el cambio usando pesos y centavos.',
  build({ level, random }) {
    const cost = random.integer(101, [499, 999, 2499, 4999, 9999][level]!)
    const paid = (Math.floor(cost / 100) + random.integer(1, [2, 3, 5, 10, 15][level]!)) * 100
    const cents = paid - cost
    const amount = (n: number) => '$' + centsString(BigInt(n))
    const item = ['una libreta', 'un lápiz', 'una goma', 'una regla'][random.integer(0, 3)]!
    return {
      operands: [paid, cost],
      prompt:
        'Compras ' +
        item +
        ' que cuesta ' +
        amount(cost) +
        ' y pagas ' +
        amount(paid) +
        '. ¿Cuánto cambio recibes?',
      hints: [
        'El cambio es lo que pagaste menos lo que costó.',
        'Convierte ambos valores a centavos. Un peso tiene 100 centavos.',
      ],
      solution: [
        amount(paid) +
          ' son ' +
          paid +
          ' centavos y ' +
          amount(cost) +
          ' son ' +
          cost +
          ' centavos.',
        paid + ' − ' + cost + ' = ' + cents + ' centavos.',
        'Expresa el resultado en pesos: ' + amount(cents) + '.',
      ],
      answerLabel: amount(cents) + ' MXN',
      response: {
        kind: 'number',
        fields: [{ label: 'Cambio en pesos', format: 'decimal', expected: money(BigInt(cents)) }],
      },
      misconceptions: [
        {
          id: 'cents-for-pesos',
          values: [money(BigInt(cents) * 100n)],
          message: 'Tal vez escribiste el total de centavos. La respuesta se pide en pesos.',
        },
      ],
    }
  },
}
