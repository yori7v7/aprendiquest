export type Point = readonly [number, number]
export type Cell = readonly [number, number]
export type FractionPicture = {
  kind: 'portions'
  portions: readonly { denominator: number; numerator: number }[]
  form: 'barra' | 'círculo' | 'recta' | 'colección'
  label: string
}
export type Price = { id: string; label: string; cents: number }
export type MeasureShape = {
  kind: 'surface'
  cells: readonly Cell[]
  unit: string
  editable?: true
}
export type ComplementModel =
  | FractionPicture
  | { kind: 'decimal-columns'; top: string; bottom: string; sign: '+' | '−' }
  | { kind: 'hundred'; cents: number; label: string }
  | { kind: 'shopping'; products: readonly Price[]; bill: number; wanted: readonly string[] }
  | { kind: 'polygon'; points: readonly Point[]; axes?: true; diagonals?: true }
  | {
      kind: 'solid'
      form: 'cubo' | 'rectangular' | 'triangular'
      focus: 'caras' | 'aristas' | 'vértices'
      sides: number
    }
  | { kind: 'net'; cells: readonly Cell[]; choices?: readonly Cell[] }
  | MeasureShape
  | { kind: 'clock'; minutes: number }
  | { kind: 'timeline'; start: string; end: string; caption: string }
  | {
      kind: 'frequencies'
      title: string
      rows: readonly { label: string; count: number }[]
      view: 'tabla' | 'barras'
      buildLabels?: readonly string[]
    }
