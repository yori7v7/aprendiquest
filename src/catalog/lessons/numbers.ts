import type { DraftQuestion, GenerationContext } from '../../domain/education/generator'
import { shuffle } from '../../domain/education/random'
import {
  digitAt,
  display as d,
  field,
  lesson,
  numeric,
  options,
  places,
  task,
  words,
} from './shared'

type Skill =
  | 'read'
  | 'write'
  | 'groups'
  | 'value'
  | 'compose'
  | 'zero'
  | 'compare'
  | 'ascend'
  | 'descend'
  | 'line'
  | 'pattern'
  | 'ordinal'
const ordinal = [
  'primero',
  'segundo',
  'tercero',
  'cuarto',
  'quinto',
  'sexto',
  'séptimo',
  'octavo',
  'noveno',
  'décimo',
  'undécimo',
  'duodécimo',
  'decimotercero',
  'decimocuarto',
  'decimoquinto',
  'decimosexto',
  'decimoséptimo',
  'decimoctavo',
  'decimonoveno',
  'vigésimo',
]
const item = (n: number) => ({ id: 'n' + n, label: d(n), value: String(n) })

function build(skill: Skill, context: GenerationContext): DraftQuestion {
  const { random, level } = context
  const size = [3, 3, 4, 5, 5][level]!
  const p = random.integer(1, size - 1)
  const limit = 10 ** size - 1
  const raw = random.integer(10 ** (size - 1), limit - 30)
  const n = skill === 'zero' ? raw - digitAt(raw, p - 1) * 10 ** (p - 1) : raw
  const digits = [...String(n)].map(Number)
  const entries = digits.map((digit, i) => digit * 10 ** (size - i - 1))
  const parts = entries.filter(Boolean)
  const expanded = parts.map(d).join(' + ')
  const placeModel = { kind: 'place', digits } as const
  if (skill === 'read' || skill === 'write') {
    const variants = [n - 1, n + 1, n - 10, n + 10]
    const response =
      skill === 'read'
        ? options(
            n,
            variants,
            'Lee de izquierda a derecha. Separa los millares del resto.',
            context,
          )
        : numeric(n, 'Número con cifras')
    return task(
      [n],
      skill === 'read'
        ? 'En el inventario de una biblioteca aparece «' + words(n) + '». ¿Con qué número coincide?'
        : 'Escribe con cifras: ' + words(n) + '.',
      d(n),
      [
        'Separa lo que se dice antes y después de «mil».',
        'Junta ' + d(n - (n % 1000)) + ' con ' + d(n % 1000) + '.',
      ],
      [d(n) + ' se descompone en ' + expanded + '.', 'Al leerlo decimos «' + words(n) + '».'],
      response,
    )
  }
  if (skill === 'value' || skill === 'zero' || skill === 'groups' || skill === 'compose') {
    if (skill === 'compose') {
      const values = [n, n + 1, n + 10]
      const expansion = (x: number) =>
        [...String(x)]
          .map((digit, i) => Number(digit) * 10 ** (size - i - 1))
          .filter(Boolean)
          .map(d)
          .join(' + ')
      return task(
        values,
        'Une cada descomposición con el número que representa.',
        values.map(d).join(', '),
        [
          'Alinea cada cantidad por el valor de su primera cifra.',
          'Suma cada renglón por separado.',
        ],
        values.map((x) => expansion(x) + ' = ' + d(x)),
        {
          kind: 'match',
          rows: values.map((x) => ({ label: expansion(x), expected: item(x).id })),
          options: shuffle(values.map(item), random),
        },
      )
    }
    if (skill === 'groups')
      return task(
        [n],
        '¿Qué cantidad representan los grupos del tablero?',
        d(n),
        [
          'Cada columna cuenta grupos de un tamaño distinto.',
          'Suma los valores de todas las columnas.',
        ],
        ['Los grupos aportan ' + expanded + '.', 'En total hay ' + d(n) + '.'],
        {
          kind: 'procedure',
          fields: [
            ...digits.map((digit, i) =>
              field(
                'Grupos en ' + places[size - i - 1],
                digit,
                'Cuenta los grupos de la columna indicada.',
              ),
            ),
            field('Cantidad total', n, 'Suma el valor que aportan todos los grupos.'),
          ],
        },
        placeModel,
      )
    const position = skill === 'zero' ? p - 1 : p
    const digit = digitAt(n, position)
    const value = digit * 10 ** position
    return task(
      [n, position],
      'En ' + d(n) + ', ¿cuánto vale la cifra en las ' + places[position] + '?',
      d(value),
      [
        'Empieza en las unidades y ubica la columna pedida.',
        'Cada columna vale diez veces la que está a su derecha.',
      ],
      [
        'En esa columna aparece ' + digit + '.',
        digit + ' × ' + d(10 ** position) + ' = ' + d(value) + '.',
      ],
      level < 2
        ? options(
            value,
            [digit, 10 ** position, value + 1, value + 10, value + 100],
            'Multiplica la cifra por el valor de su posición.',
            context,
          )
        : numeric(value, 'Valor de la cifra'),
      level < 2 ? placeModel : undefined,
    )
  }
  if (skill === 'compare') {
    const offset = level < 2 ? 10 ** p : 1
    const other = random.integer(-1, 1)
    const m = n + other * offset >= 0 && n + other * offset <= limit ? n + other * offset : n
    const sign = n < m ? '<' : n > m ? '>' : '='
    return task(
      [n, m],
      'Selecciona el signo: ' + d(n) + ' __ ' + d(m) + '.',
      sign,
      [
        'Compara las cifras de izquierda a derecha.',
        'El primer lugar donde difieren decide el orden.',
      ],
      [
        d(n) + ' ' + sign + ' ' + d(m) + '.',
        sign === '='
          ? 'Todas las cifras coinciden.'
          : 'El lado abierto del signo mira al número mayor.',
      ],
      {
        kind: 'choice',
        correctId: sign,
        options: shuffle(
          ['<', '=', '>'].map((s) => ({ id: s, label: s, value: s })),
          random,
        ),
      },
    )
  }
  if (skill === 'ascend' || skill === 'descend') {
    const step = level < 2 ? 10 : 1
    const values = Array.from({ length: level >= 3 ? 5 : 4 }, (_, i) => n - step * i)
    const ordered = skill === 'descend' ? values : [...values].reverse()
    return task(
      [n, step],
      'Di en voz alta y ordena los números de ' +
        (skill === 'descend' ? 'mayor a menor.' : 'menor a mayor.'),
      ordered.map(d).join(' → '),
      [
        'Puedes decir los números en español o en la lengua que usas en casa.',
        'Compara los millares, luego las centenas, decenas y unidades.',
      ],
      ['Al comparar las cifras en orden resulta ' + ordered.map(d).join(' → ') + '.'],
      {
        kind: 'order',
        items: shuffle(values.map(item), random),
        expected: ordered.map((x) => item(x).id),
        ...(skill === 'descend' ? { descending: true } : {}),
      },
    )
  }
  if (skill === 'ordinal') {
    const total = level < 2 ? random.integer(10, 15) : 20
    const position = random.integer(1, total)
    return task(
      [position, total],
      'Hay ' +
        total +
        ' lugares en una fila. ¿Qué número de lugar ocupa quien está en ' +
        ordinal[position - 1]!.replace(/^(primero|tercero)$/, (name) => name.slice(0, -1)) +
        ' lugar?',
      position + '.º',
      ['Cuenta desde el inicio de la fila.', 'El ordinal indica un lugar dentro de la fila.'],
      ['«' + ordinal[position - 1] + '» corresponde al lugar ' + position + '.'],
      level < 2
        ? options(
            position,
            [position - 1, position + 1, total, position + 2],
            'Empieza a contar en el primer lugar de la fila.',
            context,
          )
        : numeric(position, 'Lugar en la fila'),
    )
  }
  const step = [1, 5, 10, 25, 100][level]!
  const base = Math.floor((n - 5 * step) / step) * step
  const marks = Array.from({ length: 5 }, (_, i) => base + i * step)
  const target = random.integer(1, 3)
  if (skill === 'line') {
    const value = marks[target]!
    return task(
      [base, step, target],
      'Selecciona en la recta la marca donde va ' + d(value) + '.',
      d(value),
      ['Las marcas separan saltos iguales.', 'Entre las marcas de los extremos hay cuatro saltos.'],
      [
        'Cada salto vale ' + d(step) + '.',
        'Desde ' + d(base) + ' avanza ' + target + ' saltos para llegar a ' + d(value) + '.',
      ],
      { kind: 'line', marks, expected: target },
      { kind: 'line', marks, target },
    )
  }
  const down = level >= 2 && random.integer(0, 1) === 0
  const sequence = down ? [...marks].reverse() : marks
  const value = sequence[target]!
  return task(
    [base, step, target, Number(down)],
    'Completa el patrón: ' + sequence.map((x, i) => (i === target ? '___' : d(x))).join(', ') + '.',
    d(value),
    [
      'Compara dos términos consecutivos que conozcas.',
      'Aplica el mismo salto al número anterior al espacio.',
    ],
    [
      'El patrón ' + (down ? 'baja' : 'sube') + ' de ' + d(step) + ' en ' + d(step) + '.',
      'El término que falta es ' + d(value) + '.',
    ],
    numeric(value, 'Número faltante'),
  )
}

