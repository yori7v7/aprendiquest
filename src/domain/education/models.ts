import type { ComplementModel } from './complement-models'

export type Model =
  | ComplementModel
  | { kind: 'place'; digits: readonly number[] }
  | { kind: 'line'; marks: readonly number[]; target: number }
  | { kind: 'array'; rows: number; columns: number }
  | { kind: 'groups'; groups: readonly number[]; label: string }
  | { kind: 'columns'; top: number; bottom: number; sign: '+' | '−' | '×' }
  | { kind: 'division'; dividend: number; divisor: number }
