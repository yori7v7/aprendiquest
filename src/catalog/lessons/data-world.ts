import type { GenerationContext } from '../../domain/education/generator'
import { summarizeFrequencies, barScale } from '../../domain/math/frequency'
import { shuffle } from '../../domain/education/random'
import { family, chooseLabel, option } from './format'
import { field, numeric, task } from './shared'

type Skill =
  | 'table'
  | 'count'
  | 'make-table'
  | 'bars'
  | 'scale'
  | 'compare'
  | 'mode'
  | 'ties'
  | 'build'
  | 'conclude'
const surveys = [
  ['Frutas de la cooperativa', 'Mango', 'Papaya', 'Guayaba', 'Sandía'],
  ['Libros prestados por sección', 'Animales', 'Cuentos', 'Ciencia', 'Poesía'],
  ['Actividades del festival', 'Baile', 'Música', 'Teatro', 'Dibujo'],
  ['Plantas observadas en el huerto', 'Calabaza', 'Tomate', 'Maíz', 'Frijol'],
  ['Juegos en el torneo', 'Fútbol', 'Voleibol', 'Carreras', 'Salto'],
] as const
export function dataTask(skill: Skill, ctx: GenerationContext) {
  const { random: r, level } = ctx
  const index = r.integer(0, surveys.length - 1)
  const [title, ...categories] = surveys[index]!
  const values = categories.map(() => r.integer(1, level < 2 ? 11 : 35))
  const peak = Math.max(...values)
  const place = r.integer(0, categories.length - 1)
  if (skill === 'mode')
    for (let i = 0; i < values.length; i++) values[i] = i === place ? peak + 2 : values[i]!
  if (skill === 'ties') {
    const tied = shuffle([0, 1, 2, 3], r).slice(0, r.integer(2, level < 2 ? 3 : 4))
    for (let i = 0; i < values.length; i++) values[i] = tied.includes(i) ? peak + 2 : values[i]!
  }
  const rows = categories.map((label, i) => ({ label, count: values[i]! }))
  const stats = summarizeFrequencies(rows)
  const chart = (view: 'tabla' | 'barras') => ({ kind: 'frequencies' as const, rows, title, view })
  const data = [index, ...values, place]
  if (skill === 'make-table') {
    const flat = shuffle(
      rows.flatMap((row) => Array<string>(Math.min(row.count, 4)).fill(row.label)),
      r,
    )
    return task(
      data,
      'Registra cuántas veces aparece cada categoría: ' + flat.join(', ') + '.',
      'Frecuencias registradas',
      [
        'Haz una marca por cada dato en su categoría.',
        'Suma las marcas de cada categoría por separado.',
      ],
      rows.map((row) => row.label + ': ' + Math.min(row.count, 4) + ' apariciones.'),
      {
        kind: 'procedure',
        fields: rows.map((row) =>
          field(row.label, Math.min(row.count, 4), 'Cuenta solo los datos de esa categoría.'),
        ),
      },
    )
  }
  if (skill === 'mode' || skill === 'ties') {
    const modes = stats.modes
    return task(
      data,
      skill === 'mode'
        ? '¿Qué categoría tiene la frecuencia más alta?'
        : 'Selecciona todas las categorías empatadas en la frecuencia máxima.',
      modes.join(', '),
      [
        'Compara las frecuencias, no la posición de las filas.',
        'Si varias alcanzan el máximo, márcalas todas.',
      ],
      ['La mayor frecuencia es ' + stats.max + '.', 'La alcanzan ' + modes.join(', ') + '.'],
      skill === 'mode'
        ? chooseLabel(modes[0]!, categories, ctx)
        : { kind: 'select', items: categories.map(option), expected: modes },
      chart(level < 2 ? 'tabla' : 'barras'),
    )
  }
  if (skill === 'build' || skill === 'scale') {
    const scale = barScale(stats.max)
    if (skill === 'build') {
      const [a, b] = shuffle([0, 1, 2, 3], r).slice(0, 2)
      const chosen = [rows[a!]!, rows[b!]!]
      return task(
        [...data, a!, b!],
        'Elige las alturas de las dos barras pendientes a partir de la tabla. El eje comienza en cero.',
        chosen.map((row) => row.label + ': ' + row.count).join(', '),
        [
          'Cada altura representa una frecuencia de la tabla.',
          'Conserva el mismo cero y la misma escala en todas las barras.',
        ],
        chosen.map((row) => 'La barra de ' + row.label + ' alcanza ' + row.count + ' unidades.'),
        {
          kind: 'procedure',
          fields: chosen.map((row) =>
            field(
              'Altura de ' + row.label,
              row.count,
              'Busca la frecuencia correspondiente en la tabla.',
            ),
          ),
        },
        { ...chart('tabla'), buildLabels: chosen.map((row) => row.label) },
      )
    }
    return task(
      [...data, scale.step],
      'En la gráfica, ¿qué valor indica la primera marca después de 0 en el eje de frecuencias?',
      String(scale.step),
      ['Ubica el cero.', 'Lee cuánto aumenta la escala en un salto.'],
      ['La escala avanza de ' + scale.step + ' en ' + scale.step + '.'],
      numeric(scale.step, 'Valor de la primera marca'),
      chart('barras'),
    )
  }
  if (skill === 'count') {
    return task(
      data,
      '¿Cuántos registros hay si juntas todas las categorías?',
      String(stats.total),
      ['Identifica la frecuencia de cada categoría.', 'Suma las frecuencias sin repetir ninguna.'],
      [values.join(' + ') + ' = ' + stats.total + ' registros.'],
      numeric(stats.total, 'Total'),
      chart('tabla'),
    )
  }
  if (skill === 'compare') {
    const second = (place + 1) % rows.length
    const difference = Math.abs(values[place]! - values[second]!)
    return task(
      data,
      '¿Cuál es la diferencia entre las frecuencias de ' +
        categories[place] +
        ' y ' +
        categories[second] +
        '?',
      String(difference),
      ['Lee la frecuencia de cada categoría.', 'Resta la menor cantidad de la mayor.'],
      [
        Math.max(values[place]!, values[second]!) +
          ' − ' +
          Math.min(values[place]!, values[second]!) +
          ' = ' +
          difference +
          '.',
      ],
      numeric(difference, 'Diferencia'),
      chart('barras'),
    )
  }
  if (skill === 'conclude') {
    const threshold = r.integer(1, stats.max)
    const labels = rows.filter((row) => row.count >= threshold).map((row) => row.label)
    return task(
      [...data, threshold],
      'Se prepara un espacio para cada categoría con ' +
        threshold +
        ' o más registros. ¿Para cuáles se prepara?',
      labels.join(', '),
      [
        'Compara cada frecuencia con ' + threshold + '.',
        'Si alcanza exactamente ese valor, también cuenta.',
      ],
      [
        rows.map((row) => row.label + ' (' + row.count + ')').join(', ') + '.',
        'Cumplen la condición ' + labels.join(', ') + '.',
      ],
      { kind: 'select', items: categories.map(option), expected: labels },
      chart(level < 2 ? 'tabla' : 'barras'),
    )
  }
  const target = rows[place]!
  return task(
    data,
    '¿Cuál es la frecuencia de ' + target.label + ' en el registro «' + title + '»?',
    String(target.count),
    ['Busca la categoría por nombre.', 'Lee su frecuencia en la fila o en el extremo de la barra.'],
    [target.label + ' aparece ' + target.count + ' veces. Esa cantidad se llama frecuencia.'],
    numeric(target.count, 'Frecuencia'),
    chart(skill === 'table' ? 'tabla' : 'barras'),
  )
}
export const dataLessons = family<Skill>(
  'datos',
  'data',
  'num-compare',
  [
    [
      'Datos en tablas y gráficas',
      [
        [
          'table',
          'Lee la tabla',
          'Identificar la frecuencia que corresponde a una categoría.',
          'Una categoría agrupa datos parecidos. La frecuencia cuenta cuántas veces aparece.',
          'D1',
        ],
        [
          'count',
          'De frecuencias a total',
          'Encontrar el tamaño del conjunto de datos.',
          'La cantidad total se obtiene al sumar las frecuencias de todas las categorías.',
          'D1',
        ],
        [
          'make-table',
          'Organiza un registro',
          'Construir frecuencias sencillas a partir de observaciones ficticias.',
          'Haz un conteo por categoría. Puedes usar marcas de conteo antes de llenar la tabla.',
          'D1',
          'prerequisite',
        ],
        [
          'bars',
          'Sigue la barra',
          'Interpretar frecuencias desde una gráfica de barras.',
          'El largo de cada barra se mide desde cero hasta la frecuencia de su categoría.',
          'D1',
        ],
        [
          'scale',
          'Lee la escala',
          'Interpretar el título, etiquetas y separación entre marcas.',
          'Las marcas deben mantener el mismo salto en todo el eje de frecuencias.',
          'D1',
        ],
        [
          'build',
          'Traza las alturas',
          'Relacionar una tabla de frecuencias con las alturas de sus barras.',
          'Una barra se eleva desde cero hasta el número de registros de su categoría.',
          'D1',
          'reinforcement',
        ],
      ],
    ],
    [
      'Preguntas de detectives',
      [
        [
          'compare',
          'Compara dos categorías',
          'Calcular una diferencia usando frecuencias.',
          'Compara los extremos de las barras y resta la cantidad menor de la mayor.',
          'D1',
        ],
        [
          'mode',
          'La categoría más frecuente',
          'Distinguir la moda de la frecuencia máxima y del total.',
          'La moda es la categoría con mayor frecuencia. Esa frecuencia es un número, y el total reúne todas las categorías.',
          'D1',
        ],
        [
          'ties',
          'Un empate en el máximo',
          'Reconocer cuándo no hay una moda única.',
          'Si varias categorías alcanzan la mayor frecuencia, registra todas como empatadas en el máximo.',
          'D1',
          'reinforcement',
        ],
        [
          'conclude',
          'Decide a partir de los datos',
          'Elegir una conclusión apoyada por las frecuencias.',
          'Identifica qué se pregunta, contrasta cada categoría con el criterio y explica tu decisión.',
          'D1',
        ],
      ],
    ],
  ],
  dataTask,
)
