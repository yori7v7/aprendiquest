import { choice, type ActivityDefinition } from '../../domain/education/generator'
import { divmod, fraction } from '../../domain/math/exact'

const stock = ['semillas', 'cuentas de colores', 'estampas', 'fichas'] as const

export const sum: ActivityDefinition = {
  id: 'sumar',
  version: '1',
  title: 'Suma del bosque',
  objectiveId: 'add',
  objective: 'Sumar números de hasta cuatro cifras.',
  build({ level, random }) {
    const max = [29, 89, 350, 1700, 4999][level]!
    const a = random.integer(12, max),
      b = random.integer(11, max)
    const answer = a + b
    const ones = (a % 10) + (b % 10)
    return {
      prompt:
        'En dos cajas hay ' +
        a +
        ' y ' +
        b +
        ' ' +
        stock[random.integer(0, 3)] +
        '. ¿Cuántas hay en total?',
      operands: [a, b],
      hints: [
        'Juntar dos cantidades significa sumar.',
        'Suma primero las unidades. Cada grupo de 10 unidades forma una decena.',
      ],
      solution: [
        'Junta ' + a + ' y ' + b + ' con una suma.',
        'Las unidades suman ' +
          ones +
          '. ' +
          (ones >= 10 ? 'Lleva una decena.' : 'Aquí no necesitas llevar una decena.'),
        a + ' + ' + b + ' = ' + answer + '.',
      ],
      answerLabel: String(answer),
      response: {
        kind: 'number',
        fields: [{ label: 'Total', format: 'natural', expected: fraction(BigInt(answer)) }],
      },
      misconceptions:
        ones >= 10
          ? [
              {
                id: 'carry',
                values: [fraction(BigInt(answer - 10))],
                message: 'Tal vez faltó llevar la decena que se formó al sumar las unidades.',
              },
            ]
          : [],
    }
  },
}

export const difference: ActivityDefinition = {
  id: 'restar',
  version: '1',
  title: 'Resta en la montaña',
  objectiveId: 'subtract',
  objective: 'Resolver restas con números de hasta cuatro cifras.',
  build({ level, random }) {
    const max = [49, 99, 599, 2499, 9999][level]!
    const a = random.integer(Math.floor(max / 2), max),
      b = random.integer(13, a - 1),
      answer = a - b
    const borrow = a % 10 < b % 10
    return {
      prompt:
        'Para una excursión prepararon ' +
        a +
        ' tarjetas. Ya repartieron ' +
        b +
        '. ¿Cuántas quedan?',
      operands: [a, b],
      hints: [
        'Para saber cuántas tarjetas quedan, quita las que ya repartieron.',
        'Si las unidades no alcanzan, cambia una decena por 10 unidades.',
      ],
      solution: [
        borrow
          ? 'Cambia una decena por 10 unidades para empezar la resta.'
          : 'Empieza restando las unidades.',
        a + ' − ' + b + ' = ' + answer + '.',
        'Comprueba con la suma ' + answer + ' + ' + b + ' = ' + a + '.',
      ],
      answerLabel: String(answer),
      response: {
        kind: 'number',
        fields: [
          { label: 'Tarjetas que quedan', format: 'natural', expected: fraction(BigInt(answer)) },
        ],
      },
      misconceptions: borrow
        ? [
            {
              id: 'borrow',
              values: [fraction(BigInt(answer + 10))],
              message: 'Tal vez faltó descontar la decena que cambiaste por 10 unidades.',
            },
          ]
        : [],
    }
  },
}

export const product: ActivityDefinition = {
  id: 'multiplicar',
  version: '1',
  title: 'Ventanas de la ciudad',
  objectiveId: 'times',
  objective: 'Multiplicar usando grupos y descomposición.',
  build(context) {
    const { level, random } = context
    const a = random.integer(3, [9, 22, 99, 399, 999][level]!)
    const b = random.integer(3, [9, 9, 15, 39, 99][level]!)
    const answer = a * b
    const tens = b - (b % 10)
    return {
      operands: [a, b],
      prompt:
        'Cada edificio tiene ' +
        a +
        ' ventanas. Hay ' +
        b +
        ' edificios iguales. ¿Cuántas ventanas hay?',
      hints: [
        'Cada edificio es un grupo del mismo tamaño.',
        tens
          ? 'Separa ' + b + ' en ' + tens + ' y ' + (b % 10) + '.'
          : 'Puedes sumar ' + a + ' un total de ' + b + ' veces.',
      ],
      solution: [
        'Multiplica las ventanas de un edificio por la cantidad de edificios.',
        ...(tens
          ? [
              'Calcula ' +
                a +
                ' × ' +
                tens +
                ' = ' +
                a * tens +
                ' y ' +
                a +
                ' × ' +
                (b % 10) +
                ' = ' +
                a * (b % 10) +
                '. Luego suma los resultados.',
            ]
          : []),
        a + ' × ' + b + ' = ' + answer + '.',
      ],
      answerLabel: String(answer),
      response: choice(
        answer,
        [
          {
            value: a + b,
            id: 'sum-for-product',
            message:
              'Tal vez sumaste los dos números. Aquí hay varios grupos de ' + a + ' ventanas.',
          },
          {
            value: answer - a,
            id: 'missing-group',
            message: 'Revisa si contaste todos los edificios.',
          },
          {
            value: answer + a,
            id: 'extra-group',
            message: 'Revisa si contaste un edificio de más.',
          },
          { value: answer + 1, id: 'count', message: 'Comprueba el total de ventanas.' },
        ],
        context,
      ),
    }
  },
}

export const division: ActivityDefinition = {
  id: 'dividir',
  version: '1',
  title: 'Reparto en la isla',
  objectiveId: 'share',
  objective: 'Encontrar el cociente y el residuo de un reparto.',
  build({ level, random }) {
    const d = random.integer(2, [6, 9, 19, 49, 99][level]!)
    const q = random.integer(2, Math.min([9, 21, 30, 44, 99][level]!, Math.floor((1000 - d) / d)))
    const r = random.integer(0, d - 1),
      a = d * q + r
    const { quotient, remainder } = divmod(BigInt(a), BigInt(d))
    return {
      operands: [a, d],
      prompt:
        'Reparte ' +
        a +
        ' ' +
        stock[random.integer(0, 3)] +
        ' en ' +
        d +
        ' bolsas. Pon la misma cantidad en cada bolsa y reparte todo lo posible.',
      hints: [
        'Busca un múltiplo de ' + d + ' que se acerque a ' + a + ' sin pasarse.',
        'Resta lo que repartiste del total para encontrar el residuo.',
      ],
      solution: [
        d + ' × ' + q + ' = ' + d * q + '. Así caben ' + q + ' en cada bolsa.',
        a +
          ' − ' +
          d * q +
          ' = ' +
          r +
          '. Sobran ' +
          r +
          ', menos de lo necesario para dar una más a cada bolsa.',
      ],
      answerLabel: q + ' por bolsa, sobran ' + r,
      response: {
        kind: 'number',
        fields: [
          { label: 'En cada bolsa', format: 'natural', expected: fraction(quotient) },
          { label: 'Cuántas sobran', format: 'natural', expected: fraction(remainder) },
        ],
      },
      misconceptions: [
        {
          id: 'swapped-division',
          values: [fraction(remainder), fraction(quotient)],
          message:
            'Tal vez intercambiaste el cociente y el residuo. El primero indica cuánto va en cada bolsa.',
        },
      ],
    }
  },
}
