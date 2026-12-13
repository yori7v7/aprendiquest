import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { expect, expectLocalAssets, test } from './browser'

async function openActivity(page: Page, id: string) {
  await page.goto('./#/practica/' + id)
  await expect(page.locator('.setup')).toBeVisible()
  await expectLocalAssets(page)
}
async function start(page: Page, id: string) {
  await openActivity(page, id)
  await page.getByRole('button', { name: 'Iniciar actividad' }).click()
  await expect(page.getByRole('heading', { name: 'Ejercicio 1 de 5' })).toBeFocused()
}
async function sumOfPrompt(page: Page) {
  const prompt = await page.locator('.prompt').innerText()
  const nums = prompt.match(/\d+/g)!.map(Number)
  return String(nums[0]! + nums[1]!)
}
async function capture(page: Page, engine: string, name: string) {
  if (engine === 'chromium')
    await page.screenshot({ path: 'test-results/fase-03/ejercicios/' + name + '.png' })
}

test('recorrido de suma, pistas, error, reintento y resumen real', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#/mundos/sumas')
  await page.getByRole('link', { name: 'Suma del bosque' }).click()
  await expectLocalAssets(page)
  await page.getByRole('button', { name: 'Iniciar actividad' }).click()
  await expect(page.getByRole('heading', { name: 'Ejercicio 1 de 5' })).toBeFocused()
  const input = page.getByLabel('Total', { exact: true })
  const check = page.getByRole('button', { name: 'Comprobar' })
  await capture(page, browserName, '01-ejercicio')
  await check.press('Enter')
  await expect(page.getByRole('alert')).toContainText('Completa')
  await page.getByRole('button', { name: 'Ver pista' }).click()
  await expect(page.getByRole('heading', { name: 'Pista 1' })).toBeVisible()
  await page.locator('.exercise-feedback').scrollIntoViewIfNeeded()
  await capture(page, browserName, '02-pista')
  await page.getByRole('button', { name: 'Otra pista' }).click()
  await expect(page.getByRole('heading', { name: 'Pista 2' })).toBeVisible()
  await input.fill('0')
  const former = await page.locator('form').elementHandle()
  expect(former).not.toBeNull()
  await check.press('Enter')
  await expect(page.getByRole('heading', { name: 'Revisemos la respuesta' })).toBeFocused()
  await expect(page.locator('progress')).toHaveAttribute('value', '0')
  await expect(page.getByRole('button', { name: 'Siguiente ejercicio' })).toBeInViewport()
  await capture(page, browserName, '03-incorrecta')
  await page.getByRole('button', { name: 'Volver a intentar' }).click()
  await input.fill(await sumOfPrompt(page))
  // Envía dos veces en la misma tarea del navegador. La revisión protege aunque React aún no haya renderizado.
  await page.locator('.question-panel form').evaluate((form) => {
    for (let i = 0; i < 2; i++)
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
  await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeFocused()
  await expect(page.locator('progress')).toHaveAttribute('value', '1')
  await capture(page, browserName, '04-correcta')
  await page.getByRole('button', { name: 'Siguiente ejercicio' }).click()
  await former!.evaluate((form) =>
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
  )
  await expect(page.getByRole('heading', { name: 'Ejercicio 2 de 5' })).toBeFocused()
  for (let index = 1; index < 5; index++) {
    await input.fill(await sumOfPrompt(page))
    await check.click()
    await page
      .getByRole('button', { name: index === 4 ? 'Ver resumen' : 'Siguiente ejercicio' })
      .click()
  }
  await expect(page.getByRole('heading', { name: 'Resumen de tu actividad' })).toBeFocused()
  await expect(page.locator('.session-metrics')).toContainText('5 de 5')
  await expect(page.locator('.session-metrics')).toContainText('4 aciertos al primer intento')
  await expect(page.locator('.session-metrics')).toContainText('6 intentos registrados')
  await expect(page.locator('.session-metrics')).toContainText('2 pistas consultadas')
  await capture(page, browserName, '05-resumen')
})

test('opción múltiple con teclado y comparación verdadera o falsa', async ({ page }) => {
  await start(page, 'multiplicar')
  const nums = (await page.locator('.prompt').innerText()).match(/\d+/g)!.map(Number)
  const choice = page.getByRole('radio', {
    name: new RegExp('^[A-D]\\s*' + nums[0]! * nums[1]! + '$'),
  })
  await choice.press('Space')
  await expect(choice).toBeChecked()
  await page.getByRole('button', { name: 'Comprobar' }).press('Enter')
  await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
  await start(page, 'comparar-decimales')
  const [left, right] = (await page.locator('.prompt').innerText())
    .match(/\d+\.\d+/g)!
    .map((n) => Number(n.replace('.', '')))
  await page.getByRole('radio', { name: left! < right! ? /Verdadero/ : /Falso/ }).check()
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
})

test('fracción escrita rechaza denominador cero y acepta una equivalente', async ({ page }) => {
  await start(page, 'equivalencias')
  const input = page.getByLabel('Fracción equivalente')
  await input.fill('1/0')
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('alert')).toContainText('formato')
  const [n, d] = (await page.locator('.prompt').innerText()).match(/\d+/g)!.map(Number)
  await input.fill(' ' + n! * 3 + ' / ' + d! * 3 + ' ')
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
})

