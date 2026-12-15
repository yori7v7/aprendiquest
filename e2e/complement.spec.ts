import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { expect, expectLocalAssets, test } from './browser'
import { activityFor } from '../src/catalog/activities'
import { complementLessons, lessons, unitsFor } from '../src/catalog/lessons'
import { worlds } from '../src/catalog/math'
import { startSession } from '../src/domain/education/session'
import { solutionResponse, type Question } from '../src/domain/education/question'
import type { Difficulty } from '../src/domain/exercises'

const seed = '05000000-0000-4000-a000-000000000005'
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(
    (id) => Object.defineProperty(crypto, 'randomUUID', { value: () => id }),
    seed,
  )
})
async function capture(page: Page, engine: string, label: string) {
  if (engine !== 'chromium') return
  await expectLocalAssets(page)
  await page.screenshot({ path: 'test-results/fase-05/complementarias/' + label + '.png' })
}
async function start(
  page: Page,
  id: string,
  difficulty: Difficulty = 'intermediate',
  mode: 'practice' | 'assessment' = 'practice',
) {
  await page.goto('./#/practica/' + id)
  await page.getByLabel('Dificultad', { exact: true }).selectOption(difficulty)
  if (mode === 'assessment')
    await page.getByLabel('Modo', { exact: true }).selectOption('assessment')
  await page.getByRole('button', { name: 'Iniciar actividad' }).click()
  await expect(page.locator('.question-panel')).toBeVisible()
  return startSession(activityFor(id)!, {
    id: seed,
    seed,
    mode,
    difficulty,
    count: mode === 'practice' ? 5 : 10,
  })
}
async function respond(page: Page, question: Question) {
  const expected = solutionResponse(question)
  const spec = question.response
  await expect(page.locator('.prompt')).toHaveText(question.prompt)
  if (spec.kind === 'choice' || spec.kind === 'boolean' || spec.kind === 'scaled-line') {
    const index =
      spec.kind === 'choice'
        ? spec.options.findIndex(({ id }) => id === expected)
        : spec.kind === 'boolean'
          ? Number(!expected)
          : spec.expected
    if (spec.kind === 'scaled-line' && spec.labels.length > 6) {
      const slider = page.getByRole('slider', { name: 'Marca en la recta' })
      await slider.press('Home')
      for (let i = 0; i < index; i++) await slider.press('ArrowRight')
    } else await page.getByRole('radio').nth(index).press('Space')
  } else if (spec.kind === 'select') {
    for (const label of expected as string[])
      await page.getByRole('checkbox', { name: label, exact: true }).check()
  } else if (spec.kind === 'visual') {
    for (const n of expected as number[])
      await page.getByRole('button', { name: 'Parte ' + (n + 1), exact: true }).click()
  } else if (spec.kind === 'basket' && question.model?.kind === 'shopping') {
    const [total, change, ...items] = expected as string[]
    for (const id of items) {
      const label = question.model.products.find((item) => item.id === id)!.label
      await page.getByRole('checkbox', { name: new RegExp('^' + label) }).check()
    }
    await page.getByLabel('Total en pesos').fill(total!)
    await page.getByLabel('Cambio en pesos').fill(change!)
  } else {
    const answers = expected as string[]
    for (let i = 0; i < answers.length; i++)
      await page.getByRole('textbox').nth(i).fill(answers[i]!)
  }
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('heading', { name: '¡Bien hecho!', exact: true })).toBeFocused()
}

test('da acceso a los doce mundos y a las 91 lecciones nuevas', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto('./#/mundos?vista=lista')
  await expect(page.locator('.world-list .available')).toHaveCount(12)
  for (const world of worlds) {
    await page.goto('./#/mundos/' + world.id)
    await expect(page.getByRole('heading', { name: 'Ruta de aprendizaje' })).toBeVisible()
    await expect(page.getByText(/Estamos creando las actividades/)).toHaveCount(0)
    await expect(page.locator('.world-lessons details')).toHaveCount(unitsFor(world.id).size)
    expect(lessons.filter((item) => item.worldId === world.id).length).toBeGreaterThan(0)
  }
  for (const lesson of complementLessons) {
    await page.evaluate((id) => {
      location.hash = '#/practica/' + id
    }, lesson.id)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title)
    await expect(page.getByRole('button', { name: 'Iniciar actividad' })).toBeVisible()
  }
  await page.goto('./#/practica/time-equivalence')
  await page.getByText('Explicación y ejemplo', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Ejemplo resuelto' })).toBeVisible()
  await expect(page.locator('.lesson-guide .written-model')).toHaveCount(0)
})

