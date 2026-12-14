import type { DraftQuestion, GenerationContext } from '../../domain/education/generator'
import { divisionSteps } from '../../domain/math/written'
import { display as d, field, lesson, numeric, options, places, task, type Role } from './shared'

type Kind =
  | 'share'
  | 'groups'
  | 'inverse'
  | 'exact'
  | 'remainder'
  | 'visual'
  | 'digit'
  | 'two'
  | 'written'
  | 'half'
  | 'estimate'
  | 'check'
  | 'context'
  | 'integrated'
  | 'challenge'
type Entry = [Kind, string, string, string, Role?]
const scenes = [
  ['lápices', 'estuches'],
  ['frutas', 'canastas'],
  ['libros', 'cajas'],
  ['tarjetas', 'paquetes'],
] as const

function build(kind: Kind, context: GenerationContext): DraftQuestion {
  const { random, level } = context
  let divisor = random.integer(2, level < 2 ? 9 : [9, 9, 19, 29, 49][level]!)
  if (kind === 'two') divisor = random.integer(10, [19, 29, 49, 79, 99][level]!)
  if (kind === 'digit') divisor = random.integer(2, 9)
  let quotient = random.integer(
    level < 2 ? 2 : 5,
    Math.min([15, 28, 39, 69, 99][level]!, Math.floor(900 / divisor)),
  )
  if (kind === 'share' || kind === 'visual' || kind === 'groups') {
    divisor = random.integer(2, level < 2 ? 5 : 8)
    quotient = random.integer(2, level < 2 ? 5 : 8)
  }
  if (kind === 'inverse') {
    divisor = random.integer(2, 9)
    quotient = random.integer(2, 10)
  }
  if (kind === 'half') {
    divisor = 2
    quotient = random.integer(level < 2 ? 5 : 25, level < 2 ? 29 : 49)
  }
  const exact = ['share', 'groups', 'exact', 'inverse', 'half', 'visual'].includes(kind)
  const remainder = exact ? 0 : random.integer(kind === 'remainder' ? 1 : 0, divisor - 1)
  const dividend = quotient * divisor + remainder
  const work = d(dividend) + ' ÷ ' + divisor
  const [object] = scenes[random.integer(0, scenes.length - 1)]!
  const check = divisor + ' × ' + quotient + ' + ' + remainder + ' = ' + d(dividend) + '.'
  const inequality = remainder + ' < ' + divisor + ' y el residuo es mayor o igual que cero.'
  const rule = [
    'Busca el mayor múltiplo del divisor que quepa en el dividendo.',
    'Resta lo que ya quedó repartido o agrupado.',
  ]
  const labels = [field('Cociente', quotient), field('Residuo', remainder)]
  const pair = { kind: 'number' as const, fields: labels }
  if (kind === 'written') {
    const steps = divisionSteps(dividend, divisor)
    const first = steps.findIndex((step) => step.times !== 0)
    const fields = steps.slice(first).flatMap((step) => {
      const position = places[step.place]
      return [
        field(
          'Cifra del cociente en ' + position,
          step.times,
          'Busca cuántas veces cabe el divisor en el dividendo parcial.',
        ),
        ...(level >= 2
          ? [
              field(
                'Producto en ' + position,
                step.product,
                'Multiplica la cifra del cociente por el divisor.',
              ),
            ]
          : []),
        field(
          'Sobra en ' + position,
          step.remainder,
          'Resta el producto parcial a lo que estás dividiendo.',
        ),
      ]
    })
    return task(
      [dividend, divisor, quotient, remainder],
      'Resuelve ' +
        work +
        ' de izquierda a derecha y llena los pasos. Omite ceros iniciales del cociente.',
      quotient + ' y sobran ' + remainder,
      [
        'Empieza con la primera cifra del dividendo. Si el divisor no cabe, baja la siguiente.',
        'Después de cada producto parcial, resta y baja la siguiente cifra.',
      ],
      [
        ...steps.map(
          (step) =>
            'En ' +
            places[step.place] +
            ': ' +
            divisor +
            ' cabe ' +
            step.times +
            ' veces en ' +
            step.partial +
            '. ' +
            step.partial +
            ' − ' +
            step.product +
            ' = ' +
            step.remainder +
            '.',
        ),
        check,
        inequality,
      ],
      {
        kind: 'procedure',
        fields: [
          ...fields,
          field('Cociente completo', quotient),
          field('Residuo final', remainder),
        ],
      },
      { kind: 'division', dividend, divisor },
    )
  }
  if (kind === 'integrated') {
    const extra = random.integer(4, Math.min(90, dividend))
    return task(
      [dividend, divisor, quotient, remainder, extra],
      'Para una excursión hay ' +
        (dividend - extra) +
        ' personas inscritas. Llegan ' +
        extra +
        ' más. En cada vehículo caben ' +
        divisor +
        ' personas. ¿Cuántos vehículos necesitan para que todas viajen?',
      String(quotient + Number(remainder > 0)),
      [
        'Suma a todas las personas primero.',
        'Si quedan personas sin asiento, hace falta otro vehículo.',
      ],
      [
        d(dividend - extra) + ' + ' + extra + ' = ' + d(dividend) + '.',
        check,
        remainder
          ? 'Se necesita un vehículo más para las ' + remainder + ' personas restantes.'
          : 'Todas las personas caben exactamente.',
      ],
      numeric(quotient + Number(remainder > 0), 'Vehículos necesarios'),
    )
  }
  if (kind === 'context') {
    const capacity = level >= 2
    const result = capacity ? quotient + Number(remainder > 0) : remainder
    return task(
      [dividend, divisor, quotient, remainder, Number(capacity)],
      'Hay ' +
        dividend +
        ' ' +
        object +
        ' y caben ' +
        divisor +
        ' por grupo. ' +
        (capacity
          ? '¿Cuántos grupos se necesitan para guardar todo, incluso si el último queda incompleto?'
          : 'Después de armar todos los grupos completos posibles, ¿cuántos objetos quedan sueltos?'),
      String(result),
      [
        rule[0]!,
        capacity
          ? 'Comprueba si el último grupo necesita un espacio adicional aunque tenga pocos objetos.'
          : 'Quita del total lo que ya está dentro de los grupos completos.',
      ],
      [
        check,
        capacity
          ? remainder
            ? 'Los ' + remainder + ' objetos restantes necesitan un grupo adicional.'
            : 'Todos los grupos están completos.'
          : 'El residuo de ' + remainder + ' cuenta los objetos sueltos.',
      ],
      numeric(result, capacity ? 'Grupos necesarios' : 'Objetos sueltos'),
    )
  }
  if (kind === 'estimate') {
    const step = level < 2 ? 2 : [2, 2, 5, 10, 10][level]!
    const lower = Math.floor(quotient / step) * step
    const upper = lower + step
    return task(
      [dividend, divisor, quotient, remainder, step],
      'Entre múltiplos de ' +
        step +
        ' del cociente, escribe el mayor cuyo producto por ' +
        divisor +
        ' no pase de ' +
        d(dividend) +
        '.',
      String(lower),
      [
        'Prueba cocientes que sean múltiplos de ' + step + '.',
        'Multiplica cada candidato por ' + divisor + ' y compáralo con ' + d(dividend) + '.',
      ],
      [
        lower + ' × ' + divisor + ' = ' + d(lower * divisor) + ' y todavía cabe.',
        upper + ' × ' + divisor + ' = ' + d(upper * divisor) + ' y ya no cabe.',
        'El cociente completo es ' + quotient + '.',
      ],
      numeric(lower, 'Cociente aproximado'),
    )
  }
  if (kind === 'check') {
    return task(
      [dividend, divisor, quotient, remainder],
      'Una división entre ' +
        divisor +
        ' dio cociente ' +
        quotient +
        ' y residuo ' +
        remainder +
        '. ¿Cuál era el dividendo?',
      d(dividend),
      ['Multiplica divisor por cociente.', 'Agrega el residuo al producto.'],
      [check, inequality],
      numeric(dividend, 'Dividendo'),
    )
  }
  if (kind === 'challenge') {
    const change = random.integer(0, 1) === 1
    const reported = change ? remainder + divisor : remainder
    const result = !change
    return task(
      [dividend, divisor, quotient, remainder, reported],
      '¿Es válido ' +
        work +
        ' con cociente ' +
        (change ? quotient - 1 : quotient) +
        ' y residuo ' +
        reported +
        '?',
      result ? 'Verdadero' : 'Falso',
      [
        'Comprueba la multiplicación y suma de comprobación.',
        'Además, el residuo tiene que ser menor que el divisor.',
      ],
      [
        check,
        change
          ? 'Con residuo ' +
            reported +
            ' todavía se puede formar otro grupo. Por eso la propuesta es inválida.'
          : inequality,
      ],
      { kind: 'boolean', expected: result },
    )
  }
  const prompt =
    kind === 'share'
      ? 'Reparte ' +
        dividend +
        ' ' +
        object +
        ' por igual entre ' +
        divisor +
        ' equipos. ¿Cuántos objetos recibe cada equipo?'
      : kind === 'groups'
        ? 'Hay ' +
          dividend +
          ' ' +
          object +
          '. Coloca ' +
          divisor +
          ' por grupo. ¿Cuántos grupos completos formas?'
        : kind === 'visual'
          ? 'Observa ' +
            dividend +
            ' ' +
            object +
            ' repartidos en ' +
            divisor +
            ' grupos iguales. ¿Cuántos objetos hay en cada grupo?'
          : kind === 'inverse'
            ? '¿Por qué número multiplicas ' +
              divisor +
              ' para obtener ' +
              dividend +
              '? Usa la división.'
            : kind === 'half'
              ? 'Calcula mentalmente la mitad de ' + dividend + '.'
              : exact
                ? 'Encuentra el resultado de la división exacta ' + work + '.'
                : 'Calcula el cociente y el residuo de ' + work + '.'
  const halfSteps =
    kind === 'half' && dividend % 20 < 10
      ? [
          'Separa ' +
            dividend +
            ' en ' +
            (dividend - (dividend % 10)) +
            ' y ' +
            (dividend % 10) +
            '.',
          'Suma las mitades: ' +
            (dividend - (dividend % 10)) / 2 +
            ' + ' +
            (dividend % 10) / 2 +
            ' = ' +
            quotient +
            '.',
        ]
      : kind === 'half'
        ? [
            'Separa ' +
              dividend +
              ' en ' +
              (dividend - (dividend % 20)) +
              ' y ' +
              (dividend % 20) +
              '. Ambas partes son pares.',
            'Suma las mitades: ' +
              (dividend - (dividend % 20)) / 2 +
              ' + ' +
              (dividend % 20) / 2 +
              ' = ' +
              quotient +
              '.',
          ]
        : []
  return task(
    [dividend, divisor, quotient, remainder],
    prompt,
    exact ? String(quotient) : quotient + ' y sobran ' + remainder,
    kind === 'half'
      ? [
          'Divide la cantidad en dos partes iguales.',
          'Puedes partir el número en dos sumandos pares y sacar cada mitad.',
        ]
      : rule,
    [
      ...halfSteps,
      'El divisor cabe ' + quotient + ' veces completas en ' + d(dividend) + '.',
      check,
      inequality,
    ],
    exact
      ? level < 2
        ? options(
            quotient,
            [quotient - 1, quotient + 1, divisor, dividend, quotient + 2],
            rule[0]!,
            context,
          )
        : numeric(quotient)
      : pair,
    kind === 'visual'
      ? { kind: 'groups', groups: Array.from({ length: divisor }, () => quotient), label: object }
      : undefined,
  )
}
const entries: Entry[] = [
  [
    'share',
    'Un reparto justo',
    'Repartir objetos equitativamente entre grupos conocidos.',
    'Si cada equipo recibe la misma cantidad, divide el total entre la cantidad de equipos.',
    'prerequisite',
  ],
  [
    'groups',
    'Forma grupos completos',
    'Hallar cuántos grupos se forman con un tamaño fijo.',
    'Cuenta cuántas veces cabe el mismo grupo en el total. El cociente cuenta los grupos.',
    'prerequisite',
  ],
  [
    'inverse',
    'Encuentra el factor con división',
    'Usar la multiplicación para comprobar una división exacta.',
    'Como 6 × 7 = 42, puedes recuperar 7 con 42 ÷ 6.',
    'reinforcement',
  ],
  [
    'exact',
    'Todo se reparte',
    'Reconocer divisiones con residuo cero.',
    'Un reparto es exacto cuando el producto del divisor por el cociente devuelve el total.',
  ],
  [
    'remainder',
    'Lo que quedó sin repartir',
    'Interpretar cociente y residuo en divisiones no exactas.',
    'El residuo cuenta lo que queda después de hacer todos los grupos completos. Siempre es menor que el divisor.',
  ],
  [
    'visual',
    'Repartos dibujados',
    'Leer un reparto a partir de su representación visual.',
    'Representa cada grupo por separado. Comprueba que los grupos tienen lo mismo.',
    'reinforcement',
  ],
  [
    'digit',
    'Divisor de una cifra',
    'Encontrar cociente y residuo con divisor de una cifra.',
    'Busca el múltiplo más grande del divisor que no se pase del total. Luego calcula la diferencia.',
  ],
  [
    'two',
    'Divisor de dos cifras',
    'Resolver divisiones con divisor de dos cifras.',
    'Prueba varios múltiplos del divisor. Usa el mayor que no rebase el dividendo.',
  ],
  [
    'written',
    'División paso a paso',
    'Registrar cifras del cociente y residuos parciales.',
    'Empieza por la izquierda. En cada paso, divide, multiplica, resta y baja la siguiente cifra.',
  ],
  [
    'half',
    'La mitad de un número par',
    'Calcular mentalmente la mitad de un número par de dos cifras.',
    'Separa el número en dos sumandos pares. Saca la mitad de cada uno y súmalas.',
  ],
  [
    'estimate',
    'Prueba un cociente cercano',
    'Acotar el cociente con múltiplos del divisor.',
    'Una estimación puede ayudarte a elegir una cifra del cociente. Comprueba tu estimación multiplicando.',
    'reinforcement',
  ],
  [
    'check',
    'Reconstruye el dividendo',
    'Comprobar que el cociente y el residuo reconstruyen el total.',
    'Multiplica divisor por cociente y agrega el residuo. También verifica que el residuo sea menor que el divisor.',
  ],
  [
    'context',
    'Sobrantes o una caja más',
    'Interpretar el residuo según la pregunta.',
    'Si preguntan por sobrantes, usa el residuo. Si todos los objetos necesitan un lugar, un sobrante puede exigir un recipiente más.',
  ],
  [
    'integrated',
    'Organiza una excursión',
    'Combinar suma y división resolviendo qué hacer con el residuo.',
    'Cuenta primero a todas las personas. Divide por la capacidad de cada vehículo y comprueba si alguien sigue sin asiento.',
    'extension',
  ],
  [
    'challenge',
    'Comprueba ambos requisitos',
    'Detectar una división inválida aunque reconstruya el dividendo.',
    'Una división debe reconstruir el total y dejar un residuo menor que el divisor. Si sobra un grupo entero, todavía puedes agrupar más.',
  ],
]
export const divisionLessons = entries.map(
  ([kind, title, objective, explanation, role = 'grade'], i) =>
    lesson(
      'divisiones',
      i < 6 ? 'Repartos y agrupaciones' : i < 12 ? 'Cociente y residuo' : 'Retos de la isla',
      'div-' + kind,
      title,
      objective,
      kind === 'half' ? 'M3' : 'M2',
      role,
      i === 0
        ? ['mul-groups']
        : [
            'div-' +
              (i < 4
                ? 'share'
                : i < 7
                  ? 'exact'
                  : i === 8
                    ? 'two'
                    : i < 12
                      ? 'remainder'
                      : 'check'),
          ],
      explanation,
      (context) => build(kind, context),
    ),
)
