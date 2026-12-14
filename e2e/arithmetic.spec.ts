import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { expect, expectLocalAssets, test } from './browser'
import { activityFor } from '../src/catalog/activities'
import { arithmeticLessons as lessons, unitsFor } from '../src/catalog/lessons'
import { worlds } from '../src/catalog/math'
import { startSession } from '../src/domain/education/session'
import { solutionResponse, type Question } from '../src/domain/education/question'
import type { Difficulty } from '../src/domain/exercises'

const seed = '04000000-0000-4000-a000-000000000004'

async function capture(page: Page, engine: string, name: string, fullPage = false) {
  if (engine !== 'chromium') return
  await expectLocalAssets(page)
  await page.screenshot({
    path: 'test-results/fase-05/regresion-aritmetica/' + name + '.png',
    fullPage,
  })
}

async function begin(
  page: Page,
  id: string,
  difficulty: Difficulty = 'master',
  assessment = false,
) {
  await page.goto('./#/practica/' + id)
  await page.getByLabel('Dificultad', { exact: true }).selectOption(difficulty)
  if (assessment) await page.getByLabel('Modo', { exact: true }).selectOption('assessment')
  await page.getByRole('button', { name: 'Iniciar actividad' }).click()
  await expect(
    page.getByRole('heading', { name: 'Ejercicio 1 de ' + (assessment ? 10 : 5) }),
  ).toBeFocused()
  return startSession(activityFor(id)!, {
    seed,
    id: seed,
    difficulty,
    mode: assessment ? 'assessment' : 'practice',
    count: assessment ? 10 : 5,
  })
}

async function fill(page: Page, question: Question, wrongStep = false) {
  const solution = solutionResponse(question)
  const spec = question.response
  await expect(page.locator('.prompt')).toHaveText(question.prompt)
  if (spec.kind === 'match') {
    const values = solution as string[]
    for (let i = 0; i < values.length; i++)
      await page.locator('.match-grid select').nth(i).selectOption(values[i]!)
  } else if (spec.kind === 'line') {
    const mark = page.getByRole('radio').nth(spec.expected)
    await mark.focus()
    await mark.press('Space')
  } else if (spec.kind === 'choice') {
    const index = spec.options.findIndex((o) => o.id === spec.correctId)
    await page.getByRole('radio').nth(index).check()
  } else {
    const values = solution as string[]
    for (let i = 0; i < values.length; i++) {
      await page
        .getByRole('textbox')
        .nth(i)
        .fill(wrongStep && i === 0 ? String(Number(values[i]) + 1) : values[i]!)
    }
  }
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(
    (id) => Object.defineProperty(crypto, 'randomUUID', { value: () => id }),
    seed,
  )
})

test('rutas de las 68 lecciones y catálogo plegable de los cinco mundos', async ({
  page,
  browserName,
}) => {
  test.setTimeout(65000)
  await page.setViewportSize({ width: 1440, height: 900 })
  const routes: string[] = []
  for (const world of worlds.filter((w) => lessons.some((item) => item.worldId === w.id))) {
    await page.goto('./#/mundos/' + world.id)
    await expect(page.getByRole('heading', { name: world.title, exact: true })).toBeVisible()
    const units = unitsFor(world.id)
    const list = page.locator('.world-lessons')
    await expect(list.locator('details')).toHaveCount(units.size)
    await capture(page, browserName, 'mundo-' + world.id)
    for (const details of await list.locator('details').all()) {
      const summary = details.locator('summary')
      if ((await details.getAttribute('open')) === null) await summary.press('Enter')
      for (const item of await details.getByRole('link').all()) {
        await expect(item).toBeVisible()
        routes.push((await item.getAttribute('href'))!)
      }
    }
  }
  expect(routes).toHaveLength(68)
  expect(new Set(routes).size).toBe(68)
  await page.goto('./#/practica')
  for (const route of routes) {
    const id = route.split('/').at(-1)!
    const lesson = lessons.find((item) => item.id === id)!
    // Los fragmentos navegan en el documento actual y comprueban el montaje real de la vista.
    await page.evaluate((hash) => {
      location.hash = hash
    }, route)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title)
    await expect(page.getByRole('button', { name: 'Iniciar actividad' })).toBeVisible()
  }
})

test('en móvil conserva la respuesta al consultar el ejemplo y resuelve emparejamiento y recta con teclado', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const match = await begin(page, 'num-compose')
  const q = match.queue[0]!.question
  await fill(page, q)
  const guide = page.locator('.lesson-guide summary')
  await guide.press('Enter')
  await expect(page.getByRole('heading', { name: 'Ejemplo resuelto' })).toBeVisible()
  await capture(page, browserName, 'explicacion-movil')
  await guide.press('Enter')
  await page.getByRole('button', { name: 'Comprobar' }).press('Enter')
  await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeFocused()
  const line = await begin(page, 'num-line')
  await fill(page, line.queue[0]!.question)
  await page.getByRole('button', { name: 'Comprobar' }).press('Enter')
  await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeFocused()
})

