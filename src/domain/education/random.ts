export interface RandomSource {
  integer(min: number, max: number): number
}

export function seeded(seed: string): RandomSource {
  let state = 2166136261
  for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619)
  return {
    integer(min, max) {
      const span = max - min + 1
      if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || span < 1 || span > 2 ** 32)
        throw new RangeError('Intervalo inválido')
      // Mulberry32. Rechaza el resto del intervalo para evitar sesgo de módulo.
      const limit = Math.floor(2 ** 32 / span) * span
      let sample: number
      do {
        state = (state + 0x6d2b79f5) | 0
        let value = Math.imul(state ^ (state >>> 15), state | 1)
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
        sample = (value ^ (value >>> 14)) >>> 0
      } while (sample >= limit)
      return min + (sample % span)
    },
  }
}

export function shuffle<T>(values: readonly T[], random: RandomSource): T[] {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = random.integer(0, i)
    const item = result[i]!
    result[i] = result[j]!
    result[j] = item
  }
  return result
}
