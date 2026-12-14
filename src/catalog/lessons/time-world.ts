import type { GenerationContext } from '../../domain/education/generator'
import {
  clockText,
  dateText,
  elapsed,
  monthLength,
  plusDays,
  type CivilDate,
} from '../../domain/math/calendar'
import { family } from './format'
import { field, numeric, task } from './shared'

type Skill =
  | 'read'
  | 'set'
  | 'formats'
  | 'basic'
  | 'equivalence'
  | 'duration'
  | 'end'
  | 'midnight'
  | 'calendar'
  | 'periods'
  | 'eras'
  | 'route'
const periods = [
  ['quincena', 15, 'días'],
  ['novenario', 9, 'días'],
  ['bimestre', 2, 'meses'],
  ['semestre', 6, 'meses'],
] as const
const eras = [
  ['lustro', 5, 'años'],
  ['quinquenio', 5, 'años'],
  ['sexenio', 6, 'años'],
  ['decenio', 10, 'años'],
  ['siglo', 100, 'años'],
  ['milenio', 1000, 'años'],
] as const
export function timeTask(skill: Skill, ctx: GenerationContext) {
  const { random: r, level } = ctx
  const start = r.integer(6, level < 2 ? 12 : 18) * 60 + r.integer(0, 11) * 5
  const delta = r.integer(3, level < 2 ? 14 : 32) * 5
  const end = start + delta
  const model = (minutes: number) => ({ kind: 'clock' as const, minutes })
  const timeline = (x: number, y: number, caption = 'Salida y llegada') => ({
    kind: 'timeline' as const,
    start: clockText(x),
    end: clockText(y),
    caption,
  })
  if (skill === 'read' || skill === 'set' || skill === 'formats') {
    const h = Math.floor(start / 60),
      m = start % 60
    const wording =
      (h % 12 || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' a. m.' : ' p. m.')
    const prompt =
      skill === 'read'
        ? 'Lee el reloj. En este ejercicio indica ' +
          (h < 12 ? 'la mañana' : 'la tarde') +
          '. Escribe la hora en formato de 24 horas.'
        : skill === 'formats'
          ? 'Convierte ' + wording + ' al formato de 24 horas.'
          : 'Ajusta el reloj hasta mostrar ' + clockText(start) + ' en formato de 24 horas.'
    return task(
      [start],
      prompt,
      clockText(start),
      [
        'Cada número del reloj equivale a cinco minutos para la manecilla larga.',
        'Para pasar de p. m. a 24 horas, agrega 12 excepto a las 12 del mediodía.',
      ],
      [
        'La manecilla de minutos indica ' + m + ' minutos.',
        'La hora se escribe ' + clockText(start) + ' o ' + wording + '.',
      ],
      { kind: 'clock', minutes: start },
      skill === 'read' ? model(start) : undefined,
    )
  }
  if (skill === 'basic' || skill === 'equivalence') {
    const conversion = skill === 'basic' ? 0 : r.integer(1, 3)
    const [label, from, rate] = (
      [
        ['segundos', 'minutos', 60],
        ['minutos', 'horas', 60],
        ['horas', 'días', 24],
        ['segundos', 'horas', 3600],
      ] as const
    )[conversion]!
    const a = r.integer(2, level < 2 ? 20 : 60)
    const b = level >= 2 ? r.integer(0, rate - 1) : 0
    return task(
      [a, b, conversion],
      'Un registro dura ' +
        a +
        ' ' +
        from +
        (b ? ' y ' + b + ' ' + label : '') +
        '. ¿Cuántos ' +
        label +
        ' dura en total?',
      String(a * rate + b),
      [
        'Identifica cuántas unidades pequeñas caben en una grande.',
        'El segundo es la unidad básica de tiempo.',
      ],
      [
        'Cada unidad de origen equivale a ' + rate + ' ' + label + '.',
        a + ' × ' + rate + ' + ' + b + ' = ' + (a * rate + b) + '.',
      ],
      numeric(a * rate + b, 'Duración'),
    )
  }
  if (skill === 'periods' || skill === 'eras') {
    const names = skill === 'periods' ? periods : eras
    const [name, units, unit] = names[r.integer(0, names.length - 1)]!
    const quantity = r.integer(2, level < 2 ? 8 : 18)
    return task(
      [names.findIndex((item) => item[0] === name), quantity, units],
      '¿Cuántos ' +
        unit +
        ' abarcan ' +
        quantity +
        ' periodos de tipo «' +
        name +
        '» consecutivos?',
      String(quantity * units),
      ['Identifica cuánto dura uno de esos periodos.', 'Repite esa cantidad por cada periodo.'],
      [
        'Cada ' + name + ' representa ' + units + ' ' + unit + '.',
        quantity + ' × ' + units + ' = ' + quantity * units + ' ' + unit + '.',
      ],
      numeric(quantity * units, 'Cantidad de ' + unit),
    )
  }
  if (skill === 'calendar') {
    const year = r.integer(2023, 2036),
      month = level < 2 ? r.integer(1, 12) : 2
    const capacity = monthLength(year, month)
    const date: CivilDate = [year, month, r.integer(capacity - 9, capacity)]
    const days = r.integer(2, level < 2 ? 9 : 35)
    const result = plusDays(date, days)
    return task(
      [...date, days],
      'El ' +
        dateText(date) +
        ' se registró la siembra. ¿Qué fecha será ' +
        days +
        ' días después? La fecha inicial cuenta como día cero.',
      dateText(result),
      [
        'Averigua cuántos días tiene el mes de salida.',
        'Cuando se acabe ese mes, sigue contando desde el día 1 del siguiente.',
      ],
      [
        'El mes de inicio tiene ' + capacity + ' días.',
        dateText(date) + ' más ' + days + ' días: ' + dateText(result) + '.',
      ],
      {
        kind: 'procedure',
        fields: [field('Día', result[2]), field('Mes (1–12)', result[1]), field('Año', result[0])],
      },
      { kind: 'timeline', start: dateText(date), end: '?', caption: 'Avanza ' + days + ' días' },
    )
  }
  if (skill === 'midnight') {
    const last = r.integer(22 * 60, 1438),
      next = r.integer(0, level < 2 ? 50 : 130)
    const minutes = elapsed(last, next, true)
    return task(
      [last, next],
      'De ' +
        clockText(last) +
        ' a ' +
        clockText(next) +
        ' del día siguiente, ¿cuántos minutos transcurren?',
      String(minutes),
      [
        'Calcula cuántos minutos faltan para medianoche.',
        'Agrega los minutos que pasan desde medianoche hasta el final.',
      ],
      [
        1440 - last + ' min hasta medianoche y ' + next + ' min después.',
        1440 - last + ' + ' + next + ' = ' + minutes + ' min.',
      ],
      numeric(minutes, 'Minutos'),
      timeline(last, next, 'La llegada es al día siguiente'),
    )
  }
  if (skill === 'end') {
    return task(
      [start, delta],
      'Una clase empieza a las ' +
        clockText(start) +
        ' y dura ' +
        delta +
        ' min. ¿A qué hora termina?',
      clockText(end),
      ['Suma los minutos a la hora de inicio.', 'Cuando juntas 60 minutos, avanza una hora.'],
      [clockText(start) + ' más ' + delta + ' min termina a las ' + clockText(end) + '.'],
      { kind: 'clock', minutes: end % 1440 },
      timeline(start, start, 'Hora de inicio'),
    )
  }
  if (skill === 'route') {
    const pause = r.integer(5, 25)
    return task(
      [start, end, pause],
      'Un ensayo empieza a las ' +
        clockText(start) +
        ' y acaba a las ' +
        clockText(end + pause) +
        '. Hubo una pausa de ' +
        pause +
        ' minutos. ¿Cuánto tiempo practicaron?',
      String(delta),
      [
        'Encuentra el tiempo desde el inicio hasta el final.',
        'Descuenta el descanso para quedarte con el tiempo activo.',
      ],
      [
        'Pasaron ' + (delta + pause) + ' minutos en total.',
        delta + pause + ' − ' + pause + ' = ' + delta + ' minutos de ensayo.',
      ],
      numeric(delta, 'Minutos'),
      timeline(start, end + pause),
    )
  }
  return task(
    [start, end],
    'Una visita empieza a las ' +
      clockText(start) +
      ' y termina a las ' +
      clockText(end) +
      '. ¿Cuántos minutos dura?',
    String(delta),
    [
      'Cuenta desde el inicio hasta la hora siguiente si es necesario.',
      'Suma los tramos que recorriste.',
    ],
    [clockText(end) + ' menos ' + clockText(start) + ' equivale a ' + delta + ' minutos.'],
    numeric(delta, 'Minutos'),
    timeline(start, end),
  )
}
export const timeLessons = family<Skill>(
  'tiempo',
  'time',
  'num-pattern',
  [
    [
      'Horas y minutos',
      [
        [
          'read',
          'Lee las manecillas',
          'Leer un reloj analógico e indicar la hora.',
          'La manecilla corta marca la hora y avanza poco a poco conforme pasan los minutos.',
          'P3',
          'prerequisite',
        ],
        [
          'set',
          'Ajusta el reloj',
          'Introducir horas y minutos y observar su efecto en las manecillas.',
          'Cada vuelta de la manecilla larga equivale a una hora.',
          'P3',
          'reinforcement',
        ],
        [
          'formats',
          'Dos formatos para la hora',
          'Convertir entre los formatos de 12 y 24 horas.',
          '00:00 es medianoche y 12:00 es mediodía. Para las horas 1 a 11 p. m., suma 12.',
          'T1',
          'extension',
        ],
        [
          'basic',
          'El segundo',
          'Convertir minutos a segundos.',
          'Un minuto contiene 60 segundos. El segundo es la unidad básica de tiempo.',
          'T1',
        ],
        [
          'equivalence',
          'Cambia la escala del tiempo',
          'Relacionar días, horas, minutos y segundos.',
          'Un día convencional tiene 24 horas, una hora tiene 60 minutos y un minuto tiene 60 segundos.',
          'T1',
        ],
        [
          'duration',
          'Cuánto dura una visita',
          'Medir la duración a partir de dos horas.',
          'Una duración dice cuánto pasó desde el inicio al final.',
          'T1',
        ],
        [
          'end',
          'La hora de salida',
          'Encontrar la hora final según la duración.',
          'Avanza por el reloj tantos minutos como dure la actividad.',
          'T1',
        ],
        [
          'midnight',
          'Cruza la medianoche',
          'Calcular una duración que abarca dos fechas explícitas.',
          'Cuenta primero hasta las 00:00, después sigue con el día nuevo. Aquí cada día se trata como de 24 horas.',
          'T1',
          'extension',
        ],
      ],
    ],
    [
      'Calendarios y periodos',
      [
        [
          'calendar',
          'Atraviesa un calendario',
          'Contar días entre meses y distinguir años bisiestos.',
          'Febrero tiene 28 días, o 29 en año bisiesto. Abril, junio, septiembre y noviembre tienen 30; los demás tienen 31. Una semana tiene siete días.',
          'T1',
          'extension',
        ],
        [
          'periods',
          'Periodos de días y meses',
          'Interpretar quincena, novenario, bimestre y semestre.',
          'Usamos quincena como 15 días, novenario como nueve días, bimestre como dos meses y semestre como seis meses. La duración de un mes depende del calendario.',
          'T1',
        ],
        [
          'eras',
          'Periodos de años',
          'Reconocer lustro, quinquenio, sexenio, decenio, siglo y milenio.',
          'Lustro y quinquenio indican cinco años. Sexenio: seis; decenio: diez; siglo: cien; milenio: mil.',
          'T1',
        ],
        [
          'route',
          'Tiempo activo y descanso',
          'Resolver una duración de varios pasos.',
          'Calcula el tiempo entre el inicio y el final, luego descuenta lo que no se dedicó a la actividad.',
          'T1',
          'extension',
        ],
      ],
    ],
  ],
  timeTask,
)
