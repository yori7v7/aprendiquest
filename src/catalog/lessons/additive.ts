import type { DraftQuestion, GenerationContext } from '../../domain/education/generator'
import { columns } from '../../domain/math/written'
import { display as d, field, lesson, numeric, options, places, task, type Role } from './shared'

type Kind =
  | 'meaning'
  | 'groups'
  | 'plain'
  | 'single'
  | 'multiple'
  | 'zeros'
  | 'vertical'
  | 'decompose'
  | 'mental'
  | 'missing'
  | 'estimate'
  | 'check'
  | 'context'
  | 'integrated'
const supplies = [
  ['el huerto', 'semilla', 'semillas'],
  ['la biblioteca', 'libro', 'libros'],
  ['el salón', 'hoja', 'hojas'],
  ['la feria', 'boleto', 'boletos'],
  ['el taller', 'cuenta', 'cuentas'],
  ['la cooperativa', 'peso', 'pesos'],
] as const

function build(kind: Kind, add: boolean, context: GenerationContext): DraftQuestion {
  const { level, random } = context
  const sign = add ? '+' : '−'
  const operation = add ? 'add' : 'subtract'
  const width = (kind === 'plain' ? [2, 2, 3, 3, 3] : [2, 3, 3, 4, 4])[level]!
  let a = random.integer(10 ** (width - 1), 10 ** width - 1)
  let b = random.integer(1, a)
  if (kind === 'meaning' || kind === 'groups') {
    a = random.integer(11, 65)
    b = random.integer(2, Math.min(28, a - 1))
  }
  if (kind === 'plain') {
    b = [...String(a)].reduce(
      (n, symbol) => n * 10 + random.integer(0, add ? 9 - Number(symbol) : Number(symbol)),
      0,
    )
  }
  if (kind === 'single') {
    const tens = 10 ** random.integer(0, width - 2)
    const left = random.integer(add ? 3 : 0, add ? 9 : 6)
    const right = random.integer(add ? 10 - left : left + 1, 9)
    a = (10 + left + random.integer(0, 6) * 10) * tens + random.integer(0, tens - 1)
    b = right * tens
  }
  if (kind === 'multiple') {
    const factor = 10 ** (Math.max(3, width) - 3)
    a =
      (add ? 10 * random.integer(6, 9) + random.integer(6, 9) : random.integer(2, 9) * 100) * factor
    b =
      (add
        ? 10 * random.integer(4, 5) + random.integer(4, 9)
        : 10 * random.integer(1, 9) + random.integer(1, 9)) * factor
  }
  if (kind === 'zeros' || (kind === 'vertical' && !add && level === 0)) {
    a = random.integer(1, 9) * (level < 2 ? 100 : 1000)
    b = random.integer(1, a - 1)
  }
  if (kind === 'mental') {
    const base = level < 2 ? 10 : 100
    b = random.integer(2, 9) * base - 1
    if (!add && b >= a) a = b + random.integer(1, 8)
  }
  if (add && kind === 'integrated') {
    a = Math.min(a, 9998)
    b = Math.min(b, 9999 - a)
  }
  const value = add ? a + b : a - b
  const work = d(a) + ' ' + sign + ' ' + d(b)
  const facts = work + ' = ' + d(value) + '.'
  const [setting, singular, thing] = supplies[random.integer(0, supplies.length - 1)]!
  const amount = (n: number) => d(n) + ' ' + (n === 1 ? singular : thing)
  const cue = add
    ? 'Junta las dos cantidades y alinea las cifras de la misma posición.'
    : 'Considera cuánto queda al retirar la segunda cantidad.'
  const normalHints = [cue, 'Empieza en las unidades y sigue con decenas, centenas y millares.']
  const base = (
    prompt: string,
    solution: readonly string[] = [facts],
    label = 'Resultado',
    result = value,
    model?: DraftQuestion['model'],
    hints = normalHints,
  ) =>
    task(
      [a, b],
      prompt,
      d(result),
      hints,
      solution,
      level < 2
        ? options(
            result,
            [result + 1, result + 10, Math.abs(a - b), a + b, a, b, result + 2],
            cue,
            context,
          )
        : numeric(result, label),
      model,
    )

  if (kind === 'groups' || kind === 'meaning') {
    const prompt = add
      ? 'En ' +
        setting +
        ' juntan ' +
        amount(a) +
        ' con ' +
        amount(b) +
        '. ¿Cuál es la cantidad total?'
      : 'En ' +
        setting +
        ' hay ' +
        amount(a) +
        ' en un grupo y ' +
        amount(b) +
        ' en otro. ¿Cuál es la diferencia?'
    return base(
      prompt,
      [
        add
          ? 'Junta los dos grupos para formar el total.'
          : 'Quita una cantidad igual a la del grupo menor para encontrar la diferencia.',
        facts,
      ],
      'Cantidad',
      value,
      kind === 'groups' ? { kind: 'groups', groups: [a, b], label: thing } : undefined,
    )
  }
  if (kind === 'missing') {
    const equation = add ? d(a) + ' + ___ = ' + d(value) : d(a) + ' − ___ = ' + d(value)
    return base(
      'Encuentra el número que falta: ' + equation + '.',
      [
        add ? 'Resta la parte conocida del total.' : 'Resta lo que quedó a la cantidad inicial.',
        d(add ? value : a) + ' − ' + d(add ? a : value) + ' = ' + d(b) + '.',
        facts,
      ],
      'Número faltante',
      b,
      undefined,
      [
        'Mira qué cantidades conoces.',
        'Deshaz la operación usando una resta para hallar la parte faltante.',
      ],
    )
  }
  if (kind === 'estimate') {
    const unit = level < 2 ? 10 : level === 2 ? 100 : 1000
    const round = (n: number) => Math.round(n / unit) * unit
    const x = round(a),
      y = round(b)
    const estimated = add ? x + y : x - y
    return task(
      [a, b, unit],
      'Redondea cada número al múltiplo de ' +
        d(unit) +
        ' más cercano. Si está justo a la mitad, redondea hacia arriba. Calcula ' +
        work +
        ' con esos valores.',
      d(estimated),
      ['Redondea cada operando por separado.', 'Haz la operación con ' + d(x) + ' y ' + d(y) + '.'],
      [
        d(a) + ' se aproxima a ' + d(x) + ' y ' + d(b) + ' a ' + d(y) + '.',
        d(x) + ' ' + sign + ' ' + d(y) + ' = ' + d(estimated) + '.',
        'La estimación se puede comparar con el cálculo exacto: ' + facts,
      ],
      numeric(estimated, 'Estimación'),
    )
  }
  if (kind === 'check') {
    const restored = add ? b : a
    return base(
      add
        ? 'Se obtuvo ' +
            d(value) +
            ' al sumar ' +
            d(a) +
            ' y ' +
            d(b) +
            '. ¿Qué cantidad recuperas al restarle ' +
            d(a) +
            ' al total?'
        : 'En ' + facts + ' suma la diferencia a ' + d(b) + '. ¿Qué cantidad recuperas?',
      [
        add
          ? d(value) + ' − ' + d(a) + ' = ' + d(b) + '.'
          : d(value) + ' + ' + d(b) + ' = ' + d(a) + '.',
        'Las operaciones inversas permiten revisar el cálculo.',
      ],
      'Cantidad recuperada',
      restored,
      undefined,
      [
        'Identifica el resultado y cuál operando ya conoces.',
        add ? 'Resta la primera parte del total.' : 'Suma la diferencia y lo que quitaste.',
      ],
    )
  }
  if (kind === 'context' || kind === 'integrated') {
    const c = kind === 'integrated' ? random.integer(1, Math.min(value + 1, 40)) : 0
    const result = value + c
    const action = add ? 'se agrega' : 'se retira'
    return task(
      [a, b, c],
      'En ' +
        setting +
        ' hay ' +
        amount(a) +
        ' al inicio. Luego ' +
        action +
        (b === 1 ? ' ' : 'n ') +
        amount(b) +
        '. ' +
        (c ? 'Otro grupo aporta ' + amount(c) + ' más. ' : '') +
        '¿Cuál es el total al final?',
      d(result),
      [
        'Lee los cambios en el mismo orden en que suceden.',
        c ? 'Cuando termines la primera operación, suma lo que aportó el otro grupo.' : cue,
      ],
      [facts, ...(c ? [d(value) + ' + ' + d(c) + ' = ' + d(result) + '.'] : [])],
      numeric(result, 'Cantidad final'),
    )
  }
  if (kind === 'mental') {
    const round = b + 1
    return base(
      'Calcula mentalmente ' + work + '. Puedes compensar redondeando el segundo número.',
      [
        d(b) + ' es ' + d(round) + ' menos 1.',
        d(a) + ' ' + sign + ' ' + d(round) + ' = ' + d(add ? value + 1 : value - 1) + '.',
        (add ? 'Resta' : 'Suma') + ' 1 para compensar: ' + facts,
      ],
      'Resultado',
      value,
      undefined,
      [
        'Sube el segundo número en 1 para obtener una decena o centena exacta.',
        add ? 'Al sumar redondeado agregaste 1 de más.' : 'Al restar redondeado quitaste 1 de más.',
      ],
    )
  }
  const workColumns = columns(a, b, operation)
  const model = { kind: 'columns', top: a, bottom: b, sign } as const
  const procedure = workColumns.map((column) => {
    const { place, top, bottom, incoming, outgoing, digit } = column
    const adjustment = add ? incoming : 10 * outgoing - incoming
    const transfer = add
      ? outgoing
        ? ' Lleva 1 a la izquierda.'
        : ' No hay llevada.'
      : outgoing
        ? ' Reagrupa una unidad de la izquierda en 10 de esta columna.'
        : ' No se reagrupa desde la izquierda.'
    return (
      'En ' +
      places[place] +
      ': ' +
      top +
      (adjustment ? ' ' + (adjustment < 0 ? '−' : '+') + ' ' + Math.abs(adjustment) : '') +
      ' ' +
      sign +
      ' ' +
      bottom +
      ' = ' +
      (digit + (add ? outgoing * 10 : 0)) +
      '. Escribe ' +
      digit +
      '.' +
      transfer
    )
  })
  if (kind === 'vertical') {
    const fields = (add ? workColumns : workColumns.slice(0, -1)).flatMap(
      ({ place, digit, outgoing }) =>
        level < 2
          ? [
              field(
                add ? 'Llevada desde ' + places[place] : 'Reagrupación hacia ' + places[place],
                outgoing,
                add
                  ? 'Cada grupo completo de diez pasa a la siguiente columna.'
                  : 'Escribe 1 si esta columna necesita tomar de la izquierda, o 0 si no.',
              ),
            ]
          : [
              field('Cifra en ' + places[place], digit, 'Revisa la operación de esta columna.'),
              field(
                add ? 'Llevada desde ' + places[place] : 'Reagrupación hacia ' + places[place],
                outgoing,
                'Comprueba el intercambio entre columnas vecinas.',
              ),
            ],
    )
    return task(
      [a, b],
      'Resuelve ' + work + ' en columnas. Registra 1 cuando hay intercambio y 0 cuando no.',
      d(value),
      [
        'Opera de derecha a izquierda.',
        'Registra cada intercambio antes de pasar a la siguiente columna.',
      ],
      [...procedure, facts],
      {
        kind: 'procedure',
        fields: [
          ...fields,
          field(
            'Resultado final',
            value,
            'Lee las cifras de izquierda a derecha, incluida la última llevada si existe.',
          ),
        ],
      },
      model,
    )
  }
  if (kind === 'decompose') {
    const part = (n: number) =>
      Array.from({ length: width }, (_, i) => (Math.floor(n / 10 ** i) % 10) * 10 ** i)
        .reverse()
        .filter(Boolean)
    const parts = part(b)
    return base(
      'Descompón ' + d(b) + ' por posición y calcula ' + work + '.',
      [
        d(b) + ' = ' + (parts.length ? parts.map(d).join(' + ') : '0') + '.',
        ...parts.map(
          (x, i) =>
            (add ? 'Agrega ' : 'Quita ') +
            d(x) +
            ' para llegar a ' +
            d(parts.slice(0, i + 1).reduce((t, y) => (add ? t + y : t - y), a)) +
            '.',
        ),
        facts,
      ],
      'Resultado',
      value,
      undefined,
      [
        'Separa millares, centenas, decenas y unidades.',
        'Opera cada una de esas partes por separado.',
      ],
    )
  }
  return base('Calcula ' + work + '.', [...procedure, facts], 'Resultado', value, model)
}

