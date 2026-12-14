import { compare, decimal, centsString, money } from '../../domain/math/exact'
import type { GenerationContext } from '../../domain/education/generator'
import { shuffle } from '../../domain/education/random'
import { chooseLabel, exactField, family, option, signed } from './format'
import { field, numeric, task, words } from './shared'

type Skill =
  | 'tenths'
  | 'hundred'
  | 'place'
  | 'words'
  | 'fraction'
  | 'zeros'
  | 'line'
  | 'order'
  | 'add'
  | 'subtract'
  | 'vertical'
  | 'estimate'
  | 'market'
const amount = (n: number) => centsString(BigInt(n))
const mxn = (n: number) => '$' + amount(n) + ' MXN'
const asDecimal = (n: number, label = 'Número decimal') => ({
  kind: 'number' as const,
  fields: [exactField(label, decimal(BigInt(n), 2), 'decimal')],
})
const baseHint = [
  'Cada unidad contiene cien centésimos.',
  'Escribe dos lugares después del punto para ver las décimas y las centésimas.',
]

export function decimalTask(skill: Skill, ctx: GenerationContext) {
  const { random: r, level } = ctx
  const a = r.integer(1, level < 2 ? 99 : 4999)
  const p = r.integer(0, 99)
  const n = level < 2 ? a : p
  const b = r.integer(1, a)
  const graphic = (cents: number) => ({
    kind: 'hundred' as const,
    cents,
    label: 'Cada cuadrito mide un centésimo',
  })
  if (skill === 'tenths' || skill === 'hundred') {
    const tenths = skill === 'tenths'
    const count = tenths ? r.integer(1, 10) : n
    const expected = count * (tenths ? 10 : 1)
    const filled = tenths ? expected : level < 2 ? 0 : expected
    return task(
      [expected],
      tenths
        ? 'Cada columna completa representa un décimo. Escribe el decimal que corresponde a las columnas resaltadas.'
        : level < 2
          ? 'Selecciona ' + n + ' partes de una cuadrícula dividida en cien partes iguales.'
          : 'Escribe el decimal que representa la cuadrícula.',
      amount(expected),
      baseHint,
      [expected + ' de las cien partes representan ' + amount(expected) + '.'],
      !tenths && level < 2 ? { kind: 'visual', parts: 100, target: expected } : asDecimal(expected),
      graphic(filled),
    )
  }
  if (skill === 'place') {
    const tens = r.integer(0, 1) === 0
    const digit = tens ? Math.floor(a / 10) % 10 : a % 10
    return task(
      [a, Number(tens)],
      '¿Qué cifra ocupa las ' + (tens ? 'décimas' : 'centésimas') + ' en ' + amount(a) + '?',
      String(digit),
      baseHint,
      [
        'La primera cifra después del punto marca las décimas y la segunda, las centésimas.',
        'La cifra pedida es ' + digit + '.',
      ],
      numeric(digit, 'Cifra'),
      graphic(a % 100),
    )
  }
  if (skill === 'words' || skill === 'fraction') {
    const units = Math.floor(a / 100),
      rest = a % 100
    const label =
      skill === 'fraction'
        ? a + '/100'
        : words(units) +
          (units === 1 ? ' unidad' : ' unidades') +
          ' y ' +
          words(rest) +
          (rest === 1 ? ' centésimo' : ' centésimos')
    return task(
      [a],
      'Escribe con punto decimal ' + label + '.',
      amount(a),
      baseHint,
      [
        a + ' centésimos se escriben ' + amount(a) + '.',
        units + ' unidades y ' + rest + ' centésimos forman el número.',
      ],
      asDecimal(a),
      graphic(rest),
    )
  }
  if (skill === 'zeros') {
    const value = r.integer(1, level < 2 ? 29 : 499) * 10
    const equal = r.integer(0, 1) === 1
    const other = equal ? value : value + 1
    return task(
      [value, other],
      'Compara ' + amount(value).slice(0, -1) + ' __ ' + amount(other) + '.',
      signed(compare(money(BigInt(value)), money(BigInt(other)))),
      [
        'Agrega un cero al final si falta la cifra de centésimas.',
        'Compara las cifras de izquierda a derecha.',
      ],
      [
        amount(value).slice(0, -1) + ' = ' + amount(value) + '.',
        amount(value) + (equal ? ' = ' : ' < ') + amount(other) + '.',
      ],
      chooseLabel(equal ? '=' : '<', ['<', '=', '>'], ctx),
      graphic(value % 100),
    )
  }
  if (skill === 'line') {
    const step = level < 2 ? 10 : 1
    const base = r.integer(0, level < 2 ? 18 : 80) * 5 * step
    const target = r.integer(1, 4)
    const labels = Array.from({ length: 6 }, (_, i) =>
      i === 0 || i === 5 ? amount(base + i * step) : String(i),
    )
    return task(
      [base, step, target],
      'Ubica ' +
        amount(base + target * step) +
        ' en la recta. Cada salto vale ' +
        amount(step) +
        '.',
      amount(base + target * step),
      ['Ubica el extremo izquierdo.', 'Agrega el mismo salto hasta alcanzar el número.'],
      ['Desde ' + amount(base) + ' da ' + target + ' saltos de ' + amount(step) + '.'],
      { kind: 'scaled-line', labels, expected: target, caption: 'Recta de decimales' },
    )
  }
  if (skill === 'order') {
    const step = level < 2 ? 10 : 1
    const values = Array.from({ length: 4 }, (_, i) => a + i * step)
    return task(
      [a, step],
      'Ordena los decimales del menor al mayor.',
      values.map(amount).join(' → '),
      ['Compara primero las unidades.', 'Si coinciden, compara décimas y después centésimas.'],
      [
        'Al escribir todas las cantidades con dos cifras decimales queda ' +
          values.map(amount).join(' < ') +
          '.',
      ],
      {
        kind: 'order',
        items: shuffle(
          values.map((x) => option(amount(x))),
          r,
        ),
        expected: values.map(amount),
      },
      graphic(a % 100),
    )
  }
  if (skill === 'market') {
    const prices = [
      { id: 'lapiz', label: 'Lápiz', cents: r.integer(630, level < 2 ? 990 : 1290) },
      { id: 'goma', label: 'Goma', cents: r.integer(340, 780) },
      { id: 'libreta', label: 'Libreta', cents: r.integer(1990, 3590) },
      { id: 'regla', label: 'Regla', cents: r.integer(850, 1590) },
    ]
    const indexes = shuffle([0, 1, 2, 3], r)
      .slice(0, level < 2 ? 2 : 3)
      .sort((x, y) => x - y)
    const wanted = indexes.map((i) => prices[i]!)
    const total = wanted.reduce((sum, item) => sum + item.cents, 0)
    const bill = total <= 5000 ? 5000 : 10000
    const change = bill - total
    return task(
      [...prices.map((item) => item.cents), ...indexes],
      'Compra ' +
        wanted.map((item) => item.label.toLowerCase()).join(', ') +
        '. Paga con ' +
        mxn(bill) +
        ' y calcula el total y el cambio.',
      mxn(total) + ' de total y ' + mxn(change) + ' de cambio',
      [
        'Selecciona únicamente los productos de la lista.',
        'Suma los precios en centavos; después resta el total al pago.',
      ],
      [
        wanted.map((item) => mxn(item.cents)).join(' + ') + ' = ' + mxn(total) + '.',
        mxn(bill) + ' − ' + mxn(total) + ' = ' + mxn(change) + '.',
      ],
      {
        kind: 'basket',
        items: prices.map((item) => item.id),
        wanted: wanted.map((item) => item.id),
        total: money(BigInt(total)),
        change: money(BigInt(change)),
      },
      { kind: 'shopping', products: prices, bill, wanted: wanted.map((item) => item.id) },
    )
  }
  const minus =
    skill === 'subtract' ||
    ((skill === 'estimate' || skill === 'vertical') && r.integer(0, 1) === 0)
  const sign = minus ? '−' : '+'
  const result = minus ? a - b : a + b
  const exact = amount(a) + ' ' + sign + ' ' + amount(b) + ' = ' + amount(result) + '.'
  if (skill === 'estimate') {
    const round = (n: number) => Math.floor((n + 50) / 100) * 100
    const guess = minus ? round(a) - round(b) : round(a) + round(b)
    return task(
      [a, b, Number(minus)],
      'Estima ' +
        amount(a) +
        ' ' +
        sign +
        ' ' +
        amount(b) +
        ' redondeando cada número al entero más cercano. Si está justo a la mitad, sube.',
      amount(guess),
      [
        'En centésimos, 50 o más hacen subir a la unidad siguiente.',
        'Opera con las dos cantidades redondeadas.',
      ],
      [
        amount(round(a)) + ' ' + sign + ' ' + amount(round(b)) + ' = ' + amount(guess) + '.',
        'Comprueba la magnitud con el cálculo exacto: ' + exact,
      ],
      asDecimal(guess, 'Estimación'),
    )
  }
  if (skill === 'vertical') {
    const x = a % 100,
      y = b % 100
    const carry = Number(minus ? x < y : x + y >= 100)
    return task(
      [a, b, Number(minus)],
      'Alinea los puntos decimales para resolver ' +
        amount(a) +
        ' ' +
        sign +
        ' ' +
        amount(b) +
        '. Indica si hay intercambio de una unidad.',
      amount(result),
      ['Escribe los centésimos debajo de centésimos.', 'Cien centésimos representan una unidad.'],
      [
        'Al operar ' +
          x +
          ' con ' +
          y +
          ' centésimos, ' +
          (carry ? 'sí hay ' : 'no hay ') +
          'intercambio de unidad.',
        exact,
      ],
      {
        kind: 'procedure',
        fields: [
          field(
            'Intercambio de unidad (1 sí, 0 no)',
            carry,
            'Revisa si los centésimos necesitan un intercambio.',
          ),
          exactField('Resultado', money(BigInt(result)), 'decimal'),
        ],
      },
      { kind: 'decimal-columns', top: amount(a), bottom: amount(b), sign },
    )
  }
  const scene = minus
    ? 'Una botella tiene ' +
      amount(a) +
      ' L de agua. Se usan ' +
      amount(b) +
      ' L para regar. ¿Cuántos litros quedan?'
    : 'Se juntan ' +
      amount(a) +
      ' L de agua con ' +
      amount(b) +
      ' L en un depósito. ¿Cuántos litros hay en total?'
  return task(
    [a, b, Number(minus)],
    scene,
    amount(result) + ' L',
    baseHint,
    [a + ' ' + sign + ' ' + b + ' = ' + result + ' centésimos de litro.', exact],
    asDecimal(result, 'Litros'),
    { kind: 'decimal-columns', top: amount(a), bottom: amount(b), sign },
  )
}
export const decimalLessons = family<Skill>(
  'decimales',
  'dec',
  'frac-meaning',
  [
    [
      'Unidad, décimos y centésimos',
      [
        [
          'tenths',
          'Diez columnas iguales',
          'Representar décimos como columnas de una unidad.',
          'Una columna de diez cuadritos equivale a un décimo de la cuadrícula.',
          'N3',
        ],
        [
          'hundred',
          'Cien cuadritos',
          'Representar centésimos en una unidad.',
          'Cada cuadrito pequeño es un centésimo de la unidad completa.',
          'N3',
        ],
        [
          'place',
          'Cada cifra en su lugar',
          'Identificar décimas y centésimas.',
          'Después del punto, la primera posición es de décimas y la segunda de centésimas.',
          'N3',
        ],
        [
          'words',
          'Del nombre al decimal',
          'Escribir cantidades expresadas en unidades y centésimos.',
          'Tres unidades y siete centésimos se escriben 3.07; el cero indica que no hay décimas.',
          'N3',
        ],
        [
          'fraction',
          'Fracción decimal',
          'Cambiar una fracción de denominador cien a notación decimal.',
          '17/100 y 0.17 representan la misma parte de la unidad.',
          'N3',
        ],
        [
          'zeros',
          'Un cero que conserva el valor',
          'Relacionar décimos con centésimos al comparar.',
          '0.4 y 0.40 representan cuatro décimos o cuarenta centésimos.',
          'N3',
        ],
        [
          'line',
          'Ubica los decimales',
          'Ubicar décimas y centésimas en una recta.',
          'Los saltos entre marcas representan cantidades iguales.',
          'N3',
          'reinforcement',
        ],
        [
          'order',
          'De menor a mayor',
          'Ordenar números con centésimos.',
          'Compara unidades, luego décimas y después centésimas.',
          'N3',
        ],
      ],
    ],
    [
      'Operaciones y compras',
      [
        [
          'add',
          'Suma litros',
          'Sumar hasta centésimos en un problema de capacidad.',
          'Junta primero las partes pequeñas y cambia cada cien centésimos por una unidad.',
          'S2',
        ],
        [
          'subtract',
          'Lo que queda en la botella',
          'Restar cantidades de hasta centésimos.',
          'Si los centésimos no alcanzan, cambia una unidad por cien centésimos.',
          'S2',
        ],
        [
          'vertical',
          'Puntos en la misma columna',
          'Alinear decimales y comprobar el intercambio.',
          'Alinea los puntos y completa con ceros antes de sumar o restar por posición.',
          'S2',
          'reinforcement',
        ],
        [
          'estimate',
          'Una cuenta aproximada',
          'Redondear hasta la unidad y revisar un cálculo.',
          'Una estimación sirve para revisar si el resultado exacto tiene un tamaño razonable.',
          'S2',
          'reinforcement',
        ],
        [
          'market',
          'Compra útiles con un presupuesto',
          'Seleccionar productos, sumar precios y calcular el cambio en pesos mexicanos.',
          'Suma lo que cuesta la lista. Resta el gasto del pago. El saldo está en pesos mexicanos de práctica.',
          'S2',
        ],
      ],
    ],
  ],
  decimalTask,
)
