import type { Cell, Point } from '../../domain/education/complement-models'
import type { GenerationContext } from '../../domain/education/generator'
import {
  angle,
  classify,
  diagonalProperties,
  cubeNet,
  fixedHexominoes,
  prismCounts,
  symmetricVertically,
} from '../../domain/math/geometry'
import { shuffle } from '../../domain/education/random'
import { chooseLabel, family, option } from './format'
import { numeric, task } from './shared'

type Skill =
  | 'flat'
  | 'corners'
  | 'angles'
  | 'lines'
  | 'quad'
  | 'rectangle'
  | 'rhombus'
  | 'trapezoid'
  | 'construct'
  | 'diagonal'
  | 'symmetry'
  | 'parts'
  | 'prism'
  | 'triangular'
  | 'net'
  | 'fold'
const category = ['cuadrilátero', 'trapecio', 'paralelogramo', 'rectángulo', 'rombo', 'cuadrado']
let netGroups: { valid: Cell[][]; invalid: Cell[][] } | undefined
function learnedNets() {
  if (netGroups) return netGroups
  const valid: Cell[][] = [],
    invalid: Cell[][] = []
  for (const cells of fixedHexominoes()) (cubeNet(cells) ? valid : invalid).push(cells)
  return (netGroups = { valid, invalid })
}
const neighboring = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const
const cellKey = ([x, y]: Cell) => x + ',' + y
const degrees = (cell: Cell, others: readonly Cell[]) =>
  others.filter(([x, y]) => Math.abs(x - cell[0]) + Math.abs(y - cell[1]) === 1).length
