import AxeBuilder from '@axe-core/playwright'
import { test, expect, expectLocalAssets } from './browser'

test('la evaluación pide interpretar la escala sin anticipar la respuesta', async ({ page }) => {
  await page.goto('./#/practica/data-scale')
  await page.getByLabel('Modo', { exact: true }).selectOption('assessment')
  await page.getByRole('button', { name: 'Iniciar actividad' }).click()
  const bars = page.getByRole('group', { name: 'Gráfica de barras desde cero' })
  await expect(bars).toBeVisible()
  await expect(bars).not.toContainText('escala de')
  await expect(bars).toContainText('Marcas del eje de frecuencias: 0, ')
  await page.getByRole('button', { name: 'Ver tabla' }).press('Enter')
  await expect(page.getByRole('table')).toBeVisible()
  await page.getByRole('button', { name: 'Ver gráfica' }).press('Space')
  await expect(bars).toBeVisible()
  expect((await new AxeBuilder({ page }).include('.aq-frequencies').analyze()).violations).toEqual(
    [],
  )
})

test('el eje y la entrada de dos cifras caben con texto ampliado y ventana reducida', async ({
  page,
  browserName,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('./#/practica/data-build')
  await page.getByRole('button', { name: 'Iniciar actividad' }).click()
  const input = page.getByRole('textbox').first()
  await input.fill('99')
  await page.getByRole('button', { name: 'Ver gráfica' }).click()
  await expectLocalAssets(page)
  await page.addStyleTag({ content: 'html { font-size:118% }' })
  const axis = page.locator('.aq-axis')
  await expect(axis).toContainText('100')
  for (const [width, height] of [
    [320, 640],
    [360, 740],
    [390, 844],
    [430, 900],
    [844, 390],
    [768, 1024],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height })
    await axis.scrollIntoViewIfNeeded()
    expect(
      await page.locator('.viewport').evaluate((el) => el.scrollWidth - el.clientWidth),
      String(width),
    ).toBeLessThanOrEqual(1)
    expect(
      await axis.evaluate((el) => {
        const labels = Array.from(el.querySelectorAll('span > span'), (child) =>
          child.getBoundingClientRect(),
        ).filter((r) => r.width)
        return labels.every(
          (rect, i) =>
            rect.left >= 0 && rect.right <= innerWidth && (!i || labels[i - 1]!.right <= rect.left),
        )
      }),
      String(width),
    ).toBe(true)
    if (width === 320 && browserName === 'chromium')
      await page.locator('.aq-bars').screenshot({ path: 'test-results/fase-08/eje-320.png' })
  }
  await input.focus()
  await page.setViewportSize({ width: 360, height: 330 })
  await input.scrollIntoViewIfNeeded()
  await expect(input).toBeInViewport({ ratio: 0.98 })
  await expect(input).toBeFocused()
})