test('colorea fracciones, usa la recta y reconstruye una unidad', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const id of ['frac-circle', 'frac-line', 'frac-whole']) {
    const session = await start(page, id)
    await page.getByRole('button', { name: 'Ver pista', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Pista 1' })).toBeVisible()
    if (id === 'frac-circle') {
      await page.getByRole('button', { name: 'Parte 1', exact: true }).click()
      await expect(page.getByText(/^1 de \d+ partes marcadas$/)).toHaveCount(1)
      await capture(page, browserName, '01-fracciones-movil')
      await page.getByRole('button', { name: 'Parte 1', exact: true }).click()
    }
    await respond(page, session.queue[0]!.question)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
})

test('paga en pesos en el mercado y opera decimales en columnas', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const shopping = await start(page, 'dec-market')
  await page.locator('.aq-checkboxes').scrollIntoViewIfNeeded()
  await capture(page, browserName, '02-mercado-movil')
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('alert')).toContainText('Completa')
  await page.getByLabel('Total en pesos').fill('8.555')
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('alert')).toContainText('formato')
  await respond(page, shopping.queue[0]!.question)
  const vertical = await start(page, 'dec-vertical')
  await respond(page, vertical.queue[0]!.question)
})

test('clasifica figuras y explora prismas, retículas y redes', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const quad = await start(page, 'geo-quad')
  await page.locator('.question-panel .aq-polygon').scrollIntoViewIfNeeded()
  await capture(page, browserName, '03-geometria')
  await respond(page, quad.queue[0]!.question)
  const solid = await start(page, 'geo-parts')
  await page.getByRole('button', { name: 'vértices', exact: true }).click()
  await expect(page.getByRole('img', { name: /se destacan vértices/ })).toBeVisible()
  await page.getByRole('button', { name: 'Girar vista' }).click()
  await respond(page, solid.queue[0]!.question)
  const net = await start(page, 'geo-fold')
  await page.getByText('Explicación y ejemplo', { exact: true }).click()
  await page.getByRole('button', { name: 'Comprobar plegado del ejemplo' }).click()
  await expect(page.getByText('Las seis caras cierran el cubo.')).toBeVisible()
  await page.getByRole('button', { name: 'Ver red', exact: true }).scrollIntoViewIfNeeded()
  await capture(page, browserName, '04-red-cubo')
  await respond(page, net.queue[0]!.question)
  const diags = await start(page, 'geo-diagonal', 'master')
  await expect(page.locator('.question-panel .model-diagonal')).toHaveCount(2)
  await respond(page, diags.queue[0]!.question)
})

test('cambia dimensiones y verifica perímetro, área y reloj', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const area = await start(page, 'med-area-perimeter')
  await page.getByText('Explicación y ejemplo', { exact: true }).click()
  const base = page.getByRole('slider', { name: /Base/ })
  await base.press('End')
  await expect(base).toHaveValue('12')
  await expect(page.getByText(/Perímetro: .* Área:/)).toBeVisible()
  await capture(page, browserName, '05-area-y-perimetro-movil')
  await respond(page, area.queue[0]!.question)
  const clock = await start(page, 'time-set')
  await page.getByLabel('Horas (0–23)', { exact: true }).fill('3')
  await page.getByLabel('Minutos (0–59)', { exact: true }).fill('30')
  await expect(page.getByRole('img', { name: 'Tu reloj muestra 03:30' })).toBeVisible()
  await capture(page, browserName, '06-reloj-movil')
  await page.getByLabel('Horas (0–23)', { exact: true }).fill('23')
  await page.getByLabel('Minutos (0–59)', { exact: true }).fill('60')
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('alert')).toContainText('formato')
  await respond(page, clock.queue[0]!.question)
})

test('interpreta empates y alterna gráfica y tabla accesible', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const session = await start(page, 'data-ties', 'easy')
  await page.getByRole('button', { name: 'Ver gráfica', exact: true }).click()
  await expect(page.getByText(/Frecuencia · escala de/)).toBeVisible()
  await page.locator('.question-panel .aq-frequencies').scrollIntoViewIfNeeded()
  await capture(page, browserName, '07-grafica')
  await page.getByRole('button', { name: 'Ver tabla', exact: true }).click()
  await expect(page.getByRole('table')).toBeVisible()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(results.violations).toEqual([])
  await respond(page, session.queue[0]!.question)
})

