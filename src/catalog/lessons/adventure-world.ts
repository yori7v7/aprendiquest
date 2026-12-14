import { missionFinish } from './mission-finish'
import type { GenerationContext } from '../../domain/education/generator'
import { seeded } from '../../domain/education/random'
import { clockText } from '../../domain/math/calendar'
import { centsString, money } from '../../domain/math/exact'
import { family, exactField } from './format'
import { field, numeric, task } from './shared'

type Mission =
  | 'fair'
  | 'exploration'
  | 'market'
  | 'garden'
  | 'sport'
  | 'kitchen'
  | 'trip'
  | 'survey'
  | 'treasure'
  | 'final'
const contexts: Record<
  Mission,
  { crew: string; supply: string; place: string; units: string; report: string }
> = {
  fair: {
    crew: 'puestos',
    supply: 'paquetes de boletos',
    place: 'la feria escolar',
    units: 'calcomanías',
    report: 'boletos',
  },
  exploration: {
    crew: 'brigadas',
    supply: 'paquetes de mapas',
    place: 'la expedición de Questy',
    units: 'señales',
    report: 'plantas',
  },
  market: {
    crew: 'equipos',
    supply: 'bolsas de semillas',
    place: 'la visita al mercado',
    units: 'fichas',
    report: 'compras',
  },
  garden: {
    crew: 'cuadrillas',
    supply: 'paquetes de semillas',
    place: 'el jardín del salón',
    units: 'plantas',
    report: 'matas',
  },
  sport: {
    crew: 'equipos',
    supply: 'paquetes de listones',
    place: 'el torneo',
    units: 'listones',
    report: 'puntos',
  },
  kitchen: {
    crew: 'mesas',
    supply: 'bolsas de fruta',
    place: 'la preparación de la merienda',
    units: 'porciones',
    report: 'raciones',
  },
  trip: {
    crew: 'grupos',
    supply: 'paquetes de mapas',
    place: 'la excursión',
    units: 'mapas',
    report: 'árboles',
  },
  survey: {
    crew: 'brigadas',
    supply: 'paquetes de hojas',
    place: 'la investigación de datos',
    units: 'hojas',
    report: 'registros',
  },
  treasure: {
    crew: 'brigadas',
    supply: 'paquetes de pistas',
    place: 'la búsqueda en el castillo',
    units: 'pistas',
    report: 'pistas',
  },
  final: {
    crew: 'equipos',
    supply: 'paquetes de insignias',
    place: 'la aventura final',
    units: 'tarjetas',
    report: 'insignias',
  },
}
function parameters(ctx: GenerationContext) {
  try {
    const value: unknown = JSON.parse(ctx.seed ?? '')
    if (
      Array.isArray(value) &&
      typeof value[0] === 'string' &&
      Number.isInteger(value[1]) &&
      value[1] >= 0
    )
      return {
        seed: value[0] as string,
        round: Math.floor(Number(value[1]) / 5),
        stage: Number(value[1]) % 5,
      }
  } catch {
    /* Una semilla de ejemplo no usa el formato de sesión. */
  }
  return { seed: ctx.seed ?? 'mision', round: 0, stage: ctx.random.integer(0, 4) }
}
export function missionTask(mission: Mission, ctx: GenerationContext) {
  const { seed, round, stage } = parameters(ctx)
  const r = seeded(JSON.stringify([mission, seed, round, ctx.level]))
  const { crew, supply, place, units, report } = contexts[mission]
  const groups = r.integer(3, ctx.level < 2 ? 6 : 10)
  const each = r.integer(4, ctx.level < 2 ? 9 : 25)
  const price = r.integer(480, ctx.level < 2 ? 950 : 2190)
  const width = r.integer(3, ctx.level < 2 ? 7 : 10),
    height = r.integer(2, 7)
  const start = 8 * 60 + r.integer(0, 8) * 5,
    duration = r.integer(3, 11) * 5
  const population = groups * each
  const step = 'Etapa ' + (stage + 1) + ' de 5 · '
  if (stage === 0) {
    const quantity = population + groups - 1
    return task(
      [stage, groups, each, quantity],
      step +
        'Para ' +
        place +
        ' se juntan ' +
        quantity +
        ' ' +
        units +
        '. Se reparten por igual entre ' +
        groups +
        ' ' +
        crew +
        '. ¿Cuántas se destinan a cada grupo y cuántas sobran?',
      each + ' por grupo y ' + (groups - 1) + ' de sobra',
      [
        'Busca el mayor múltiplo del número de grupos que cabe en la cantidad.',
        'Comprueba multiplicando y sumando el residuo.',
      ],
      [
        groups + ' × ' + each + ' + ' + (groups - 1) + ' = ' + quantity + '.',
        'El sobrante es menor que ' + groups + '.',
      ],
      {
        kind: 'procedure',
        fields: [field('Cantidad por grupo', each), field('Sobrantes', groups - 1)],
      },
    )
  }
  if (stage === 1) {
    const bill = groups * price <= 10000 ? 10000 : 50000
    const total = groups * price
    const change = bill - total
    return task(
      [stage, groups, price, bill],
      step +
        'Se compran ' +
        groups +
        ' ' +
        supply +
        ' para ' +
        place +
        ' a $' +
        centsString(BigInt(price)) +
        ' MXN por paquete. Se pagan $' +
        centsString(BigInt(bill)) +
        ' MXN. Calcula el total y el cambio.',
      '$' +
        centsString(BigInt(total)) +
        ' de total, $' +
        centsString(BigInt(change)) +
        ' de cambio',
      ['Suma el mismo precio por cada paquete.', 'Resta el total del pago.'],
      [
        groups + ' × ' + price + ' = ' + total + ' centavos.',
        bill + ' − ' + total + ' = ' + change + ' centavos.',
      ],
      {
        kind: 'procedure',
        fields: [
          exactField('Total en pesos', money(BigInt(total)), 'decimal'),
          exactField('Cambio en pesos', money(BigInt(change)), 'decimal'),
        ],
      },
    )
  }
  if (stage === 2) {
    const area = width * height
    return task(
      [stage, width, height],
      step +
        'Para ' +
        place +
        ' hay una zona de ' +
        width +
        ' m por ' +
        height +
        ' m. ¿Cuántos metros de borde y cuántos metros cuadrados de espacio tiene?',
      2 * (width + height) + ' m y ' + area + ' m²',
      ['Suma los cuatro lados para hallar el borde.', 'Cuenta los metros cuadrados del interior.'],
      [
        width +
          ' + ' +
          height +
          ' + ' +
          width +
          ' + ' +
          height +
          ' = ' +
          2 * (width + height) +
          ' m.',
        width + ' × ' + height + ' = ' + area + ' m².',
      ],
      {
        kind: 'procedure',
        fields: [field('Borde en m', 2 * (width + height)), field('Espacio en m²', area)],
      },
    )
  }
  if (stage === 3) {
    const pause = ctx.level < 2 ? 5 : 10
    return task(
      [stage, start, duration, pause],
      step +
        'La actividad en ' +
        place +
        ' ocupa el horario de ' +
        clockText(start) +
        ' a ' +
        clockText(start + duration + pause) +
        '. Incluye una pausa de ' +
        pause +
        ' min. ¿Cuánto dura la actividad sin la pausa?',
      duration + ' min',
      ['Encuentra primero la duración total.', 'Resta el tiempo de la pausa.'],
      [duration + pause + ' − ' + pause + ' = ' + duration + ' min.'],
      numeric(duration, 'Minutos activos'),
      {
        kind: 'timeline',
        start: clockText(start),
        end: clockText(start + duration + pause),
        caption: 'Horario con pausa',
      },
    )
  }
  const unique = missionFinish(mission, groups, each, price, width, height, start, duration, ctx)
  if (unique) return unique
  const denominator = [3, 5, 6, 9, 10][r.integer(0, 4)]!
  const used = r.integer(1, denominator - 1)
  const portion = r.integer(2, levelLimit(ctx.level))
  const total = denominator * portion,
    part = used * portion
  const remaining = total - part
  return task(
    [stage, denominator, used, portion],
    step +
      'Al cerrar ' +
      place +
      ', ' +
      part +
      ' ' +
      report +
      ' equivalen a ' +
      used +
      '/' +
      denominator +
      ' del registro. Reconstruye el total y calcula cuántos registros faltaban en esa parte del informe.',
    String(total) + ' en total y ' + remaining + ' restantes',
    [
      'Divide la cantidad conocida entre su numerador para recuperar una parte.',
      'Multiplica por el denominador para saber el total.',
    ],
    [
      part + ' ÷ ' + used + ' = ' + portion + ' por parte.',
      denominator + ' × ' + portion + ' = ' + total + ' en total.',
      total + ' − ' + part + ' = ' + remaining + ' registros restantes.',
    ],
    {
      kind: 'procedure',
      fields: [field('Total de registros', total), field('Registros restantes', remaining)],
    },
  )
}
function levelLimit(level: number) {
  return level < 2 ? 8 : 16
}
export const adventureLessons = family<Mission>(
  'aventura',
  'mission',
  'data-table',
  [
    [
      'Misiones en comunidad',
      [
        [
          'fair',
          'La gran feria escolar',
          'Coordinar cantidades, espacio, dinero, turnos y registros de la feria.',
          'Empieza por organizar los materiales. Luego prepara el presupuesto, el espacio, el horario y el informe.',
          'S1',
          'extension',
          ['M2', 'S2', 'G3', 'T1', 'F1', 'D1'],
        ],
        [
          'exploration',
          'La expedición de Questy',
          'Distribuir la preparación y los registros de una exploración.',
          'Un plan de exploración incluye materiales, tiempo, espacio y un registro de observaciones.',
          'M2',
          'extension',
          ['S2', 'G3', 'T1', 'F1', 'D1'],
        ],
        [
          'market',
          'Una visita al mercado',
          'Planear una compra colectiva en un espacio y horario compartidos.',
          'Calcula primero los grupos y después comprueba el pago, el cambio, el espacio y el horario.',
          'S2',
          'extension',
          ['M2', 'G3', 'T1', 'F1', 'D1'],
        ],
        [
          'garden',
          'Construcción de un jardín',
          'Coordinar terreno, materiales y registros del jardín.',
          'El perímetro delimita el jardín. El área distribuye el espacio disponible.',
          'G3',
          'extension',
          ['M2', 'S2', 'T1', 'F1', 'D1'],
        ],
        [
          'sport',
          'Organización de un torneo',
          'Organizar equipos, espacio y tiempo de juego.',
          'Comprueba que cada equipo tenga lo necesario y que el horario deje espacio para descansar.',
          'T1',
          'extension',
          ['M2', 'S2', 'G3', 'F1', 'D1'],
        ],
      ],
    ],
    [
      'Exploraciones integradoras',
      [
        [
          'kitchen',
          'Preparación de alimentos',
          'Calcular repartos, compras y reservas.',
          'Los repartos se hacen con grupos iguales. Registra lo que queda para la próxima mesa.',
          'F1',
          'extension',
          ['M2', 'S2', 'G3', 'T1', 'D1'],
        ],
        [
          'trip',
          'Planificación de una excursión',
          'Organizar grupos, presupuesto, recorridos y observaciones.',
          'Un itinerario permite calcular tiempo activo, compras y materiales para todos los grupos.',
          'T1',
          'extension',
          ['M2', 'S2', 'G3', 'F1', 'D1'],
        ],
        [
          'survey',
          'Investigación de datos',
          'Reunir registros, reconstruir totales y planear su recolección.',
          'Para interpretar una parte de un registro, pregunta cuál es su unidad completa.',
          'D1',
          'extension',
          ['M2', 'S2', 'G3', 'T1', 'F1'],
        ],
        [
          'treasure',
          'El tesoro del castillo',
          'Organizar pistas y estimar el espacio de búsqueda.',
          'Distingue los bordes del recinto de las zonas que es necesario recorrer.',
          'G2',
          'extension',
          ['M2', 'S2', 'G3', 'T1', 'F1', 'D1'],
        ],
        [
          'final',
          'La aventura matemática final',
          'Combinar estrategias para resolver cinco etapas de un mismo plan.',
          'Cada etapa aporta una evidencia distinta: agrupar, comprar, medir, programar y reconstruir un registro.',
          'M2',
          'extension',
          ['S1', 'S2', 'G3', 'T1', 'F1', 'D1'],
        ],
      ],
    ],
  ],
  missionTask,
).map((item) => ({ ...item, sequenceLength: 5 }))
