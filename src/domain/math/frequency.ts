export interface Frequency {
  label: string
  count: number
}
export function summarizeFrequencies(rows: readonly Frequency[]) {
  if (
    !rows.length ||
    new Set(rows.map((row) => row.label)).size !== rows.length ||
    rows.some(({ count }) => !Number.isSafeInteger(count) || count < 0)
  )
    throw new RangeError('Tabla inválida')
  const max = Math.max(...rows.map((row) => row.count))
  return {
    max,
    total: rows.reduce((sum, row) => sum + row.count, 0),
    modes: max === 0 ? [] : rows.filter((row) => row.count === max).map((row) => row.label),
  }
}
export const barScale = (maximum: number) => {
  const step = maximum > 20 ? 5 : maximum > 10 ? 2 : 1
  return { step, maximum: Math.max(step, Math.ceil(maximum / step) * step) }
}
