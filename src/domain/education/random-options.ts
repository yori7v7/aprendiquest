import type { GenerationContext } from './generator'
import type { Option } from './question'
import { shuffle } from './random'

export function shuffledOptions(
  options: readonly Option[],
  answer: string,
  context: GenerationContext,
) {
  const correct = options.find((item) => item.id === answer)
  if (!correct) throw new Error('La respuesta no pertenece a las opciones')
  const ordered = shuffle(
    options.filter((item) => item.id !== answer),
    context.random,
  )
  const position =
    options.length === 4 && context.choicePosition !== undefined
      ? context.choicePosition
      : context.random.integer(0, ordered.length)
  ordered.splice(position, 0, correct)
  return ordered
}