function numberLesson(
  skill: Skill,
  unit: string,
  title: string,
  objective: string,
  explanation: string,
  prerequisite?: Skill,
) {
  return lesson(
    'numeros',
    unit,
    'num-' + skill,
    title,
    objective,
    skill === 'ordinal' ? 'N2' : 'N1',
    skill === 'line' ? 'reinforcement' : 'grade',
    prerequisite ? ['num-' + prerequisite] : [],
    explanation,
    (context) => build(skill, context),
  )
}
export const numberLessons = [
  numberLesson(
    'read',
    'Cifras y cantidades',
    'Del nombre al número',
    'Reconocer números escritos con palabras.',
    'Lee primero los millares y luego la parte que queda. Tres mil cuarenta tiene 3 millares y 4 decenas.',
  ),
  numberLesson(
    'write',
    'Cifras y cantidades',
    'Escribe grandes cantidades',
    'Escribir con cifras cantidades dictadas por escrito.',
    'Al escribir un número, deja un cero donde falte un grupo. Dos mil ocho se escribe 2008.',
    'read',
  ),
  numberLesson(
    'groups',
    'Cifras y cantidades',
    'Tablero de posiciones',
    'Traducir unidades, decenas, centenas y millares en cantidades.',
    'Diez grupos de una columna forman un grupo de la columna siguiente. Una centena contiene diez decenas.',
    'read',
  ),
  numberLesson(
    'value',
    'Cifras y cantidades',
    'Cuánto vale una cifra',
    'Calcular el valor de una cifra según su posición.',
    'En 2453, el 4 está en las centenas. Vale 400 porque hay cuatro grupos de cien.',
    'groups',
  ),
  numberLesson(
    'compose',
    'Cifras y cantidades',
    'Desarma y arma números',
    'Emparejar una descomposición aditiva con su número.',
    'Cada término de una descomposición aporta el valor de un grupo. Por ejemplo, 3050 = 3000 + 50.',
    'value',
  ),
  numberLesson(
    'zero',
    'Cifras y cantidades',
    'El lugar del cero',
    'Explicar cómo el cero conserva una posición vacía.',
    'En 504, el cero dice que no hay decenas. Si se borra, queda 54 y cambia el valor del 5.',
    'value',
  ),
  numberLesson(
    'compare',
    'Rutas y posiciones',
    '¿Mayor, menor o igual?',
    'Comparar cantidades con >, < e =.',
    'Si dos números tienen la misma cantidad de cifras, compara de izquierda a derecha hasta encontrar una diferencia.',
    'value',
  ),
  numberLesson(
    'ascend',
    'Rutas y posiciones',
    'Sube por el reino',
    'Expresar y ordenar números de menor a mayor.',
    'En un orden ascendente, cada número es mayor que el anterior. Lee la sucesión en voz alta al terminar.',
    'compare',
  ),
  numberLesson(
    'descend',
    'Rutas y posiciones',
    'Baja por el reino',
    'Expresar y ordenar números de mayor a menor.',
    'Para ordenar de forma descendente, coloca primero el número más grande y sigue hacia el menor.',
    'ascend',
  ),
  numberLesson(
    'line',
    'Rutas y posiciones',
    'Ubica números en la recta',
    'Ubicar un número entre marcas de igual distancia.',
    'En una recta, los números aumentan hacia la derecha. Si los saltos valen 10, después de 30 viene 40.',
    'compare',
  ),
  numberLesson(
    'pattern',
    'Rutas y posiciones',
    'Saltos que se repiten',
    'Completar y calcular mentalmente saltos regulares.',
    'Busca cuánto cambia el número en cada salto. Si sube 25, vuelve a sumar 25 para continuar.',
    'line',
  ),
  numberLesson(
    'ordinal',
    'Rutas y posiciones',
    'Tu lugar en la fila',
    'Usar ordinales hasta vigésimo en colecciones.',
    'Contar objetos da una cantidad. Decir primero, segundo o tercero indica un lugar. Puedes decir los ordinales en español o en la lengua que hablas en casa.',
  ),
]
