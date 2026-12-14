import type { DraftQuestion, GenerationContext } from '../../domain/education/generator'
import { products } from '../../domain/math/written'
import { display as d, field, lesson, numeric, options, places, task, type Role } from './shared'

type Kind =
  | 'groups'
  | 'array'
  | 'table'
  | 'missing'
  | 'identity'
  | 'commute'
  | 'distribute'
  | 'double'
  | 'triple'
  | 'mental'
  | 'tens'
  | 'digit'
  | 'vertical'
  | 'context'
  | 'integrated'
type Entry = [Kind, string, string, string, Role?]
const contexts = [
  ['bolsas', 'semillas'],
  ['cajas', 'lápices'],
  ['paquetes', 'tarjetas'],
  ['bandejas', 'vasos'],
] as const

function build(kind: Kind, context: GenerationContext, table?: number): DraftQuestion {
  const { random, level } = context
  let a = random.integer([12, 24, 40, 100, 240][level]!, [79, 99, 299, 799, 999][level]!)
  let b = random.integer(2, [5, 9, 24, 49, 99][level]!)
  if (kind === 'groups' || kind === 'array') {
    a = random.integer(2, level < 2 ? 5 : 10)
    b = random.integer(2, level < 2 ? 6 : 10)
  }
  if (kind === 'table' || kind === 'missing' || kind === 'commute') {
    a = table ?? random.integer(1, level === 0 ? 5 : 10)
    b = random.integer(1, 10)
  }
  if (kind === 'identity') b = random.integer(0, 1)
  if (kind === 'double' || kind === 'triple') {
    a = random.integer(level < 2 ? 10 : 40, level < 2 ? 49 : 99)
    b = kind === 'double' ? 2 : 3
  }
  if (kind === 'tens') b = random.integer(1, 9) * 10
  if (kind === 'digit') b = random.integer(2, 9)
  if (kind === 'vertical') b = random.integer(10, [29, 39, 59, 79, 99][level]!)
  if (kind === 'mental') {
    const round = level < 2 ? 10 : 100
    a = round * random.integer(1, level < 2 ? 8 : 9) - 1
    b = random.integer(2, 9)
  }
  if (kind === 'distribute') b = 10 * random.integer(1, level < 2 ? 3 : 9) + random.integer(1, 9)
  // Limita las cantidades de un empaque en problemas cotidianos.
  if (kind === 'context' || kind === 'integrated')
    b = random.integer(
      6,
      level < 2 ? 12 : kind === 'integrated' ? Math.min(48, Math.floor(9999 / a)) : 48,
    )
  const answer = a * b
  const work = d(a) + ' × ' + d(b)
  const fact = work + ' = ' + d(answer) + '.'
  const round = a + 1
  const [container, object] = contexts[random.integer(0, contexts.length - 1)]!
  const cue =
    'Cada grupo tiene la misma cantidad. Multiplica el tamaño del grupo por el número de grupos.'
  const model =
    kind === 'array'
      ? { kind: 'array' as const, rows: a, columns: b }
      : kind === 'groups'
        ? { kind: 'groups' as const, groups: Array.from({ length: a }, () => b), label: object }
        : undefined
  if (kind === 'vertical') {
    const rows = products(a, b)
    const fields = rows.flatMap((row, i) => {
      const rowName = i === 0 ? 'unidades' : 'decenas'
      const carryFields = (level < 2 ? row.columns.slice(0, 1) : row.columns.slice(0, -1)).flatMap(
        (column, place) => [
          field(
            'Llevada de ' + places[place] + ' en la fila de ' + rowName,
            column.outgoing,
            'Multiplica la cifra y suma la llevada anterior. Lo que quede por encima de nueve pasa a la izquierda en grupos de diez.',
          ),
        ],
      )
      return [
        ...carryFields,
        field(
          'Producto parcial de ' + rowName,
          row.product,
          i === 0
            ? 'Multiplica por la cifra de unidades.'
            : 'Multiplica por las decenas completas, incluido el cero de posición.',
        ),
      ]
    })
    const steps = rows.flatMap((row, i) => [
      ...row.columns.map(
        (c, j) =>
          'Fila de ' +
          (i === 0 ? 'unidades' : 'decenas') +
          ', ' +
          places[j] +
          ': ' +
          c.source +
          ' × ' +
          row.factor +
          ' + ' +
          c.incoming +
          ' = ' +
          (c.source * row.factor + c.incoming) +
          '. Escribe ' +
          c.digit +
          ' y lleva ' +
          c.outgoing +
          '.',
      ),
      d(a) + ' × ' + d(row.factor * 10 ** row.place) + ' = ' + d(row.product) + '.',
    ])
    return task(
      [a, b],
      'Resuelve ' + work + ' en columnas. Si no hay llevada en un paso marcado, escribe 0.',
      d(answer),
      [
        'Multiplica primero por las unidades. Después trabaja la fila de las decenas.',
        'La segunda fila representa decenas completas. Suma los dos productos parciales.',
      ],
      [...steps, d(rows[0]!.product) + ' + ' + d(rows[1]!.product) + ' = ' + d(answer) + '.'],
      {
        kind: 'procedure',
        fields: [
          ...fields,
          field('Resultado final', answer, 'Suma las dos filas una vez alineadas.'),
        ],
      },
      { kind: 'columns', top: a, bottom: b, sign: '×' },
    )
  }
  if (kind === 'missing') {
    return task(
      [a, b],
      'Encuentra el factor que falta: ' + a + ' × ___ = ' + answer + '.',
      String(b),
      [
        'Busca en qué grupo de la tabla aparece el producto.',
        'También puedes dividir el producto entre el factor que conoces.',
      ],
      [answer + ' ÷ ' + a + ' = ' + b + '.', fact],
      numeric(b, 'Factor faltante'),
    )
  }
  if (kind === 'commute') {
    const mirror = random.integer(0, 1) === 1
    const second = mirror ? a : a + 1
    return task(
      [a, b, second],
      '¿' + a + ' × ' + b + ' da lo mismo que ' + b + ' × ' + second + '?',
      mirror ? 'Verdadero' : 'Falso',
      [
        'Compara los dos factores de cada producto.',
        'Cambiar de orden los mismos factores conserva el total.',
      ],
      [
        fact,
        d(b * second) + ' es el producto de la segunda operación.',
        mirror
          ? 'Los mismos factores están en orden distinto.'
          : 'Se cambió el valor de uno de los factores.',
      ],
      { kind: 'boolean', expected: mirror },
    )
  }
  if (kind === 'integrated') {
    const c = random.integer(2, Math.min(48, answer - 1))
    return task(
      [a, b, c],
      'En la feria se preparan ' +
        a +
        ' ' +
        container +
        ' con ' +
        b +
        ' ' +
        object +
        ' por grupo. Se usan ' +
        c +
        ' ' +
        object +
        ' para la muestra. ¿Cuántos quedan?',
      d(answer - c),
      [
        'Calcula primero cuántos objetos se prepararon.',
        'Quita del total los objetos que se usaron en la muestra.',
      ],
      [fact, d(answer) + ' − ' + c + ' = ' + d(answer - c) + '.'],
      numeric(answer - c, 'Cantidad que queda'),
    )
  }
  const steps =
    kind === 'identity'
      ? [
          b === 0
            ? 'Con cero grupos, el resultado es cero.'
            : 'Con un grupo, queda la cantidad original.',
          fact,
        ]
      : kind === 'mental'
        ? [
            d(round) + ' − 1 = ' + d(a) + '.',
            d(round) + ' × ' + b + ' = ' + d(round * b) + '.',
            'Quita un grupo de ' + b + ': ' + fact,
          ]
        : kind === 'distribute'
          ? [
              b + ' = ' + (b - (b % 10)) + ' + ' + (b % 10) + '.',
              d(a * (b - (b % 10))) + ' + ' + d(a * (b % 10)) + ' = ' + d(answer) + '.',
              fact,
            ]
          : kind === 'tens'
            ? [
                b + ' = ' + b / 10 + ' × 10.',
                d(a) + ' × ' + b / 10 + ' = ' + d(answer / 10) + '.',
                'Multiplica el resultado por diez: ' + fact,
              ]
            : kind === 'double' || kind === 'triple'
              ? [
                  'Separa ' + a + ' en ' + (a - (a % 10)) + ' y ' + (a % 10) + '.',
                  'Multiplica las partes y suma: ' +
                    (a - (a % 10)) * b +
                    ' + ' +
                    (a % 10) * b +
                    ' = ' +
                    d(answer) +
                    '.',
                ]
              : kind === 'digit'
                ? [
                    ...products(a, b)[0]!.columns.map(
                      (column, i) =>
                        'En ' +
                        places[i] +
                        ': ' +
                        column.source +
                        ' × ' +
                        b +
                        ' + ' +
                        column.incoming +
                        '. Escribe ' +
                        column.digit +
                        ' y lleva ' +
                        column.outgoing +
                        '.',
                    ),
                    fact,
                  ]
                : [
                    'Hay ' + a + ' grupos de ' + b + '.',
                    ...(a <= 10
                      ? [Array.from({ length: a }, () => b).join(' + ') + ' = ' + d(answer) + '.']
                      : []),
                    fact,
                  ]
  const prompt =
    kind === 'groups' || kind === 'context'
      ? 'Hay ' +
        a +
        ' ' +
        container +
        ' con ' +
        b +
        ' ' +
        object +
        ' por grupo. ¿Cuál es la cantidad total?'
      : kind === 'array'
        ? 'El mosaico tiene ' + a + ' filas de ' + b + ' fichas. ¿Cuántas fichas hay?'
        : kind === 'double'
          ? 'Calcula mentalmente el doble de ' + a + '.'
          : kind === 'triple'
            ? 'Calcula mentalmente el triple de ' + a + '.'
            : kind === 'mental'
              ? 'Calcula ' + work + ' acercando el primer factor al número redondo siguiente.'
              : kind === 'distribute'
                ? 'Descompón ' + b + ' en decenas y unidades. Calcula ' + work + '.'
                : 'Calcula ' + work + '.'
  const question = task(
    [a, b],
    prompt,
    d(answer),
    [
      kind === 'distribute'
        ? 'Separa las decenas de las unidades del segundo factor.'
        : kind === 'mental'
          ? 'Sube el primer factor en 1.'
          : cue,
      kind === 'distribute'
        ? 'Calcula por separado los dos productos y súmalos.'
        : kind === 'mental'
          ? 'Al final quita un grupo del tamaño del segundo factor.'
          : kind === 'identity'
            ? 'Piensa qué ocurre cuando hay cero grupos o un solo grupo.'
            : 'Puedes descomponer un factor en partes fáciles de multiplicar.',
    ],
    steps,
    level < 2
      ? options(
          answer,
          [a + b, a, answer + b, Math.max(0, answer - b), answer + 1, answer + 2],
          cue,
          context,
        )
      : numeric(answer),
    model,
  )
  return kind === 'table'
    ? { ...question, fingerprintOperands: [Math.min(a, b), Math.max(a, b)] }
    : question
}