const cubeParts = ['caras', 'aristas', 'vértices'] as const
export function geometryTask(skill: Skill, ctx: GenerationContext) {
  const { random: r, level } = ctx
  const w = r.integer(3, level < 2 ? 9 : 12),
    h = r.integer(2, level < 2 ? 7 : 9)
  const s = r.integer(1, w - 1),
    type = r.integer(0, 5)
  const square: Point[] = [
    [0, 0],
    [w, 0],
    [w, w],
    [0, w],
  ]
  const rect: Point[] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ]
  const diamond: Point[] = [
    [0, h],
    [w, 0],
    [w * 2, h],
    [w, h * 2],
  ]
  const para: Point[] = [
    [0, 0],
    [w, 0],
    [w + s, h],
    [s, h],
  ]
  const trap: Point[] = [
    [0, 0],
    [w, 0],
    [w - s, h],
    [0, h],
  ]
  const other: Point[] = [
    [0, 0],
    [w, 0],
    [w + 1, h],
    [0, h + 1],
  ]
  const shapes = [square, rect, diamond, para, trap, other]
  const model = (points: readonly Point[]) => ({
    kind: 'polygon' as const,
    points,
    axes: true as const,
  })
  if (skill === 'fold') {
    const { valid } = learnedNets()
    const cells = valid[r.integer(0, valid.length - 1)]!.map(([x, y]): Cell => [x + 1, y + 1])
    const leaves = cells.filter((cell) => degrees(cell, cells) === 1)
    const removed = leaves[r.integer(0, leaves.length - 1)]!
    const partial = cells.filter((cell) => cell !== removed)
    const taken = new Set(partial.map(cellKey))
    const candidates = new Map<string, Cell>()
    for (const [x, y] of partial)
      for (const [dx, dy] of neighboring) {
        const candidate: Cell = [x + dx, y + dy],
          key = cellKey(candidate)
        if (!taken.has(key) && !cubeNet([...partial, candidate])) candidates.set(key, candidate)
      }
    const choices = [removed, ...shuffle([...candidates.values()], r).slice(0, 3)]
    const labels = choices.map(([x, y]) => 'Columna ' + (x + 1) + ', fila ' + (y + 1))
    return task(
      [...partial.flat(), ...removed],
      '¿Dónde puedes colocar el sexto cuadrado para completar una red válida del cubo?',
      labels[0]!,
      [
        'El cuadrado nuevo debe tocar un lado de la red original.',
        'Imagina qué cara falta al doblar las otras cinco.',
      ],
      [labels[0] + ' permite cerrar el cubo sin superponer caras.'],
      chooseLabel(labels[0]!, labels, ctx),
      { kind: 'net', cells: partial, choices },
    )
  }
  if (skill === 'net') {
    const { valid, invalid } = learnedNets()
    const good = r.integer(0, 1) === 1
    const candidates = good ? valid : invalid
    const cells = candidates[r.integer(0, candidates.length - 1)]!
    const conclusion = good
      ? 'Al plegar por las aristas compartidas, cada cuadrado tiene una dirección distinta.'
      : 'Al plegar por las aristas compartidas, al menos dos cuadrados se superponen o el plegado es incompatible.'
    return task(
      cells.flat(),
      '¿Esta red de seis cuadrados forma un cubo?',
      good ? 'Sí' : 'No',
      [
        'Elige una cara como base.',
        'Imagina las caras vecinas levantadas a 90°. Comprueba si dos intentan ocupar el mismo lugar.',
      ],
      ['Un cubo necesita seis caras con orientaciones distintas.', conclusion],
      { kind: 'boolean', expected: good },
      { kind: 'net', cells },
    )
  }
  if (skill === 'flat' || skill === 'parts' || skill === 'prism' || skill === 'triangular') {
    const sides =
      skill === 'triangular' ? 3 : r.integer(3, skill === 'flat' ? 9 : level < 2 ? 6 : 9)
    const focus = cubeParts[r.integer(0, 2)]!
    const v = prismCounts(sides)
    const diagram = {
      kind: 'solid' as const,
      form:
        sides === 3
          ? ('triangular' as const)
          : sides === 4 && type % 2
            ? ('cubo' as const)
            : ('rectangular' as const),
      focus,
      sides,
    }
    const physical = 'Un prisma con base de ' + sides + ' lados'
    if (skill === 'flat') {
      const asksBody = type % 2 === 0
      return task(
        [sides, Number(asksBody)],
        'Una base de ' +
          sides +
          ' lados es plana. Dos bases iguales, unidas por caras laterales, forman un prisma. ' +
          (asksBody ? '¿Cuál de los dos tiene volumen?' : '¿Cuál es una figura plana?'),
        asksBody ? 'El prisma' : 'La base',
        ['Una figura plana solo ocupa superficie.', 'Busca el objeto que tiene profundidad.'],
        ['El prisma tiene dos bases y caras laterales. La base sola es una figura plana.'],
        chooseLabel(
          asksBody ? 'El prisma' : 'La base',
          ['La base', 'El prisma', 'Los dos', 'Ninguno'],
          ctx,
        ),
        diagram,
      )
    }
    if (skill === 'triangular') {
      const m = r.integer(4, 13)
      const delta = prismCounts(m)[focus] - v[focus]
      return task(
        [sides, m, cubeParts.indexOf(focus)],
        'Compara un prisma triangular con otro de base de ' +
          m +
          ' lados. ¿Cuántos elementos más de tipo «' +
          focus +
          '» tiene el segundo?',
        String(delta),
        ['Cuenta los elementos por cada base.', 'Compara las cantidades totales de ambos prismas.'],
        [
          'El prisma triangular tiene ' + v[focus] + ' ' + focus + '.',
          'El otro prisma tiene ' +
            prismCounts(m)[focus] +
            ' ' +
            focus +
            '. La diferencia es ' +
            delta +
            '.',
        ],
        numeric(delta, 'Diferencia'),
        diagram,
      )
    }
    if (skill === 'prism') {
      return task(
        [sides, cubeParts.indexOf(focus)],
        physical +
          ' tiene ' +
          v[focus] +
          ' ' +
          focus +
          '. ¿Cuántos lados tiene cada base de ese prisma?',
        String(sides),
        [
          'Un prisma tiene dos bases iguales y caras laterales.',
          'Usa la relación entre las bases y el elemento contado.',
        ],
        [
          focus === 'caras'
            ? 'Quita 2 bases del total de caras.'
            : focus === 'aristas'
              ? 'Por cada lado de la base hay tres aristas en el prisma.'
              : 'Cada base contiene la mitad de los vértices.',
          'La base tiene ' + sides + ' lados.',
        ],
        numeric(sides, 'Lados por base'),
      )
    }
    return task(
      [sides, cubeParts.indexOf(focus)],
      physical + ' es recto. ¿Cuántos elementos de tipo «' + focus + '» tiene en total?',
      String(v[focus]),
      [
        'Empieza contando en las dos bases.',
        'Agrega los elementos de los lados cuando corresponda.',
      ],
      [
        'Hay dos bases de ' + sides + ' lados.',
        'Caras: ' + v.caras + '; aristas: ' + v.aristas + '; vértices: ' + v.vértices + '.',
      ],
      numeric(v[focus], 'Total'),
      diagram,
    )
  }
  if (skill === 'diagonal' && level >= 2) {
    const points = shapes[type % 4]!
    const diagonals = diagonalProperties(points)
    const labels = [
      'Tienen la misma longitud',
      'Son perpendiculares',
      'Cumplen ambas propiedades',
      'No cumplen ninguna',
    ]
    const answer =
      labels[diagonals.equal ? (diagonals.perpendicular ? 2 : 0) : diagonals.perpendicular ? 1 : 3]!
    const categories = classify(points).filter(
      (label) => label !== 'cuadrilátero' && label !== 'paralelogramo',
    )
    return task(
      points.flat(),
      'Observa las diagonales punteadas de este paralelogramo. ¿Qué propiedades ayudan a clasificarlo?',
      answer,
      [
        'Compara las dos distancias de esquina a esquina.',
        'Observa si se cortan formando un ángulo recto.',
      ],
      [
        answer + '.',
        categories.length
          ? 'La figura también se clasifica como ' + categories.join(', ') + '.'
          : 'La figura es un paralelogramo oblicuo sin lados de igual longitud.',
      ],
      chooseLabel(answer, labels, ctx),
      { ...model(points), diagonals: true },
    )
  }
  if (skill === 'corners' || skill === 'diagonal') {
    const count = r.integer(3, 8)
    const a = r.integer(1, count - 1),
      b = r.integer(0, count - 1)
    const effective = b === a ? (b + 1) % count : b
    const adjacent = Math.abs(a - effective) === 1 || Math.abs(a - effective) === count - 1
    const points = regularOutline(count)
    if (skill === 'corners') {
      const length = r.integer(2, 7)
      return task(
        [count, length],
        'Cada uno de los ' +
          count +
          ' lados une dos vértices. Si se dibujan ' +
          length +
          ' figuras iguales sin que se toquen, ¿cuántos vértices hay en total?',
        String(count * length),
        ['Los vértices están donde se encuentran dos lados.', 'Cuenta primero en una sola figura.'],
        [
          'Cada figura tiene ' + count + ' vértices.',
          count + ' × ' + length + ' = ' + count * length + '.',
        ],
        numeric(count * length, 'Vértices'),
        model(points),
      )
    }
    return task(
      [count, a, effective],
      'En el contorno, los vértices se numeran desde 1 en orden. ¿El segmento entre ' +
        (a + 1) +
        ' y ' +
        (effective + 1) +
        ' es una diagonal?',
      adjacent ? 'No' : 'Sí',
      [
        'Una diagonal une vértices que no son vecinos.',
        'El último vértice y el primero también son vecinos.',
      ],
      [
        adjacent
          ? 'Los extremos son vecinos y el segmento es un lado.'
          : 'Los extremos no son vecinos, así que el segmento es una diagonal.',
      ],
      { kind: 'boolean', expected: !adjacent },
      model(points),
    )
  }
  if (skill === 'angles' || skill === 'lines') {
    const points = [
      [-w, 0],
      [0, 0],
      [r.integer(-w, w), h],
    ] as const
    const result = angle(...points)
    return task(
      [w, points[2][0], h],
      skill === 'angles'
        ? '¿Cómo es el ángulo en el punto 2?'
        : 'Fíjate en los segmentos que llegan al punto 2. ¿Se cruzan perpendicularmente?',
      skill === 'angles' ? result : result === 'recto' ? 'Sí' : 'No',
      [
        'Un ángulo recto se parece a una esquina de una hoja cuadrada.',
        'Compara la abertura con esa esquina.',
      ],
      [
        'La abertura en el punto 2 es ' +
          (result === 'agudo' ? 'menor que' : result === 'obtuso' ? 'mayor que' : 'igual a') +
          ' un ángulo recto.',
      ],
      skill === 'angles'
        ? chooseLabel(result, ['recto', 'agudo', 'obtuso'], ctx)
        : { kind: 'boolean', expected: result === 'recto' },
      model(points),
    )
  }
  if (skill === 'construct') {
    const target: Point = [w, h]
    const choices = [target, [w - 1, h], [w, h + 1], [w + 1, h - 1]] as const
    const names = choices.map(([x, y]) => '(' + x + ', ' + y + ')')
    return task(
      [w, h],
      'Elige el cuarto vértice que construye un rectángulo junto con (0, 0), (' +
        w +
        ', 0) y (0, ' +
        h +
        ').',
      names[0]!,
      [
        'Los lados opuestos van en la misma dirección.',
        'El punto faltante debe estar a la vez en la fila ' + h + ' y la columna ' + w + '.',
      ],
      [
        'La esquina faltante queda en ' + names[0] + '.',
        'Une cada par de vértices vecinos para completar el rectángulo.',
      ],
      chooseLabel(names[0]!, names, ctx),
      model([
        [w, 0],
        [0, 0],
        [0, h],
      ]),
    )
  }
  if (skill === 'symmetry') {
    const figure = type % 2 === 0 ? square : para
    const symmetry = symmetricVertically(figure, w)
    return task(
      [w, h, s, type % 2],
      '¿La recta vertical que pasa por x = ' + w / 2 + ' divide esta figura en reflejos iguales?',
      symmetry ? 'Sí' : 'No',
      [
        'Imagina que doblas la figura sobre el eje vertical.',
        'Busca el reflejo de cada vértice a la misma distancia del eje.',
      ],
      [
        symmetry
          ? 'Todos los vértices tienen reflejo sobre la recta.'
          : 'Al menos un vértice queda sin pareja a la misma distancia.',
      ],
      { kind: 'boolean', expected: symmetry },
      model(figure),
    )
  }
  const points =
    skill === 'rectangle'
      ? shapes[[0, 1, 5][type % 3]!]!
      : skill === 'rhombus'
        ? shapes[[0, 2, 3][type % 3]!]!
        : skill === 'trapezoid'
          ? shapes[[3, 4, 5][type % 3]!]!
          : shapes[type]!
  const labels = classify(points)
  const question =
    skill === 'rectangle'
      ? 'Marca todas las categorías que describen la figura. Recuerda que un cuadrado tiene cuatro ángulos rectos.'
      : skill === 'rhombus'
        ? 'Marca las categorías de la figura. Un rombo tiene cuatro lados iguales.'
        : skill === 'trapezoid'
          ? 'Clasifica la figura. Llamamos trapecio al cuadrilátero con exactamente un par de lados paralelos.'
          : 'Marca todas las categorías que describen este cuadrilátero.'
  return task(
    points.flat(),
    question,
    labels.join(', '),
    [
      'Cuenta los pares de lados paralelos.',
      'Revisa si los lados tienen la misma longitud y cómo son sus ángulos.',
    ],
    [
      'La figura pertenece a: ' + labels.join(', ') + '.',
      'Puede cumplir varias definiciones al mismo tiempo.',
    ],
    { kind: 'select', items: shuffle(category.map(option), r), expected: labels },
    model(points),
  )
}