type Entry = [Kind, string, string, string, Role?]
const addEntries: Entry[] = [
  [
    'meaning',
    'Junta dos colecciones',
    'Interpretar una suma como unión de cantidades.',
    'Cuando juntas dos colecciones, una suma te permite saber cuántos objetos hay.',
    'prerequisite',
  ],
  [
    'groups',
    'Agrupa para contar',
    'Sumar usando una representación de grupos.',
    'Dibuja los dos grupos y junta sus cantidades. Diez unidades se pueden cambiar por una decena.',
    'reinforcement',
  ],
  [
    'plain',
    'Suma sin llevadas',
    'Sumar cifras sin intercambiar grupos.',
    'Alinea unidades con unidades y decenas con decenas. Si cada columna suma menos de diez, no hay intercambio.',
    'prerequisite',
  ],
  [
    'single',
    'Una sola llevada',
    'Reconocer dónde se forma una decena nueva.',
    'En 27 + 15, las unidades suman 12. Deja 2 unidades y agrega 1 a las decenas.',
    'reinforcement',
  ],
  [
    'multiple',
    'Llevadas en cadena',
    'Manejar intercambios en columnas seguidas.',
    'Una llevada puede provocar otra. En 68 + 46, el 1 que llevas a las decenas ayuda a formar una centena.',
    'reinforcement',
  ],
  [
    'vertical',
    'Suma en columnas',
    'Registrar intercambios y resolver el algoritmo convencional.',
    'Escribe cada número en su fila. Revisa unidades, decenas, centenas y millares en ese orden.',
  ],
  [
    'decompose',
    'Suma por partes',
    'Sumar por descomposición aditiva.',
    'Para sumar 324, puedes agregar primero 300, luego 20 y al final 4.',
    'reinforcement',
  ],
  [
    'mental',
    'Suma y compensa',
    'Compensar una suma mental al redondear un sumando.',
    'Para sumar 39, agrega 40 y luego quita 1.',
    'reinforcement',
  ],
  [
    'missing',
    'Encuentra el sumando',
    'Recuperar una parte faltante a partir del total.',
    'Si conoces el total y una parte, puedes restarlos para descubrir la otra parte.',
  ],
  [
    'estimate',
    'Estima el total',
    'Estimar mediante redondeo de ambos sumandos.',
    'Redondea cada número a la unidad que se pide. La estimación te ayuda a revisar la magnitud del total.',
    'reinforcement',
  ],
  [
    'check',
    'Comprueba con la resta',
    'Verificar una suma recuperando un sumando.',
    'Si a la suma le quitas una parte, debe volver a quedar la otra parte.',
  ],
  [
    'context',
    'Totales del día',
    'Resolver una suma en una situación cotidiana.',
    'Busca la cantidad inicial y lo que se agregó. Expresa el total en las mismas unidades.',
  ],
  [
    'integrated',
    'Varios cambios del total',
    'Resolver un problema de sumas sucesivas.',
    'Registra qué ocurre primero y usa ese resultado para calcular el cambio siguiente.',
    'extension',
  ],
]
const subEntries: Entry[] = [
  [
    'meaning',
    '¿Cuántos más?',
    'Interpretar la resta al comparar dos cantidades.',
    'La diferencia dice cuánto necesita el grupo menor para igualar al mayor.',
    'prerequisite',
  ],
  [
    'plain',
    'Resta sin reagrupar',
    'Restar cifras sin tomar de otra columna.',
    'Resta unidades de unidades; haz lo mismo con decenas y centenas.',
    'prerequisite',
  ],
  [
    'single',
    'Una reagrupación',
    'Cambiar una decena por diez unidades cuando hace falta.',
    'En 52 − 18, toma una decena del 5 y conviértela en 10 unidades.',
    'reinforcement',
  ],
  [
    'multiple',
    'Reagrupaciones encadenadas',
    'Resolver restas que requieren intercambios consecutivos.',
    'Si una columna sigue sin tener suficiente, busca un grupo en la siguiente posición.',
    'reinforcement',
  ],
  [
    'zeros',
    'Cruza por el cero',
    'Reagrupar cuando hay ceros en el minuendo.',
    'En 300 − 17, cambia una centena por diez decenas y luego una decena por diez unidades.',
    'reinforcement',
  ],
  [
    'vertical',
    'Resta en columnas',
    'Registrar las reagrupaciones y calcular la diferencia.',
    'Trabaja de derecha a izquierda. Recuerda restar a la siguiente columna el grupo que ya cambiaste.',
  ],
  [
    'decompose',
    'Resta por partes',
    'Restar centenas, decenas y unidades por separado.',
    'Para quitar 128, puedes quitar primero 100, después 20 y luego 8.',
    'reinforcement',
  ],
  [
    'mental',
    'Resta y compensa',
    'Compensar una resta mental con un número redondo.',
    'Si quitas 40 en vez de 39, quitaste 1 de más. Devuelve ese 1.',
    'reinforcement',
  ],
  [
    'missing',
    'Encuentra lo que se quitó',
    'Hallar el sustraendo a partir de lo que quedó.',
    'Compara el total original con la cantidad final para encontrar la parte retirada.',
  ],
  [
    'check',
    'Vuelve a la cantidad inicial',
    'Comprobar una resta mediante una suma.',
    'Si sumas lo que quedó y lo que quitaste, debes recuperar la cantidad inicial.',
  ],
  [
    'estimate',
    'Estima la diferencia',
    'Redondear ambos números para anticipar la diferencia.',
    'Trabaja con números cercanos y fáciles de restar. Usa el resultado para revisar el cálculo exacto.',
    'reinforcement',
  ],
  [
    'context',
    'Lo que todavía queda',
    'Resolver una resta en situaciones cotidianas.',
    'Identifica el total original y cuánto se retiró. La diferencia representa lo que quedó.',
  ],
  [
    'integrated',
    'Entre entradas y salidas',
    'Resolver problemas de varios pasos combinando suma y resta.',
    'Después de cada cambio, actualiza el total antes de calcular el siguiente.',
    'extension',
  ],
]
function lessons(add: boolean, entries: readonly Entry[]) {
  const prefix = add ? 'sum' : 'res'
  return entries.map(([kind, title, objective, explanation, role = 'grade'], i) =>
    lesson(
      add ? 'sumas' : 'restas',
      i < 5
        ? 'Cantidades y agrupaciones'
        : i < 11
          ? 'Estrategias de cálculo'
          : 'Problemas cotidianos',
      prefix + '-' + kind,
      title,
      objective,
      'S1',
      role,
      i ? [prefix + '-' + entries[Math.min(i - 1, 5)]![0]] : ['num-value'],
      explanation,
      (context) => build(kind, add, context),
    ),
  )
}

export const additionLessons = lessons(true, addEntries)
export const subtractionLessons = lessons(false, subEntries)