const entries: Entry[] = [
  [
    'groups',
    'Grupos del mismo tamaño',
    'Representar sumas repetidas con una multiplicación.',
    'Si varios grupos tienen lo mismo, puedes sumar esa cantidad varias veces o multiplicar.',
    'prerequisite',
  ],
  [
    'array',
    'Mosaicos rectangulares',
    'Contar fichas por filas y columnas.',
    'Multiplica el número de filas por las fichas de cada fila para contar todo el mosaico.',
    'reinforcement',
  ],
  [
    'table',
    'Combina las tablas',
    'Practicar productos de las tablas del 1 al 10.',
    'Usa un producto que recuerdes para encontrar otro. Si 4 × 6 es 24, 5 × 6 es 24 más 6.',
    'reinforcement',
  ],
  [
    'missing',
    'El factor escondido',
    'Completar un producto con un factor desconocido.',
    'Si conoces el producto y un factor, puedes usar la tabla o dividir para recuperar el otro factor.',
    'reinforcement',
  ],
  [
    'identity',
    'Cero grupos y un grupo',
    'Distinguir productos por cero y por uno.',
    'Cero grupos dan cero. Un solo grupo conserva la cantidad que ya tenía.',
    'reinforcement',
  ],
  [
    'commute',
    'Gira el arreglo',
    'Reconocer cuándo cambiar el orden de los factores conserva el producto.',
    'Al girar un arreglo, lo que antes eran filas se vuelve columnas. El número de fichas se conserva.',
    'reinforcement',
  ],
  [
    'distribute',
    'Separa un factor',
    'Calcular un producto con dos productos parciales.',
    'Multiplicar por 24 equivale a multiplicar por 20 y por 4 y sumar esos resultados.',
  ],
  [
    'double',
    'Calcula el doble',
    'Hallar el doble de un número de dos cifras.',
    'Duplica las decenas y las unidades por separado. Después suma las dos partes.',
  ],
  [
    'triple',
    'Calcula el triple',
    'Hallar el triple de un número de dos cifras.',
    'Triplicar significa usar tres veces una cantidad. Puedes separar primero sus decenas y unidades.',
  ],
  [
    'mental',
    'Compensa un producto',
    'Usar un número redondo para multiplicar mentalmente.',
    'Para calcular 29 × 4, calcula 30 × 4 y quita un grupo de 4.',
    'reinforcement',
  ],
  [
    'tens',
    'Multiplica por decenas',
    'Calcular productos por múltiplos de diez.',
    '30 equivale a 3 × 10. Multiplica primero por 3 y cambia cada unidad del producto por una decena.',
  ],
  [
    'digit',
    'Un factor de una cifra',
    'Multiplicar por una cifra usando las posiciones.',
    'Multiplica las unidades y continúa hacia la izquierda. Lleva cada grupo de diez a la siguiente columna.',
  ],
  [
    'vertical',
    'Dos filas de productos',
    'Comprobar llevadas y parciales en una multiplicación escrita.',
    'Con un factor de dos cifras, escribe una fila para las unidades y otra para las decenas. Suma las filas alineadas.',
  ],
  [
    'context',
    'Cuenta paquetes completos',
    'Modelar una situación de grupos iguales con un producto.',
    'Identifica cuántos grupos hay y cuántos objetos hay en cada grupo. El producto es la cantidad total.',
  ],
  [
    'integrated',
    'Prepara una feria',
    'Combinar una multiplicación y una resta con sentido.',
    'Calcula cuántos materiales se prepararon y después descuenta los que ya se usaron.',
    'extension',
  ],
]
export const multiplicationLessons = entries
  .map(([kind, title, objective, explanation, role = 'grade'], i) =>
    lesson(
      'multiplicacion',
      i < 6 ? 'Grupos y tablas' : i < 13 ? 'Estrategias y productos' : 'Problemas cotidianos',
      'mul-' + kind,
      title,
      objective,
      kind === 'double' || kind === 'triple' ? 'M3' : 'M1',
      role,
      i === 0 ? ['sum-meaning'] : ['mul-' + (i < 6 ? 'groups' : i === 12 ? 'digit' : 'table')],
      explanation,
      (context) => build(kind, context),
    ),
  )
  .map((item) => (item.id === 'mul-table' ? { ...item, rewardScope: item.id } : item))

export const tableActivities = Array.from({ length: 10 }, (_, i) => {
  const table = i + 1
  const base = multiplicationLessons.find((item) => item.id === 'mul-table')!
  return {
    ...base,
    id: 'mul-table-' + table,
    objectiveId: base.objectiveId,
    title: 'Tabla del ' + table,
    table,
    build: (context: GenerationContext) => build('table', context, table),
  }
})
