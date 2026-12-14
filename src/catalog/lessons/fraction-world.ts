import { add, compare, fraction, subtract } from '../../domain/math/exact'
import type { GenerationContext } from '../../domain/education/generator'
import type { FractionPicture } from '../../domain/education/complement-models'
import { family, chooseLabel, exactField, fracText, ratio, signed } from './format'
import { numeric, task } from './shared'

type Skill =
  | 'meaning'
  | 'parts'
  | 'equal'
  | 'old'
  | 'circle'
  | 'line'
  | 'set'
  | 'whole'
  | 'equiv'
  | 'split'
  | 'same-top'
  | 'same-bottom'
  | 'general'
  | 'like'
  | 'unlike'
  | 'context'
const fourth = [3, 5, 6, 9, 10] as const
export function fractionTask(skill: Skill, ctx: GenerationContext) {
  const { random: r, level } = ctx
  const denominators = skill === 'old' ? [2, 4, 8, 16] : fourth
  const d = denominators[r.integer(0, denominators.length - 1)]!
  const n = r.integer(1, d - 1)
  const notation = n + '/' + d
  const base = [n, d]
  const rational = ratio(n, d)
  const display = (
    form: FractionPicture['form'],
    numerator = n,
    others: FractionPicture['portions'] = [],
  ) =>
    ({
      kind: 'portions',
      form,
      label: 'Partes de una misma unidad',
      portions: [{ numerator, denominator: d }, ...others],
    }) as const
  const understand = [
    'Localiza el entero y cuenta sus partes iguales.',
    'El denominador cuenta todas las partes y el numerador, las que se toman.',
  ]
  const parts = [
    'La unidad quedó dividida en ' + d + ' partes iguales.',
    'Al tomar ' + n + ' de ellas se obtiene ' + notation + '.',
  ]
  const fracAnswer = (expected = rational, label = 'Fracción', irreducible = false) => ({
    kind: 'fraction' as const,
    fields: [exactField(label, expected, irreducible ? 'irreducible' : 'fraction')],
  })
  if (skill === 'meaning' || skill === 'old' || skill === 'circle') {
    const form = skill === 'circle' ? 'círculo' : skill === 'old' && level >= 2 ? 'recta' : 'barra'
    return task(
      base,
      'Colorea ' + notation + ' de la unidad.',
      notation,
      understand,
      parts,
      { kind: 'visual', parts: d, target: n },
      display(form, 0),
    )
  }
  if (skill === 'parts')
    return task(
      base,
      '¿Qué fracción representa la parte marcada? Escribe numerador y denominador.',
      notation,
      understand,
      parts,
      fracAnswer(),
      display(level >= 2 ? 'círculo' : 'barra'),
    )
  if (skill === 'equal') {
    const even = r.integer(0, 1) === 0
    const sizes = Array<number>(d).fill(n + 1)
    if (!even) {
      sizes[0]! += 1
      sizes[1]! -= 1
    }
    return task(
      [...base, Number(even)],
      'Una tira se corta en tramos de ' +
        sizes.join(', ') +
        ' cm. ¿Se puede describir cada tramo como 1/' +
        d +
        ' de la tira?',
      even ? 'Sí' : 'No',
      [
        'Las fracciones nombran partes del mismo tamaño de una unidad.',
        'Compara la longitud de los tramos.',
      ],
      [
        even ? 'Todos los tramos tienen la misma longitud.' : 'Hay tramos de longitud distinta.',
        'Solo se puede decir 1/' + d + ' de la tira para cada tramo si todos son iguales.',
      ],
      { kind: 'boolean', expected: even },
    )
  }
  if (skill === 'line') {
    const marks = Array.from({ length: d + 1 }, (_, i) =>
      i === 0 ? '0' : i === d ? '1 entero' : i + '/' + d,
    )
    const labels = marks.map((mark, i) => (i === 0 || i === d ? mark : String(i)))
    return task(
      base,
      'Ubica ' + notation + ' entre 0 y 1. Las marcas interiores se numeran desde 1.',
      notation,
      understand,
      [
        'La distancia de 0 a 1 tiene ' + d + ' saltos iguales.',
        'Desde 0 da ' + n + ' saltos hasta la marca ' + n + '.',
      ],
      { kind: 'scaled-line', labels, expected: n, caption: 'Recta de 0 a 1' },
      display('recta'),
    )
  }
  if (skill === 'set' || skill === 'whole') {
    const size = r.integer(level < 2 ? 2 : 3, level < 2 ? 6 : 15)
    const whole = d * size,
      part = n * size
    return task(
      [...base, size],
      skill === 'set'
        ? 'De ' + whole + ' semillas, siembras ' + notation + '. ¿Cuántas siembras?'
        : part +
            ' semillas equivalen a ' +
            notation +
            ' de la bolsa. ¿Cuántas había en la bolsa completa?',
      String(skill === 'set' ? part : whole),
      skill === 'set'
        ? [
            'Divide el total en grupos iguales.',
            'Multiplica el tamaño de un grupo por los grupos que necesitas.',
          ]
        : [
            'Divide lo que conoces entre el numerador para obtener una parte.',
            'Repite esa parte tantas veces como indica el denominador.',
          ],
      skill === 'set'
        ? [
            whole + ' ÷ ' + d + ' = ' + size + ' semillas por parte.',
            size + ' × ' + n + ' = ' + part + ' semillas.',
          ]
        : [
            part + ' ÷ ' + n + ' = ' + size + ' semillas por parte.',
            size + ' × ' + d + ' = ' + whole + ' semillas en la unidad.',
          ],
      numeric(skill === 'set' ? part : whole, 'Semillas'),
      display('colección'),
    )
  }
  if (skill === 'equiv') {
    const factor = r.integer(2, level < 2 ? 4 : 7)
    const written = n * factor + '/' + d * factor
    const strict = level >= 3
    const question = task(
      [...base, factor],
      'Escribe una fracción equivalente a ' +
        written +
        (strict ? ' en su forma irreducible.' : '.'),
      fracText(rational),
      [
        'Divide numerador y denominador por un mismo factor.',
        'Cambiar juntos ambos números conserva el tamaño de la porción.',
      ],
      [written + ' = ' + notation + '.', 'La fracción irreducible es ' + fracText(rational) + '.'],
      fracAnswer(rational, 'Fracción equivalente', strict),
      display('barra', n, [{ numerator: n * factor, denominator: d * factor }]),
    )
    return {
      ...question,
      fingerprintOperands: [Number(rational.numerator), Number(rational.denominator)],
    }
  }
  if (skill === 'split') {
    const a = r.integer(1, d - 1)
    const b = r.integer(1, d - a)
    const total = a + b
    return task(
      [a, b, d],
      'Completa ' +
        a +
        '/' +
        d +
        ' + ___ = ' +
        total +
        '/' +
        d +
        '. Escribe la fracción que falta.',
      b + '/' + d,
      [
        'Todas las piezas tienen el mismo tamaño.',
        'Resta ' + a + ' al número de piezas del total.',
      ],
      [
        'Buscamos ' + total + ' − ' + a + ' = ' + b + ' partes.',
        'La parte faltante es ' + b + '/' + d + '.',
      ],
      fracAnswer(ratio(b, d)),
      display('barra', a, [{ numerator: total, denominator: d }]),
    )
  }
  const alternatives = fourth.filter((i) => i !== d)
  const e =
    skill === 'same-bottom' || skill === 'like'
      ? d
      : alternatives[r.integer(0, alternatives.length - 1)]!
  const m = skill === 'same-top' ? Math.min(n, e - 1) : r.integer(1, e - 1)
  const left = skill === 'same-top' ? m : n
  const first = ratio(left, d),
    second = ratio(m, e)
  const l = left + '/' + d,
    right = m + '/' + e
  if (skill === 'same-top' || skill === 'same-bottom' || skill === 'general') {
    const answer = signed(compare(first, second))
    const common = d * e
    return task(
      [left, d, m, e],
      'Compara ' + l + ' __ ' + right + '. Las unidades son del mismo tamaño.',
      answer,
      [
        skill === 'same-top'
          ? 'Con el mismo numerador, compara el tamaño de cada parte.'
          : 'Busca una forma de comparar partes del mismo tamaño.',
        'Puedes revisar cuánto ocupa cada porción del mismo entero.',
      ],
      [
        skill === 'same-top'
          ? 'Se toman ' +
            left +
            ' partes de cada unidad; las partes son mayores cuando se divide en menos trozos.'
          : skill === 'same-bottom'
            ? 'Todas las partes tienen el mismo tamaño, así que comparamos cuántas se toman.'
            : 'Con el mismo denominador quedan ' +
              left * e +
              '/' +
              common +
              ' y ' +
              m * d +
              '/' +
              common +
              '.',
        l + ' ' + answer + ' ' + right + '.',
      ],
      chooseLabel(answer, ['<', '=', '>'], ctx),
      {
        kind: 'portions',
        label: 'Compara dos unidades iguales',
        form: level < 2 ? 'barra' : 'recta',
        portions: [
          { numerator: left, denominator: d },
          { numerator: m, denominator: e },
        ],
      },
    )
  }
  const minus = r.integer(0, 1) === 0
  const swap = minus && compare(first, second) < 0
  const a = swap ? second : first,
    b = swap ? first : second
  const ad = swap ? e : d,
    bd = swap ? d : e,
    an = swap ? m : left,
    bn = swap ? left : m
  const labelA = an + '/' + ad,
    labelB = bn + '/' + bd
  const answer = minus ? subtract(a, b) : add(a, b)
  const common = ad === bd ? ad : ad * bd
  const x = an * (common / ad),
    y = bn * (common / bd)
  const sign = minus ? '−' : '+'
  const story = minus
    ? 'Había ' +
      labelA +
      ' de litro de agua. Se usaron ' +
      labelB +
      ' de litro para regar. ¿Qué fracción de litro quedó?'
    : 'Una jardinera usa ' +
      labelA +
      ' de litro de agua y otra, ' +
      labelB +
      ' de litro. ¿Qué fracción de litro se usa en total?'
  return task(
    [an, ad, bn, bd, Number(minus)],
    skill === 'context' ? story : 'Calcula ' + labelA + ' ' + sign + ' ' + labelB + '.',
    fracText(answer),
    [
      'Representa las fracciones con piezas del mismo tamaño.',
      'Opera los numeradores y conserva el denominador común.',
    ],
    [
      labelA + ' = ' + x + '/' + common + ' y ' + labelB + ' = ' + y + '/' + common + '.',
      x +
        '/' +
        common +
        ' ' +
        sign +
        ' ' +
        y +
        '/' +
        common +
        ' = ' +
        (minus ? x - y : x + y) +
        '/' +
        common +
        ' = ' +
        fracText(answer) +
        '.',
    ],
    fracAnswer(fraction(answer.numerator, answer.denominator)),
    {
      kind: 'portions',
      form: 'barra',
      label: 'Las cantidades que vas a combinar',
      portions: [
        { numerator: an, denominator: ad },
        { numerator: bn, denominator: bd },
      ],
    },
  )
}

