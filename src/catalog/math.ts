import type { Course, Objective } from '../domain/curriculum'

export const course = {
  id: 'mx-04-math',
  grade: 4,
  field: 'science',
  areaId: 'math',
  title: 'Matemáticas',
} as const satisfies Pick<Course, 'id' | 'grade' | 'field' | 'areaId' | 'title'>

function goal(id: string, title: string, content: string, page: number, pdaId: string): Objective {
  return {
    id,
    title,
    role: 'grade',
    references: [{ sourceId: 'sep-f4', grade: course.grade, content, page, pdaId }],
  }
}

export const preview = [
  goal('read-natural', 'Leer y ordenar números de hasta cinco cifras.', 'numbers', 48, 'N1'),
  goal('share', 'Repartir objetos y explicar cuántos sobran.', 'products', 50, 'M2'),
  goal('parts', 'Comparar fracciones con dibujos.', 'numbers', 49, 'F2'),
  goal('surface', 'Medir superficies contando cuadritos.', 'area', 51, 'G3'),
  goal('bars', 'Descubrir qué dato se repite más en una gráfica de barras.', 'data', 51, 'D1'),
]