test('suma vertical, resta con reagrupación, tablero y mosaico con ayudas y resultados', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const [id, image] of [
    ['sum-vertical', 'suma-vertical-movil'],
    ['res-vertical', 'resta-con-reagrupacion-movil'],
    ['num-groups', 'tablero-movil'],
    ['mul-array', 'multiplicacion-visual-movil'],
  ] as const) {
    const session = await begin(page, id, id === 'res-vertical' ? 'beginner' : 'master')
    const question = session.queue[0]!.question
    await capture(page, browserName, image, true)
    await page.getByRole('button', { name: 'Comprobar' }).click()
    await expect(page.getByRole('alert')).toContainText('Completa')
    await page.getByRole('button', { name: 'Ver pista' }).click()
    await expect(page.getByRole('heading', { name: 'Pista 1' })).toBeVisible()
    if (id === 'res-vertical') {
      await fill(page, question, true)
      await page.getByRole('button', { name: 'Comprobar' }).click()
      await expect(page.getByText(/Revisa «Reagrupación/)).toBeVisible()
      await page.getByRole('button', { name: 'Volver a intentar' }).click()
    }
    await fill(page, question)
    await page.getByRole('button', { name: 'Comprobar' }).click()
    await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
})

test('productos parciales y tablas individuales se integran a práctica', async ({ page }) => {
  const written = await begin(page, 'mul-vertical', 'hard')
  await expect(page.getByLabel('Producto parcial de decenas')).toBeVisible()
  await fill(page, written.queue[0]!.question)
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeFocused()
  await page.goto('./#/practica/mul-table')
  await page.getByText('Tablas para practicar', { exact: true }).click()
  await page.getByRole('link', { name: 'Tabla del 10', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Tabla del 10', exact: true })).toBeVisible()
  const table = await begin(page, 'mul-table-10', 'beginner')
  await fill(page, table.queue[0]!.question)
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeFocused()
})

test('división escrita independiente conserva pasos, intentos y recompensas al recargar', async ({
  page,
  browserName,
}) => {
  test.setTimeout(65000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./#/perfil')
  await page.getByLabel('Tu apodo', { exact: true }).fill('Cometa')
  await page.getByRole('button', { name: 'Crear perfil', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Cometa', exact: true })).toBeVisible()
  const session = await begin(page, 'div-written', 'hard', true)
  await expect(page.getByText('Explicación y ejemplo')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Ver pista' })).toHaveCount(0)
  const a11y = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(a11y.violations).toEqual([])
  await capture(page, browserName, 'division-guiada-escritorio')
  await fill(page, session.queue[0]!.question, true)
  await page.locator('.question-panel form').evaluate((form) => {
    for (let i = 0; i < 2; i++)
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
  await expect(page.getByRole('heading', { name: 'Respuesta registrada' })).toBeVisible()
  await expect(page.getByText('Revisemos la respuesta')).toHaveCount(0)
  await page.reload()
  await page.getByRole('button', { name: 'Continuar sesión' }).click()
  await expect(page.getByRole('heading', { name: 'Respuesta registrada' })).toBeFocused()
  await expect(page.locator('.prompt')).toHaveText(session.queue[0]!.question.prompt)
  await page.getByRole('button', { name: 'Siguiente ejercicio' }).click()
  for (const [index, presentation] of session.queue.entries()) {
    if (index === 0) continue
    await fill(page, presentation.question)
    await page.getByRole('button', { name: 'Registrar respuesta' }).click()
    await page
      .getByRole('button', { name: index === 9 ? 'Ver resumen' : 'Siguiente ejercicio' })
      .click()
  }
  await expect(page.getByRole('heading', { name: 'Resumen de tu actividad' })).toBeFocused()
  await expect(page.locator('.session-metrics')).toContainText('9 de 10')
  await expect(page.locator('.session-metrics')).toContainText('10 intentos registrados')
  await expect(page.locator('.earned-summary')).toContainText('+160 XP · +15 monedas')
  await capture(page, browserName, 'resumen-escritorio')
  await page.goto('./#/mundos/divisiones')
  await expect(page.getByText('1 de 15 lecciones con una sesión terminada.')).toBeVisible()
})

test.describe('entrada táctil a 320 px', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 640 } })
  test('la recta conserva marcas táctiles y comprobación sin desbordarse', async ({ page }) => {
    await page.goto('./#/practica/num-line')
    await page.getByRole('button', { name: 'Iniciar actividad' }).tap()
    const session = startSession(activityFor('num-line')!, {
      seed,
      id: seed,
      difficulty: 'beginner',
      mode: 'practice',
      count: 5,
    })
    const question = session.queue[0]!.question
    if (question.response.kind !== 'line') throw new Error('Se esperaba una recta')
    const mark = page.locator('.line-mark').nth(question.response.expected)
    expect((await mark.boundingBox())?.width).toBeGreaterThanOrEqual(44)
    await mark.tap()
    await page.getByRole('button', { name: 'Comprobar' }).tap()
    await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
})