export const fractionLessons = family<Skill>(
  'fracciones',
  'frac',
  'num-groups',
  [
    [
      'Partes de una unidad',
      [
        [
          'meaning',
          'Colorea una fracción',
          'Reconocer cuántas partes se toman de una unidad.',
          'Divide un entero en partes iguales. Una fracción indica cuántas de esas partes estás usando.',
          'F1',
        ],
        [
          'parts',
          'Numerador y denominador',
          'Escribir la fracción que representa una porción.',
          'En 2/5, el 5 cuenta cinco partes iguales y el 2 cuenta las dos partes señaladas.',
          'F1',
        ],
        [
          'equal',
          '¿Son partes iguales?',
          'Distinguir particiones que producen partes del mismo tamaño.',
          'Un pedazo recibe un nombre como tercio solo si el entero se divide en tres partes con la misma medida.',
          'F1',
        ],
        [
          'old',
          'Mitades de mitades',
          'Retomar medios, cuartos, octavos y dieciseisavos.',
          'Cada vez que partes por la mitad, duplicas el número de partes iguales del entero.',
          'F1',
          'prerequisite',
        ],
        [
          'circle',
          'Gira el planeta',
          'Representar fracciones con sectores de igual área.',
          'En un círculo, traza sectores con la misma abertura desde el centro. Cada sector representa la misma parte.',
          'F1',
        ],
        [
          'line',
          'Saltos fraccionarios',
          'Ubicar una fracción entre cero y uno.',
          'Divide el recorrido de 0 a 1 en saltos iguales. El numerador indica cuántos saltos avanzas.',
          'F1',
          'reinforcement',
        ],
        [
          'set',
          'Fracciones de una colección',
          'Calcular una fracción de una cantidad de objetos.',
          'Reparte la colección en el número de grupos que indica el denominador. Cuenta los objetos de los grupos indicados por el numerador.',
          'F1',
        ],
        [
          'whole',
          'Reconstruye la unidad',
          'Recuperar el entero desde una parte conocida.',
          'Si 2/5 de una bolsa contienen 8 semillas, un quinto contiene 4 y la bolsa completa contiene 20.',
          'F1',
        ],
      ],
    ],
    [
      'Equivalencias y orden',
      [
        [
          'equiv',
          'El mismo tamaño',
          'Encontrar una fracción equivalente y simplificar cuando se solicita.',
          'Dividir ambas cantidades por el mismo número conserva el tamaño. Simplificar hasta la mínima expresión es una técnica de refuerzo.',
          'F2',
          'reinforcement',
        ],
        [
          'split',
          'De dos partes a una',
          'Construir expresiones aditivas equivalentes.',
          'Si las piezas tienen el mismo tamaño, puedes dividir la cantidad total de piezas en dos grupos.',
          'F2',
        ],
        [
          'same-top',
          'Igual numerador',
          'Comparar fracciones con el mismo numerador.',
          'Al dividir la misma unidad en más partes, cada una es menor.',
          'F2',
        ],
        [
          'same-bottom',
          'Igual denominador',
          'Comparar fracciones formadas con piezas del mismo tamaño.',
          'Si las piezas tienen igual tamaño, es mayor la fracción que toma más piezas.',
          'F2',
        ],
        [
          'general',
          'Compara con equivalencias',
          'Comparar fracciones con ambos términos diferentes.',
          'Reescribe ambas fracciones con piezas del mismo tamaño antes de decidir cuál es mayor.',
          'F2',
          'extension',
        ],
      ],
    ],
    [
      'Fracciones en acción',
      [
        [
          'like',
          'Junta o quita piezas iguales',
          'Operar con un denominador compartido.',
          'Suma o resta la cantidad de piezas. El tamaño de cada pieza sigue siendo el mismo.',
          'S3',
          'reinforcement',
        ],
        [
          'unlike',
          'Cambia el tamaño de las piezas',
          'Sumar y restar fracciones de distinto denominador mediante equivalencias.',
          'Cambia ambas fracciones a un denominador común y opera con partes iguales.',
          'S3',
        ],
        [
          'context',
          'Agua para el huerto',
          'Resolver problemas de medición con fracciones.',
          'Identifica si se juntan o se usan porciones. Conserva el litro como unidad de referencia.',
          'S3',
        ],
      ],
    ],
  ],
  fractionTask,
)