test('ordenamiento parcial, deshacer y ordenar correctamente', async ({ page }) => {
  await start(page, 'ordenar')
  const items = (await page.locator('.order-item').allTextContents()).sort(
    (a, b) => Number(a.replace(',', '')) - Number(b.replace(',', '')),
  )
  await page.getByRole('button', { name: items[1]!, exact: true }).click()
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('alert')).toContainText('Completa')
  await page.getByRole('button', { name: 'Deshacer selección' }).click()
  for (const item of items) await page.getByRole('button', { name: item, exact: true }).click()
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
})

test.describe('tacto a 320px', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' })
  test('selección visual, accesibilidad, foco y barra inferior', async ({ page, browserName }) => {
    await openActivity(page, 'fracciones-visuales')
    await page.getByRole('button', { name: 'Iniciar actividad' }).tap()
    const count = Number((await page.locator('.prompt').innerText()).match(/\d+/)![0])
    const check = page.getByRole('button', { name: 'Comprobar' })
    const parts = page.getByRole('button', { name: /^Parte / })
    for (let i = 0; i < count; i++) await parts.nth(i).tap()
    await expect(parts.first()).toHaveAttribute('aria-pressed', 'true')
    expect((await parts.first().boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await expect(page.locator('main')).toHaveCSS('animation-name', 'none')
    expect(await page.locator('.viewport').evaluate((e) => e.scrollWidth === e.clientWidth)).toBe(
      true,
    )
    const scan = async () => {
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(result.violations).toEqual([])
    }
    await scan()
    await check.scrollIntoViewIfNeeded()
    const control = await check.boundingBox()
    const dock = await page.getByRole('navigation', { name: 'Principal' }).boundingBox()
    expect(control!.y + control!.height).toBeLessThanOrEqual(dock!.y + 1)
    await capture(page, browserName, '06-fracciones-tacto')
    await check.tap()
    await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeFocused()
    await scan()
  })
})

test('división de dos campos y recarga sin restaurar la sesión', async ({ page }) => {
  await start(page, 'dividir')
  const [a, d] = (await page.locator('.prompt').innerText()).match(/\d+/g)!.map(Number)
  await page.getByLabel('En cada bolsa').fill(String(Math.floor(a! / d!)))
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('alert')).toContainText('Completa')
  await page.getByLabel('Cuántas sobran').fill(String(a! % d!))
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
  await page.reload()
  await expectLocalAssets(page)
  await expect(page.getByRole('button', { name: 'Iniciar actividad' })).toBeVisible()
  await expect(page.locator('progress')).toHaveCount(0)
})

test('evaluación independiente oculta soluciones hasta el resumen', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openActivity(page, 'cambio')
  await page.getByLabel('Modo', { exact: true }).selectOption('assessment')
  await page.getByLabel('Dificultad', { exact: true }).selectOption('master')
  await page.getByRole('button', { name: 'Iniciar actividad' }).click()
  for (let i = 0; i < 10; i++) {
    const [cost, paid] = (await page.locator('.prompt').innerText())
      .match(/\d+\.\d+/g)!
      .map((n) => Number(n.replace('.', '')))
    const cents = paid! - cost!
    const pesos = Math.floor(cents / 100) + ',' + String(cents % 100).padStart(2, '0')
    const answer = page.getByRole('textbox', { name: 'Cambio en pesos', exact: true })
    await answer.fill(i === 0 ? '0' : pesos)
    await page.getByRole('button', { name: 'Registrar respuesta' }).click()
    await expect(page.getByRole('heading', { name: 'Respuesta registrada' })).toBeFocused()
    await expect(page.getByRole('button', { name: /pista|volver a intentar/i })).toHaveCount(0)
    await expect(page.locator('.solution')).toHaveCount(0)
    if (i === 0) await capture(page, browserName, '07-evaluacion')
    await page
      .getByRole('button', { name: i === 9 ? 'Ver resumen' : 'Siguiente ejercicio' })
      .click()
  }
  await expect(page.locator('.session-metrics')).toContainText('9 de 10')
  await expect(page.locator('.session-metrics')).toContainText('10 intentos registrados')
  await expect(page.locator('.session-metrics')).not.toContainText('pistas')
  await page.getByText('Ejercicio 1 · Para repasar', { exact: true }).click()
  await expect(page.locator('details[open] .solution')).toBeVisible()
  await capture(page, browserName, '08-resumen-evaluacion')
})

test('catálogo de diez pilotos y recuperación de una actividad desconocida', async ({ page }) => {
  await page.goto('./#/practica')
  await expect(page.locator('.pilot-card')).toHaveCount(10)
  await page.goto('./#/practica/una-actividad-inexistente')
  await expect(page.getByRole('heading', { name: 'No encontramos ese camino' })).toBeVisible()
  await page.getByRole('link', { name: 'Explorar mundos' }).click()
  await expect(page.getByRole('heading', { name: 'Explora los mundos' })).toBeVisible()
})