test('reserva la biblioteca durante una evaluación y conserva la sesión de invitado al volver', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./#/ayuda')
  await page.getByLabel('Concepto o procedimiento').selectOption('frac-parts')
  await expect(page.getByRole('heading', { name: 'Ejemplo resuelto' })).toBeVisible()
  await capture(page, browserName, '08-biblioteca')
  const session = await start(page, 'time-read', 'intermediate', 'assessment')
  await expect(page.getByRole('button', { name: 'Ver pista' })).toHaveCount(0)
  await page.goto('./#/ayuda')
  await expect(
    page.getByText('La ayuda estará disponible cuando termines la evaluación independiente.'),
  ).toBeVisible()
  await expect(page.getByLabel('Concepto o procedimiento')).toHaveCount(0)
  await page.goto('./#/practica/frac-meaning')
  await expect(page.getByText('Explicación y ejemplo')).toHaveCount(0)
  await page.goto('./#/ayuda')
  await page.getByRole('link', { name: 'Volver a mi evaluación' }).click()
  await expect(page.locator('.prompt')).toHaveText(session.queue[0]!.question.prompt)
})

test('reanuda la aventura final con el mismo perfil, etapa y recompensa', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./#/perfil')
  await page.getByLabel('Tu apodo', { exact: true }).fill('Cometa')
  await page.getByRole('button', { name: 'Crear perfil', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Cometa', exact: true })).toBeVisible()
  const session = await start(page, 'mission-final')
  await capture(page, browserName, '09-aventura-final')
  await respond(page, session.queue[0]!.question)
  await page.getByRole('button', { name: 'Siguiente ejercicio' }).click()
  await expect(page.locator('.prompt')).toHaveText(session.queue[1]!.question.prompt)
  await page.reload()
  await page.getByRole('button', { name: 'Continuar sesión' }).click()
  for (let i = 1; i < 5; i++) {
    await respond(page, session.queue[i]!.question)
    await page
      .getByRole('button', { name: i === 4 ? 'Ver resumen' : 'Siguiente ejercicio' })
      .click()
  }
  await expect(page.locator('.session-metrics')).toContainText('5 intentos registrados')
  await expect(page.locator('.earned-summary')).toContainText('+70 XP · +5 monedas · +3 estrellas')
  await capture(page, browserName, '10-resumen-aventura')
})

test.describe('control táctil a 320 px', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 640 } })
  test('marca las partes de una cuadrícula con tacto y sin desbordamiento', async ({ page }) => {
    await page.goto('./#/practica/dec-hundred')
    await page.getByRole('button', { name: 'Iniciar actividad' }).tap()
    const mark = page.getByRole('button', { name: 'Parte 1', exact: true })
    const rect = await mark.boundingBox()
    expect(rect?.width).toBeGreaterThanOrEqual(44)
    await mark.tap()
    await expect(mark).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: 'Marca diez más' }).tap()
    await expect(page.locator('output')).toHaveText('11 de 100 partes marcadas')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
})

test('los instrumentos caben en móvil, horizontal y escritorio y se puede llegar a los controles', async ({
  page,
}) => {
  test.setTimeout(65000)
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [844, 390],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height })
    for (const id of [
      'frac-line',
      'dec-market',
      'geo-fold',
      'med-perimeter',
      'time-set',
      'data-build',
      'mission-final',
    ]) {
      await start(page, id)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      const button = page.getByRole('button', { name: 'Comprobar', exact: true })
      await button.scrollIntoViewIfNeeded()
      await expect(button).toBeInViewport({ ratio: 0.99 })
    }
  }
  const construction = await start(page, 'data-build')
  await page.getByRole('textbox').first().fill('7')
  await page.getByRole('button', { name: 'Ver gráfica' }).click()
  const first = construction.queue[0]!.question.response
  if (first.kind !== 'procedure') throw new Error('Falta la construcción')
  const named = first.fields[0]!.label.replace('Altura de ', '')
  await expect(
    page.getByRole('button', { name: named + ' 7 registros', exact: true }),
  ).toBeVisible()
  await respond(page, construction.queue[0]!.question)
})
