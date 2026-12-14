import type { Course, Objective, World } from '../domain/curriculum'

export const course = {
  id: 'mx-04-math',
  grade: 4,
  field: 'science',
  areaId: 'math',
  title: 'Matemáticas',
} as const satisfies Pick<Course, 'id' | 'grade' | 'field' | 'areaId' | 'title'>

const matrix = {
  N1: ['numbers', 48],
  N2: ['numbers', 48],
  N3: ['numbers', 48],
  F1: ['numbers', 48],
  F2: ['numbers', 49],
  S1: ['addition', 49],
  S2: ['addition', 49],
  S3: ['addition', 49],
  M1: ['products', 50],
  M2: ['products', 50],
  M3: ['products', 50],
  G1: ['solids', 50],
  G2: ['shapes', 50],
  G3: ['area', 51],
  T1: ['time', 51],
  D1: ['data', 51],
} as const
function goal(
  id: string,
  title: string,
  ...links: [keyof typeof matrix, ...(keyof typeof matrix)[]]
): Objective {
  return {
    id,
    title,
    role: links.length > 1 ? 'integration' : 'grade',
    references: links.map((pdaId) => {
      const [content, page] = matrix[pdaId]
      return { sourceId: 'sep-f4', grade: course.grade, content, page, pdaId }
    }),
  }
}