function regularOutline(count: number): Point[] {
  const surrounding: Point[] = [
    [3, 0],
    [6, 0],
    [9, 3],
    [9, 6],
    [6, 9],
    [3, 9],
    [0, 6],
    [0, 3],
  ]
  return Array.from({ length: count }, (_, i) => surrounding[Math.floor((i * 8) / count)]!)
}
export const geometryLessons = family<Skill>(
  'geometria',
  'geo',
  'num-line',
  [
    [
      'Figuras en la retícula',
      [
        [
          'flat',
          'Planos y cuerpos',
          'Distinguir la figura de una base y un cuerpo.',
          'Una base es plana. Un prisma tiene dos bases iguales y caras que las unen.',
          'G1',
          'prerequisite',
        ],
        [
          'corners',
          'De vértice a vértice',
          'Identificar vértices como encuentros de lados.',
          'Puedes señalar cada vértice recorriendo el contorno una sola vez.',
          'G2',
        ],
        [
          'angles',
          'Abre el ángulo',
          'Comparar la abertura de ángulos con una esquina recta.',
          'Un ángulo de abertura menor que una esquina recta es agudo. Una mayor es obtusa en estas figuras.',
          'G2',
        ],
        [
          'lines',
          'Encuentra líneas perpendiculares',
          'Reconocer cruces en ángulo recto.',
          'Dos líneas perpendiculares se cruzan formando un ángulo recto. Las paralelas conservan su separación.',
          'G2',
          'reinforcement',
        ],
        [
          'quad',
          'Familias de cuatro lados',
          'Clasificar cuadriláteros por sus propiedades.',
          'Un mismo cuadrilátero puede pertenecer a varias familias. Examina los lados y los ángulos.',
          'G2',
        ],
        [
          'rectangle',
          'Rectángulos y cuadrados',
          'Relacionar cuatro ángulos rectos con dos categorías compatibles.',
          'Todo cuadrado tiene cuatro ángulos rectos, por lo que también es rectángulo.',
          'G2',
        ],
        [
          'rhombus',
          'Rombos y paralelogramos',
          'Clasificar según igualdad de lados y paralelismo.',
          'Un rombo tiene los cuatro lados iguales y es un paralelogramo. Un cuadrado también cumple esas condiciones.',
          'G2',
        ],
        [
          'trapezoid',
          'Un par paralelo',
          'Reconocer trapecios con la convención de exactamente un par.',
          'Aquí, trapecio significa exactamente un par de lados opuestos paralelos.',
          'G2',
        ],
        [
          'construct',
          'Completa el rectángulo',
          'Construir un rectángulo al ubicar el vértice que falta.',
          'En la retícula, dos lados horizontales y dos verticales pueden cerrar un rectángulo.',
          'G2',
        ],
        [
          'diagonal',
          'Cruza sin usar un lado',
          'Identificar diagonales y comparar sus propiedades para clasificar.',
          'Una diagonal une vértices no consecutivos. En un paralelogramo, diagonales iguales señalan un rectángulo; diagonales perpendiculares señalan un rombo.',
          'G2',
        ],
        [
          'symmetry',
          'Reflejo en la retícula',
          'Comprobar simetría respecto a un eje vertical.',
          'Al doblar por un eje de simetría, los puntos a cada lado coinciden.',
          'G2',
          'reinforcement',
        ],
      ],
    ],
    [
      'Prismas y plegado',
      [
        [
          'parts',
          'Caras, aristas y vértices',
          'Contar los elementos de un prisma recto.',
          'Una cara es una superficie plana. Dos caras se unen en una arista y varias aristas se encuentran en un vértice.',
          'G1',
        ],
        [
          'prism',
          'De un prisma a su base',
          'Relacionar los elementos del prisma con su base.',
          'Con dos bases iguales, hay dos veces tantos vértices como vértices en una sola base.',
          'G1',
        ],
        [
          'triangular',
          'Prismas de bases diferentes',
          'Comparar elementos de un prisma triangular y otro prisma.',
          'Cada lado de una base añade una cara lateral, dos aristas de base y una arista lateral.',
          'G1',
        ],
        [
          'net',
          'Seis cuadrados unidos',
          'Reconocer desarrollos planos que forman un cubo.',
          'Un cubo tiene seis caras cuadradas. Al plegar una red, ninguna cara debe ocupar el mismo lugar que otra.',
          'G1',
        ],
        [
          'fold',
          'Agrega la cara que falta',
          'Completar una red colocando el sexto cuadrado.',
          'Elige una base; sigue cómo quedan orientadas las caras vecinas tras cada doblez.',
          'G1',
        ],
      ],
    ],
  ],
  geometryTask,
)
