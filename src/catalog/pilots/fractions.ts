import type { ActivityDefinition } from '../../domain/education/generator'
import { fraction, gcd } from '../../domain/math/exact'

export const visual: ActivityDefinition = {
  id: 'fracciones-visuales',
  version: '1',
  title: 'Colorea el planeta',
  objectiveId: 'model-fraction',
  objective: 'Representar una fracción eligiendo partes iguales de un entero.',
  build({ level, random }) {
    const eligible = level === 0 ? [3, 5, 6] : level === 1 ? [3, 5, 6, 9] : [3, 5, 6, 9, 10]
    const d = eligible[random.integer(0, eligible.length - 1)]!
    const n = random.integer(1, d - 1)
    return {
      operands: [n, d],
      prompt: 'Marca ' + n + '/' + d + ' del rectángulo. Puedes elegir cualquier parte.',
      hints: [
        'El número de abajo dice en cuántas partes iguales se divide la tira.',
        'El número de arriba dice cuántas de esas partes debes marcar.',
      ],
      solution: [
        'El rectángulo completo tiene ' + d + ' partes iguales. Cada una vale 1/' + d + '.',
        'Elige ' + n + ' partes para representar ' + n + '/' + d + '.',
      ],
      answerLabel: n + ' de ' + d + ' partes',
      response: { kind: 'visual', parts: d, target: n },
    }
  },
}

export const fractions: ActivityDefinition = {
  id: 'equivalencias',
  version: '1',
  title: 'Fracciones que valen lo mismo',
  objectiveId: 'parts',
  objective: 'Encontrar una fracción equivalente agrupando partes iguales.',
  build({ level, random }) {
    const simplify = level >= 3
    const reducible = ([6, 9, 10] as const).flatMap((d) =>
      Array.from({ length: d - 1 }, (_, i) => [i + 1, d] as const).filter(
        ([n, d]) => gcd(BigInt(n), BigInt(d)) > 1n,
      ),
    )
    const eligible = simplify
      ? reducible
      : ([...reducible, [1, 3], [2, 3], [1, 5], [2, 5], [3, 5], [4, 5]] as const)
    const [top, bottom] = eligible[random.integer(0, eligible.length - 1)]!
    const f = fraction(BigInt(top), BigInt(bottom))
    const divisor = Number(gcd(BigInt(top), BigInt(bottom)))
    const scale = divisor > 1 ? 1n : 2n
    const response = fraction(BigInt(top), BigInt(bottom))
    return {
      operands: [top, bottom],
      prompt: simplify
        ? 'Escribe ' + top + '/' + bottom + ' como una fracción irreducible.'
        : 'Escribe una fracción equivalente a ' + top + '/' + bottom + ' con números diferentes.',
      hints: [
        'Puedes cambiar el número de partes iguales sin cambiar cuánto ocupa la fracción.',
        simplify
          ? 'Busca el mayor número que divida al numerador y al denominador sin dejar residuo.'
          : divisor > 1
            ? 'Busca un número que divida arriba y abajo sin dejar residuo.'
            : 'Prueba duplicando ambos números.',
      ],
      solution: [
        divisor > 1
          ? 'Divide ' + top + ' y ' + bottom + ' entre ' + divisor + '.'
          : 'Multiplica ' + top + ' y ' + bottom + ' por 2.',
        'Obtienes ' +
          f.numerator * scale +
          '/' +
          f.denominator * scale +
          '. Ocupa la misma parte del entero.',
      ],
      answerLabel: f.numerator * scale + '/' + f.denominator * scale,
      response: {
        kind: 'fraction',
        fields: [
          {
            label: 'Fracción equivalente',
            format: simplify ? 'irreducible' : 'fraction',
            expected: response,
            ...(simplify ? {} : { differentFrom: [top, bottom] as const }),
          },
        ],
      },
      misconceptions: [
        {
          id: 'invert-fraction',
          values: [fraction(f.denominator, f.numerator)],
          message:
            'Tal vez invertiste la fracción. Mantén la relación entre lo que tomas y las partes del entero.',
        },
      ],
    }
  },
}
