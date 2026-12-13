export const dayPattern = /^\d{4}-\d{2}-\d{2}$/
export function isDay(value: unknown): value is string {
  if (typeof value !== 'string' || !dayPattern.test(value)) return false
  const numeric = Date.parse(value + 'T00:00:00Z')
  return Number.isFinite(numeric) && new Date(numeric).toISOString().slice(0, 10) === value
}
export function localDay(time = new Date()) {
  return [time.getFullYear(), time.getMonth() + 1, time.getDate()]
    .map((n, i) => String(n).padStart(i === 0 ? 4 : 2, '0'))
    .join('-')
}
export function lastSevenDays(day: string) {
  const last = Date.parse(day + 'T00:00:00Z')
  return Array.from({ length: 7 }, (_, i) =>
    new Date(last - (6 - i) * 86400000).toISOString().slice(0, 10),
  )
}
