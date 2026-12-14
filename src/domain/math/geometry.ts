import type { Cell, Point } from '../education/complement-models'

const vector = (a: Point, b: Point): Point => [b[0] - a[0], b[1] - a[1]]
const cross = ([a, b]: Point, [c, d]: Point) => a * d - b * c
const dot = ([a, b]: Point, [c, d]: Point) => a * c + b * d

export function classify(points: readonly Point[]) {
  if (points.length !== 4) return []
  const edges = points.map((point, i) => vector(point, points[(i + 1) % 4]!))
  const [a, b, c, d] = edges as [Point, Point, Point, Point]
  const corners = edges.map((edge, i) => cross(edge, edges[(i + 1) % 4]!))
  if (!corners.every((n) => n > 0) && !corners.every((n) => n < 0)) return []
  const opposite = Number(cross(a, c) === 0) + Number(cross(b, d) === 0)
  const rectangle = opposite === 2 && dot(a, b) === 0
  const rhombus = opposite === 2 && dot(a, a) === dot(b, b)
  return [
    'cuadrilátero',
    ...(opposite === 1 ? ['trapecio'] : []),
    ...(opposite === 2 ? ['paralelogramo'] : []),
    ...(rectangle ? ['rectángulo'] : []),
    ...(rhombus ? ['rombo'] : []),
    ...(rectangle && rhombus ? ['cuadrado'] : []),
  ]
}

export const angle = (a: Point, b: Point, c: Point) => {
  const product = dot(vector(b, a), vector(b, c))
  return product === 0 ? 'recto' : product > 0 ? 'agudo' : 'obtuso'
}
export function symmetricVertically(points: readonly Point[], twiceAxis: number) {
  return points.every(([x, y]) => points.some(([a, b]) => a === twiceAxis - x && b === y))
}
export const prismCounts = (sides: number) => {
  if (!Number.isInteger(sides) || sides < 3)
    throw new RangeError('Un prisma necesita base poligonal')
  return { caras: sides + 2, aristas: sides * 3, vértices: sides * 2 }
}

type Vector = readonly [number, number, number]
type Face = readonly [Vector, Vector, Vector]
const negate = ([x, y, z]: Vector): Vector => [-x, -y, -z]
const directions = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const
const coordinate = ([x, y]: Cell) => x + ',' + y
function fold([right, up, normal]: Face, direction: number): Face {
  switch (direction) {
    case 0:
      return [negate(normal), up, right]
    case 1:
      return [normal, up, negate(right)]
    case 2:
      return [right, negate(normal), up]
    default:
      return [right, normal, negate(up)]
  }
}
/** Asigna normales ortogonales al plegar cada arista. Una red válida ocupa las seis caras. */
export function cubeNet(cells: readonly Cell[]) {
  const keys = new Set(cells.map(coordinate))
  if (
    cells.length !== 6 ||
    keys.size !== 6 ||
    cells.some((cell) => cell.some((n) => !Number.isSafeInteger(n)))
  )
    return false
  const root = cells[0]!
  const found = new Map<string, Face>([
    [
      coordinate(root),
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
    ],
  ])
  const queue: Cell[] = [root]
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i]!
    const face = found.get(coordinate(cell))!
    for (const [direction, [dx, dy]] of directions.entries()) {
      const next: Cell = [cell[0] + dx, cell[1] + dy]
      const key = coordinate(next)
      if (!keys.has(key)) continue
      const orientation = fold(face, direction)
      const old = found.get(key)
      if (old && old.toString() !== orientation.toString()) return false
      if (!old) {
        found.set(key, orientation)
        queue.push(next)
      }
    }
  }
  return (
    found.size === 6 && new Set([...found.values()].map((face) => face[2].toString())).size === 6
  )
}

export function normalizeCells(cells: readonly Cell[]): Cell[] {
  const left = Math.min(...cells.map(([x]) => x)),
    top = Math.min(...cells.map(([, y]) => y))
  return cells.map(([x, y]): Cell => [x - left, y - top]).sort(([x, y], [a, b]) => x - a || y - b)
}
export function fixedHexominoes() {
  let shapes: Cell[][] = [[[0, 0]]]
  for (let length = 1; length < 6; length++) {
    const next = new Map<string, Cell[]>()
    for (const cells of shapes) {
      const keys = new Set(cells.map(coordinate))
      for (const [x, y] of cells)
        for (const [dx, dy] of directions) {
          const added: Cell = [x + dx, y + dy]
          if (keys.has(coordinate(added))) continue
          const item = normalizeCells([...cells, added])
          next.set(item.toString(), item)
        }
    }
    shapes = [...next.values()]
  }
  return shapes
}
export function vertexCells(width: number, height: number, cut = 0): Cell[] {
  return Array.from({ length: width * height }, (_, i): Cell => [
    i % width,
    Math.floor(i / width),
  ]).filter(([x, y]) => y < height - 1 || x < width - cut)
}
export function boundary(cells: readonly Cell[]) {
  const keys = new Set(cells.map(coordinate))
  return cells.reduce(
    (p, [x, y]) =>
      p + directions.filter(([dx, dy]) => !keys.has(coordinate([x + dx, y + dy]))).length,
    0,
  )
}

export function diagonalProperties(points: readonly Point[]) {
  if (points.length !== 4) throw new RangeError('Se requiere un cuadrilátero')
  const a = vector(points[0]!, points[2]!),
    b = vector(points[1]!, points[3]!)
  return { equal: dot(a, a) === dot(b, b), perpendicular: dot(a, b) === 0 }
}