export interface Destination extends Pick<World, 'id' | 'title'> {
  description: string
  objectives: readonly Objective[]
  clue: string
  availability: 'planned' | 'available' | 'locked'
}
export const worlds = [
  {
    id: 'numeros',
    title: 'Reino de los números',
    description: 'Recorre las torres del reino y descubre cuánto vale cada cifra.',
    clue: 'En la torre 12 345, el 2 vale dos mil. ¿Qué pasa si lo cambias de lugar?',
    availability: 'available',
    objectives: [
      goal('read-natural', 'Leer y ordenar números de hasta cinco cifras.', 'N1'),
      goal('place', 'Descubrir patrones al contar hacia adelante y hacia atrás.', 'N1'),
      goal('digit-value', 'Identificar cuánto vale una cifra según su posición.', 'N1'),
      goal('ordinal', 'Usar los números ordinales del primero al vigésimo.', 'N2'),
    ],
  },
  {
    id: 'sumas',
    title: 'Bosque de las sumas',
    description: 'Junta las semillas de distintos árboles para saber cuántas hay en el bosque.',
    clue: 'Si juntas diez semillas sueltas, puedes hacer una bolsita de una decena.',
    availability: 'available',
    objectives: [
      goal('add', 'Sumar números de hasta cuatro cifras.', 'S1'),
      goal('carry', 'Agrupar unidades, decenas y centenas al sumar.', 'S1'),
    ],
  },
  {
    id: 'restas',
    title: 'Montaña de las restas',
    description: 'Sigue el sendero y descubre cuánto falta para llegar a la cima.',
    clue: 'Puedes comprobar una resta sumando lo que quitaste a lo que quedó.',
    availability: 'available',
    objectives: [
      goal('subtract', 'Resolver restas con números de hasta cuatro cifras.', 'S1'),
      goal('check', 'Comprobar una diferencia con una suma.', 'S1'),
    ],
  },
  {
    id: 'multiplicacion',
    title: 'Ciudad multiplicadora',
    description: 'Cuenta las ventanas de los edificios sin tener que ir una por una.',
    clue: 'Las filas y las columnas de una ventana te ayudan a ver una multiplicación.',
    availability: 'available',
    objectives: [
      goal('times', 'Multiplicar números de hasta tres cifras por otros de hasta dos.', 'M1'),
      goal('double', 'Calcular el doble y el triple de números de dos cifras.', 'M3'),
    ],
  },
  {
    id: 'divisiones',
    title: 'Isla de las divisiones',
    description: 'Organiza un reparto justo de cocos entre los barcos de la isla.',
    clue: 'El residuo te dice qué sobra después de formar grupos iguales.',
    availability: 'available',
    objectives: [
      goal('share', 'Repartir objetos y explicar cuántos sobran.', 'M2'),
      goal(
        'divide',
        'Dividir números de hasta tres cifras entre números de una o dos cifras.',
        'M2',
      ),
      goal('half', 'Encontrar la mitad de un número par de dos cifras.', 'M3'),
    ],
  },
  {
    id: 'fracciones',
    title: 'Planeta de las fracciones',
    description: 'Viaja por los anillos del planeta y descubre cómo las partes forman un todo.',
    clue: 'Para comparar dos porciones, fíjate primero en que los enteros tengan el mismo tamaño.',
    availability: 'available',
    objectives: [
      goal('whole', 'Reconstruir el entero a partir de una de sus partes.', 'F1'),
      goal('model-fraction', 'Representar fracciones con partes iguales de un entero.', 'F1'),
      goal('parts', 'Comparar fracciones con dibujos.', 'F2'),
      goal('combine', 'Sumar y restar fracciones usando equivalencias.', 'S3'),
    ],
  },
  {
    id: 'decimales',
    title: 'Mercado decimal',
    description: 'Recorre los puestos y descubre la relación entre los pesos y los centavos.',
    clue: 'Un centavo es una de cien partes iguales de un peso.',
    availability: 'available',
    objectives: [
      goal('prices', 'Leer y comparar precios hasta los centésimos.', 'N3'),
      goal('compare-decimal', 'Comparar decimales hasta los centésimos.', 'N3'),
      goal('change', 'Sumar compras y calcular el cambio.', 'S2'),
    ],
  },
  {
    id: 'geometria',
    title: 'Castillo geométrico',
    description: 'Busca figuras y cuerpos geométricos en las torres y los pasadizos.',
    clue: 'Una caja abierta puede mostrarte todas las caras de un prisma a la vez.',
    availability: 'available',
    objectives: [
      goal('prisms', 'Reconocer caras, vértices y aristas de los prismas.', 'G1'),
      goal('quads', 'Clasificar cuadriláteros por sus lados, ángulos y diagonales.', 'G2'),
    ],
  },
  {
    id: 'medidas',
    title: 'Laboratorio de medidas',
    description: 'Diseña un huerto y calcula cuánto espacio ocupa cada planta.',
    clue: 'La cerca rodea el huerto. La tierra que hay dentro cubre su superficie.',
    availability: 'available',
    objectives: [
      goal('border', 'Calcular el perímetro sumando las longitudes de los lados.', 'G3'),
      goal('surface', 'Medir superficies contando cuadritos.', 'G3'),
    ],
  },
  {
    id: 'tiempo',
    title: 'Viajeros del tiempo',
    description: 'Pon en marcha el gran reloj y descubre cuánto dura cada viaje.',
    clue: 'Dos vueltas de la manecilla de los segundos duran dos minutos.',
    availability: 'available',
    objectives: [
      goal('duration', 'Relacionar días, horas, minutos y segundos.', 'T1'),
      goal('period', 'Reconocer periodos como la quincena y el siglo.', 'T1'),
    ],
  },
  {
    id: 'datos',
    title: 'Detectives de datos',
    description: 'Usa tu lupa para encontrar pistas escondidas en tablas y gráficas.',
    clue: 'La altura de cada barra cuenta una historia. Revisa qué mide la escala.',
    availability: 'available',
    objectives: [
      goal('table', 'Interpretar tablas de frecuencias.', 'D1'),
      goal('bars', 'Descubrir qué dato se repite más en una gráfica de barras.', 'D1'),
    ],
  },
  {
    id: 'aventura',
    title: 'La gran aventura matemática',
    description: 'Une lo que aprendiste en varios mundos para organizar una cosecha.',
    clue: 'Un problema grande se vuelve más sencillo si lo divides en pasos.',
    availability: 'available',
    objectives: [
      goal('garden', 'Planear el espacio y calcular cuántas plantas caben.', 'G3', 'S1'),
      goal('harvest', 'Repartir la cosecha y comparar los resultados en una gráfica.', 'M2', 'D1'),
    ],
  },
] as const satisfies readonly Destination[]

export type WorldId = (typeof worlds)[number]['id']
export const preview = worlds
  .flatMap((world) => world.objectives)
  .filter((goal) => ['read-natural', 'share', 'parts', 'surface', 'bars'].includes(goal.id))
