import { expect, test } from './browser'
import { resolve } from '../src/app/routes'

const sizes = [
  [320, 568],
  [360, 800],
  [375, 667],
  [390, 844],
  [412, 915],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
  [844, 390],
] as const
const representative = [390, 768, 1440, 844]
const views = [
  ['inicio', 'inicio'],
  ['mundos', 'mundos'],
  ['mundos/numeros', 'reino-de-los-numeros'],
  ['mundos/fracciones', 'planeta-de-las-fracciones'],
  ['practica', 'practica'],
  ['logros', 'logros'],
  ['perfil', 'perfil'],
  ['configuracion', 'configuracion'],
  ['informacion', 'informacion'],
] as const

for (const [width, height] of sizes) {
  test.describe(width + 'x' + height, () => {
    test.use({ viewport: { width, height }, reducedMotion: 'reduce' })
    test('las vistas caben y los controles quedan al alcance', async ({ page }, info) => {
      for (const [route, name] of views) {
        await page.goto('./#/' + route)
        await expect(page.getByRole('main')).toHaveAccessibleName(resolve('#/' + route).title)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        const surface = page.locator('.viewport')
        expect(await surface.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        )
        await expect(page.getByRole('main')).toHaveCSS('animation-name', 'none')
        if (info.project.name === 'chromium' && representative.includes(width)) {
          await page.evaluate(() => document.fonts.ready)
          await page.screenshot({
            path: 'test-results/fase-04/interfaz/' + width + 'x' + height + '/' + name + '.png',
            fullPage: width >= 960,
          })
        }
        if (width < 960) {
          const footer = page.getByRole('contentinfo')
          await footer.scrollIntoViewIfNeeded()
          // Browser scroll coordinates can land on a fractional CSS pixel.
          await expect(footer).toBeInViewport({ ratio: 0.98 })
          const bar = await page.getByRole('navigation', { name: 'Principal' }).boundingBox()
          expect(bar && Math.round(bar.y + bar.height)).toBe(height)
          expect(
            (await footer.boundingBox())!.y + (await footer.boundingBox())!.height,
          ).toBeLessThanOrEqual(bar!.y + 1)
        }
      }
      await page.goto('./#/inicio')
      const primary = page.getByRole('link', { name: 'Explorar mundos' })
      const bounds = await primary.boundingBox()
      expect(bounds?.height).toBeGreaterThanOrEqual(44)
      const fox = await page.getByRole('img', { name: /Questy/ }).boundingBox()
      const title = await page.getByRole('heading', { level: 1 }).evaluate((element) => {
        const text = document.createRange()
        text.selectNodeContents(element)
        const { right, bottom } = text.getBoundingClientRect()
        return { right, bottom }
      })
      expect(fox && (title.right <= fox.x + 1 || title.bottom <= fox.y + 1)).toBeTruthy()
      await page.getByRole('button', { name: '¿Cómo funciona?' }).click()
      const dialog = page.getByRole('dialog')
      expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
      await page.getByRole('button', { name: 'Cerrar' }).click()
      await expect(dialog).toBeHidden()
      await page.goto('./#/mundos?vista=lista')
      await expect(page.locator('.world-list li')).toHaveCount(12)
      const last = page.getByRole('link', { name: /La gran aventura matemática/ })
      await last.scrollIntoViewIfNeeded()
      await expect(last).toBeInViewport({ ratio: 0.99 })
      await last.click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'La gran aventura matemática',
      )
    })
  })
}
