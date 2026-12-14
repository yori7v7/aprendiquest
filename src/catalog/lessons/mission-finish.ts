import type { GenerationContext } from '../../domain/education/generator'
import { clockText } from '../../domain/math/calendar'
import { decimal, centsString } from '../../domain/math/exact'
import { vertexCells, boundary } from '../../domain/math/geometry'
import { chooseLabel, exactField, option, ratio } from './format'
import { field, numeric, task } from './shared'

export function missionFinish(
  mission: string,
  groups: number,
  each: number,
  price: number,
  width: number,
  height: number,
  start: number,
  duration: number,
  ctx: GenerationContext,
) {
  const caption = 'Etapa 5 de 5 · '
  const seed = [4, groups, each, price, width, height, start, duration]
  if (mission === 'fair') {
    const rows = [
      { label: 'Dibujo', count: groups },
      { label: 'Teatro', count: groups + each },
      { label: 'Lectura', count: groups + each - 1 },
    ]
    return task(
      seed,
      caption + 'Se anunciará el puesto más visitado. ¿Cuál debe anunciarse?',
      'Teatro',
      ['Lee la frecuencia de cada puesto.', 'Selecciona el puesto de la frecuencia mayor.'],
      ['Teatro tiene ' + (groups + each) + ' visitas, más que los otros puestos.'],
      chooseLabel(
        'Teatro',
        rows.map((row) => row.label),
        ctx,
      ),
      { kind: 'frequencies', title: 'Visitas por puesto', rows, view: 'barras' },
    )
  }
  if (mission === 'exploration') {
    const target = (each % 4) + 1
    return task(
      seed,
      caption +
        'Las brigadas recorren quintos iguales del sendero. Ubica ' +
        target +
        '/5 del recorrido.',
      target + '/5',
      ['Cuenta los saltos desde la salida.', 'Cada salto equivale a un quinto.'],
      ['El punto queda a ' + target + ' saltos de la salida.'],
      {
        kind: 'scaled-line',
        labels: ['0', '1', '2', '3', '4', '1 entero'],
        expected: target,
        caption: 'Sendero en quintos',
      },
    )
  }
  if (mission === 'market') {
    const bag = 3 * price + 10 * each,
      change = bag - 2 * price - 10 * each
    const text = (c: number) => centsString(BigInt(c))
    return task(
      seed,
      caption +
        'Quedaron $' +
        text(bag) +
        ' MXN. Tras pagar $' +
        text(price) +
        ' por cada uno de dos artículos y $' +
        text(10 * each) +
        ' por una envoltura, ¿qué saldo queda?',
      text(change),
      ['Suma los tres gastos.', 'Resta del presupuesto lo que gastaste.'],
      [text(bag) + ' − ' + text(2 * price + 10 * each) + ' = ' + text(change) + ' MXN.'],
      {
        kind: 'number',
        fields: [exactField('Saldo en pesos', decimal(BigInt(change), 2), 'decimal')],
      },
    )
  }
  if (mission === 'garden') {
    const cells = vertexCells(width, height, 1),
      edge = boundary(cells)
    return task(
      seed,
      caption +
        'Se deja una esquina libre para entrar al jardín. ¿Cuántos metros de borde tiene la forma restante?',
      edge + ' m',
      [
        'Sigue el borde aunque la esquina esté recortada.',
        'Cuenta solo segmentos que tocan el exterior.',
      ],
      [
        'La casilla que se quitó dejó dos lados nuevos y eliminó dos del borde anterior.',
        'El perímetro mide ' + edge + ' m.',
      ],
      numeric(edge, 'Metros'),
      { kind: 'surface', cells, unit: 'm' },
    )
  }
  if (mission === 'sport') {
    const rows = [
      { label: 'Norte', count: groups + each },
      { label: 'Sur', count: groups + each },
      { label: 'Este', count: each },
    ]
    return task(
      seed,
      caption + '¿Qué equipos empataron en el puntaje más alto?',
      'Norte y Sur',
      ['Compara todos los puntajes.', 'Si varios llegan al máximo, márcalos todos.'],
      ['Norte y Sur tienen ' + (groups + each) + ' puntos cada uno.'],
      { kind: 'select', items: rows.map(({ label }) => option(label)), expected: ['Norte', 'Sur'] },
      { kind: 'frequencies', rows, view: 'tabla', title: 'Puntos del torneo' },
    )
  }
  if (mission === 'kitchen') {
    const n = (each % 4) + 1
    return task(
      seed,
      caption +
        'De una jarra se sirvieron ' +
        n +
        '/5 de litro y 1/10 de litro. ¿Qué fracción de litro se sirvió en total?',
      '' + (2 * n + 1) + '/10',
      ['Cada quinto equivale a dos décimos.', 'Suma los décimos de ambas porciones.'],
      [
        n + '/5 equivale a ' + 2 * n + '/10.',
        'Al sumar un décimo se obtiene ' + (2 * n + 1) + '/10.',
      ],
      {
        kind: 'fraction',
        fields: [exactField('Fracción de litro', ratio(2 * n + 1, 10), 'fraction')],
      },
    )
  }
  if (mission === 'trip') {
    const revised = start + duration + each
    return task(
      seed,
      caption +
        'La primera parte del recorrido acaba a las ' +
        clockText(start + duration) +
        '. Hay que caminar otros ' +
        each +
        ' minutos. ¿A qué hora llega el grupo?',
      clockText(revised),
      [
        'Avanza los minutos pendientes desde la primera llegada.',
        'Si llegas a 60 minutos, cambia de hora.',
      ],
      [clockText(start + duration) + ' más ' + each + ' min da ' + clockText(revised) + '.'],
      { kind: 'clock', minutes: revised },
    )
  }
  if (mission === 'survey') {
    const rows = [
      { label: 'Aves', count: each },
      { label: 'Insectos', count: groups },
      { label: 'Plantas', count: width },
    ]
    return task(
      seed,
      caption +
        'Suma las frecuencias del registro y calcula qué fracción del total corresponde a aves.',
      each + ' de ' + (each + groups + width),
      ['Suma los tres grupos de observaciones.', 'Pon las observaciones de aves en el numerador.'],
      ['El total es ' + (each + groups + width) + ' y las observaciones de aves son ' + each + '.'],
      {
        kind: 'fraction',
        fields: [
          exactField('Fracción de observaciones', ratio(each, each + groups + width), 'fraction'),
        ],
      },
      { kind: 'frequencies', title: 'Observaciones del recorrido', rows, view: 'tabla' },
    )
  }
  if (mission === 'treasure') {
    const height2 = height === width ? height + 1 : height
    return task(
      seed,
      caption +
        'El mapa indica una caja con dos bases rectangulares de ' +
        width +
        ' cm por ' +
        height2 +
        ' cm y cuatro caras laterales. ¿Cuántas caras y aristas tiene?',
      '6 caras y 12 aristas',
      [
        'Cuenta las dos bases y todas las caras laterales.',
        'Cuenta las aristas en ambas bases y las que conectan las bases.',
      ],
      [
        'Dos bases y cuatro caras laterales dan seis caras.',
        'Cada base aporta cuatro aristas y cuatro aristas conectan las bases.',
      ],
      { kind: 'procedure', fields: [field('Caras', 6), field('Aristas', 12)] },
      { kind: 'solid', form: 'rectangular', focus: 'aristas', sides: 4 },
    )
  }
  return undefined
}
