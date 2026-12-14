import type { GenerationContext } from '../../domain/education/generator'
import { boundary, vertexCells } from '../../domain/math/geometry'
import { family, chooseLabel, signed } from './format'
import { field, numeric, task } from './shared'

type Skill =
  | 'unit'
  | 'length'
  | 'mass'
  | 'capacity'
  | 'measure'
  | 'estimate'
  | 'surface'
  | 'fence'
  | 'perimeter'
  | 'tiles'
  | 'compare'
  | 'nonstandard'
  | 'area-perimeter'
  | 'garden'
export function measureTask(skill: Skill, ctx: GenerationContext) {
  const { random: r, level } = ctx
  const w = r.integer(3, level < 2 ? 7 : 12),
    h = r.integer(3, level < 2 ? 6 : 9)
  const cut = r.integer(1, w - 1)
  const rect = vertexCells(w, h),
    irregular = vertexCells(w, h, cut)
  const make = (cells = rect, unit = 'm', editable?: true) => ({
    kind: 'surface' as const,
    cells,
    unit,
    ...(editable ? { editable } : {}),
  })
  const dimensions = [w, h]
  const perimeter = 2 * (w + h),
    area = w * h
  if (skill === 'unit') {
    const contexts = [
      ['el largo de ' + w + ' mesas juntas', 'metro'],
      ['la masa de ' + w + ' bolsas de arroz', 'kilogramo'],
      ['la capacidad de ' + w + ' botellas', 'litro'],
      ['el ancho de ' + w + ' lápices juntos', 'centímetro'],
    ]
    const index = r.integer(0, contexts.length - 1)
    const [item, answer] = contexts[index]!
    return task(
      [w, index],
      '¿Qué unidad es adecuada para medir ' + item + '?',
      answer!,
      [
        'Piensa si se mide longitud, masa o capacidad.',
        'Elige una unidad de ese tipo y de tamaño adecuado.',
      ],
      ['Para ' + item + ' conviene usar el ' + answer + '.'],
      chooseLabel(answer!, ['metro', 'kilogramo', 'litro', 'centímetro'], ctx),
    )
  }
  if (skill === 'length') {
    const factor = r.integer(0, 1) === 0 ? 10 : 100
    const a = r.integer(2, level < 2 ? 12 : 39)
    const b = r.integer(1, factor - 1)
    const unit = factor === 10 ? 'decímetros' : 'centímetros'
    return task(
      [a, b, factor],
      'Una cinta mide ' +
        a +
        ' m con ' +
        b +
        ' ' +
        unit +
        ' adicionales. ¿Cuántos ' +
        unit +
        ' mide en total?',
      String(a * factor + b),
      [
        'Cambia primero los metros a la unidad pedida.',
        'Suma la parte adicional que ya está en esa unidad.',
      ],
      [
        'Cada metro equivale a ' + factor + ' ' + unit + '.',
        a + ' × ' + factor + ' + ' + b + ' = ' + (a * factor + b) + ' ' + unit + '.',
      ],
      numeric(a * factor + b, 'Longitud'),
    )
  }
  if (skill === 'mass' || skill === 'capacity') {
    const whole = r.integer(1, level < 2 ? 9 : 25)
    const portions = r.integer(1, level < 2 ? 9 : 15)
    const halves = r.integer(0, 1) === 0
    const d = halves ? 2 : 4
    const base = skill === 'mass' ? 'kg' : 'L'
    const smaller = skill === 'mass' ? 'g' : 'mL'
    const answer = 1000 * whole + (1000 / d) * portions
    const prompt =
      skill === 'mass'
        ? 'Hay ' + whole + ' kg de semillas y ' + portions + ' bolsas de 1/' + d + ' kg.'
        : 'Hay ' + whole + ' L de agua y ' + portions + ' vasos de 1/' + d + ' L.'
    return task(
      [whole, portions, d],
      prompt + ' ¿Cuántos ' + smaller + ' hay en total?',
      answer + ' ' + smaller,
      [
        'Una unidad completa equivale a mil unidades pequeñas.',
        'Divide mil en ' + d + ' partes iguales antes de sumar.',
      ],
      [
        'Cada 1/' + d + ' ' + base + ' equivale a ' + 1000 / d + ' ' + smaller + '.',
        whole + ' × 1000 + ' + portions + ' × ' + 1000 / d + ' = ' + answer + ' ' + smaller + '.',
      ],
      numeric(answer, 'Cantidad'),
    )
  }
  if (skill === 'measure' || skill === 'estimate') {
    const a = r.integer(110, level < 2 ? 590 : 1590),
      b = r.integer(110, level < 2 ? 590 : 1590)
    const nearest = (v: number) => Math.floor((v + 50) / 100)
    const result = skill === 'measure' ? Math.abs(a - b) : nearest(a + b)
    const prompt =
      skill === 'measure'
        ? 'Dos cuerdas miden ' + a + ' cm y ' + b + ' cm. ¿Cuál es su diferencia en centímetros?'
        : 'Dos tramos de cerca miden ' +
          a +
          ' cm y ' +
          b +
          ' cm. Estima la longitud total en metros redondeando el total al metro más cercano. Con 50 cm, redondea hacia arriba.'
    return task(
      [a, b],
      prompt,
      String(result),
      [
        'Compara las cantidades en la misma unidad.',
        skill === 'measure'
          ? 'Resta al tramo más largo el más corto.'
          : 'Suma los centímetros antes de convertir y redondear.',
      ],
      [
        skill === 'measure'
          ? Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + result + ' cm.'
          : 'Hay ' +
            (a + b) +
            ' cm en total. Entre múltiplos de 100, el más cercano según la regla es ' +
            result * 100 +
            ' cm, o ' +
            result +
            ' m.',
      ],
      numeric(result, skill === 'measure' ? 'Centímetros' : 'Metros aproximados'),
    )
  }
  if (skill === 'surface') {
    const asksArea = r.integer(0, 1) === 1
    return task(
      [...dimensions, Number(asksArea)],
      'En un patio de ' +
        w +
        ' m por ' +
        h +
        ' m, ¿qué debes medir para ' +
        (asksArea ? 'cubrir todo el piso' : 'instalar una cerca alrededor') +
        '?',
      asksArea ? 'La superficie' : 'El contorno',
      [
        'Imagina si vas a rellenar o únicamente recorrer el borde.',
        'El perímetro se mide en m y el área en m².',
      ],
      [
        asksArea
          ? 'Se cubren todas las casillas del interior.'
          : 'Se recorre solo el borde exterior.',
      ],
      chooseLabel(
        asksArea ? 'La superficie' : 'El contorno',
        ['La superficie', 'El contorno', 'La capacidad', 'La masa'],
        ctx,
      ),
      make(),
    )
  }
  if (skill === 'fence' || skill === 'perimeter') {
    const drawn = skill === 'fence' ? rect : irregular
    const result = boundary(drawn)
    return task(
      [...dimensions, skill === 'fence' ? 0 : cut],
      skill === 'fence'
        ? '¿Cuántos metros se necesitan para cercar todo el rectángulo?'
        : 'Cuenta los segmentos de 1 m que tocan el exterior de esta figura. ¿Cuánto mide el perímetro?',
      result + ' m',
      [
        'Empieza en una esquina y sigue todo el contorno.',
        'Cuenta solo lados que tienen un cuadro de un lado y espacio vacío del otro.',
      ],
      [
        skill === 'fence'
          ? w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + perimeter + ' m.'
          : 'Hay ' + result + ' segmentos exteriores de 1 m. El perímetro mide ' + result + ' m.',
      ],
      numeric(result, 'Perímetro en m'),
      make(drawn),
    )
  }
  if (skill === 'tiles' || skill === 'garden' || skill === 'area-perimeter') {
    const chosen = skill === 'tiles' && level >= 2 ? irregular : rect
    if (skill === 'tiles')
      return task(
        [...dimensions, level >= 2 ? cut : 0],
        'Cada cuadrito equivale a 1 m². ¿Qué superficie está cubierta?',
        chosen.length + ' m²',
        [
          'Cuenta las filas completas y los cuadros de la última fila.',
          'Suma solo las casillas de la figura.',
        ],
        ['La figura cubre ' + chosen.length + ' unidades cuadradas.'],
        numeric(chosen.length, 'Área en m²'),
        make(chosen),
      )
    if (skill === 'garden') {
      const beds = r.integer(1, Math.max(2, Math.floor(area / 3)))
      return task(
        [...dimensions, beds],
        'En un jardín de ' +
          w +
          ' m por ' +
          h +
          ' m se reservan ' +
          beds +
          ' m² para plantas. ¿Cuántos metros cuadrados quedan para el paso?',
        area - beds + ' m²',
        [
          'Mide el jardín contando las casillas cuadradas.',
          'Resta las casillas que se reservaron.',
        ],
        [
          w + ' × ' + h + ' = ' + area + ' m².',
          area + ' − ' + beds + ' = ' + (area - beds) + ' m².',
        ],
        numeric(area - beds, 'Superficie de paso en m²'),
        make(),
      )
    }
    return task(
      dimensions,
      'Llena las dos medidas para el rectángulo de ' +
        w +
        ' m por ' +
        h +
        ' m. Usa la retícula para distinguir borde y superficie.',
      perimeter + ' m y ' + area + ' m²',
      ['El borde recorre los cuatro lados.', 'Para el área, cuenta todas las casillas cubiertas.'],
      [
        w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + perimeter + ' m.',
        w + ' filas o columnas de ' + h + ' casillas ocupan ' + area + ' m².',
      ],
      {
        kind: 'procedure',
        fields: [
          field('Perímetro (m)', perimeter, 'Suma solo longitudes del borde.'),
          field('Área (m²)', area, 'Cuenta las unidades cuadradas cubiertas.'),
        ],
      },
      make(rect, 'm', true),
    )
  }
  const other = r.integer(2, 10),
    height = r.integer(2, 7)
  const real = skill === 'nonstandard' ? other * h : other * height
  const answer = signed(area - real)
  return task(
    [w, h, other, height],
    'La figura A tiene ' +
      w +
      ' por ' +
      h +
      ' ' +
      (skill === 'nonstandard' ? 'baldosas iguales' : 'cuadros iguales') +
      '. La figura B tiene ' +
      other +
      ' por ' +
      (skill === 'nonstandard' ? h : height) +
      '. Compara la superficie de A __ B.',
    answer,
    [
      'Usa la misma unidad para comparar ambas superficies.',
      'Cuenta o multiplica las cantidades en filas y columnas.',
    ],
    ['A cubre ' + area + ' unidades y B cubre ' + real + '.', 'Por eso A ' + answer + ' B.'],
    chooseLabel(answer, ['<', '=', '>'], ctx),
    make(rect, skill === 'nonstandard' ? 'baldosa' : 'unidad'),
  )
}
export const measureLessons = family<Skill>(
  'medidas',
  'med',
  'num-groups',
  [
    [
      'Medidas del entorno',
      [
        [
          'unit',
          'La unidad adecuada',
          'Elegir unidades de longitud, masa y capacidad.',
          'Mide longitudes con metro, decímetro o centímetro, masas con kilogramo y capacidades con litro.',
          'P3',
          'prerequisite',
        ],
        [
          'length',
          'De metros a medidas menores',
          'Relacionar metros, decímetros y centímetros.',
          'Un metro contiene diez decímetros o cien centímetros.',
          'P3',
          'reinforcement',
        ],
        [
          'mass',
          'Medios y cuartos de kilo',
          'Calcular la masa de paquetes en medios y cuartos.',
          'Medio kilogramo equivale a 500 g y un cuarto a 250 g.',
          'P3',
          'reinforcement',
        ],
        [
          'capacity',
          'Medios y cuartos de litro',
          'Calcular capacidad con mitades y cuartos.',
          'Un litro contiene mil mililitros. Medio litro contiene 500 mL y un cuarto, 250 mL.',
          'P3',
          'reinforcement',
        ],
        [
          'measure',
          'Compara longitudes',
          'Determinar la diferencia entre dos mediciones.',
          'Compara longitudes en la misma unidad. La diferencia indica cuánto más larga es una.',
          'P3',
          'reinforcement',
        ],
        [
          'estimate',
          'Cerca del metro',
          'Estimar una longitud con un criterio explícito.',
          'Para aproximar una medida al metro más cercano, compara los centímetros que sobran con 50.',
          'P3',
          'reinforcement',
        ],
      ],
    ],
    [
      'Borde y superficie',
      [
        [
          'surface',
          'El borde o lo de adentro',
          'Distinguir contorno y superficie.',
          'Una cerca recorre el contorno; una cubierta ocupa la superficie.',
          'G3',
        ],
        [
          'fence',
          'La cerca del patio',
          'Hallar un perímetro como suma de longitudes.',
          'Suma los cuatro lados para calcular cuánto material se necesita para rodear un rectángulo.',
          'G3',
        ],
        [
          'perimeter',
          'Un contorno irregular',
          'Medir el perímetro de una figura con entrantes.',
          'Sigue el contorno completo y cuenta cada segmento del borde.',
          'G3',
        ],
        [
          'tiles',
          'Cuenta cuadros',
          'Medir área contando unidades cuadradas.',
          'Al medir superficie cuentas casillas cubiertas, no las rayas del borde.',
          'G3',
        ],
        [
          'compare',
          'Compara superficies',
          'Comparar áreas con una retícula común.',
          'Dos formas distintas pueden cubrir la misma cantidad de cuadritos.',
          'G3',
        ],
        [
          'nonstandard',
          'Mide con baldosas',
          'Comparar áreas con unidades no convencionales iguales.',
          'Elige baldosas del mismo tamaño. Llena la superficie sin dejar huecos ni apilar piezas.',
          'G3',
        ],
        [
          'area-perimeter',
          'Cambia el jardín',
          'Explorar cómo cambian área y perímetro con las dimensiones.',
          'Mover un lado puede cambiar ambas medidas. Para un rectángulo, multiplica base por altura para el área y suma todos los lados para el perímetro.',
          'G3',
          'reinforcement',
        ],
        [
          'garden',
          'Espacio para el huerto',
          'Usar áreas para resolver una situación del entorno.',
          'Calcula toda la superficie y descuenta la parte reservada para las plantas.',
          'G3',
        ],
      ],
    ],
  ],
  measureTask,
)
