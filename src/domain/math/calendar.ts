export type CivilDate = readonly [year: number, month: number, day: number]
export const isLeap = (year: number) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
export function monthLength(year: number, month: number) {
  if (
    !Number.isInteger(year) ||
    year < 1 ||
    year > 9999 ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  )
    throw new RangeError('Fecha fuera del intervalo')
  return month === 2 ? 28 + Number(isLeap(year)) : [4, 6, 9, 11].includes(month) ? 30 : 31
}
export function plusDays([year, month, day]: CivilDate, delta: number): CivilDate {
  if (
    !Number.isInteger(delta) ||
    delta < 0 ||
    delta > 3660 ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > monthLength(year, month)
  )
    throw new RangeError('Fecha o intervalo inválidos')
  let count = day + delta
  while (count > monthLength(year, month)) {
    count -= monthLength(year, month)
    if (month === 12) {
      month = 1
      year++
    } else month++
  }
  return [year, month, count]
}
export const clockText = (minutes: number) => {
  const day = ((minutes % 1440) + 1440) % 1440
  return String(Math.floor(day / 60)).padStart(2, '0') + ':' + String(day % 60).padStart(2, '0')
}
export const clockAngles = (minutes: number) => ({
  hour: (minutes % 720) / 2,
  minute: (minutes % 60) * 6,
})
export const elapsed = (start: number, end: number, nextDay: boolean) => {
  const result = end - start + (nextDay ? 1440 : 0)
  if (![start, end].every((t) => Number.isInteger(t) && t >= 0 && t < 1440) || result < 0)
    throw new RangeError('Horario inválido')
  return result
}
export const monthName = (index: number) =>
  [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ][index - 1]
export const dateText = ([year, month, day]: CivilDate) =>
  day + ' de ' + monthName(month) + ' de ' + year
