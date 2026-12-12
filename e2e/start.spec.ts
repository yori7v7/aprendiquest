import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('arranque en el subdirectorio, recursos locales y teclado', async ({ page, baseURL }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (response) => {
    if (!response.ok() && response.status() !== 304) errors.push(response.url())
  })
  page.on('request', (request) => {
    if (request.url().startsWith('http') && !request.url().startsWith(baseURL!))
      errors.push(request.url())
  })
  await page.goto('./')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-MX')
  await expect(page.getByRole('banner')).toContainText('AprendiQuest')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('contentinfo')).toContainText(
    'Creado por Diego Yorel Castellán Silva',
  )
  await expect(page.getByText('© 2026 AprendiQuest')).toBeVisible()
  expect(
    await page.evaluate(() => Array.from(document.images).every((img) => img.naturalWidth > 0)),
  ).toBe(true)
  const open = page.getByRole('button', { name: 'Ver temas' })
  await page.keyboard.press('Tab')
  await expect(open).toBeFocused()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: '¿Qué aprenderás?' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('listitem')).toHaveCount(5)
  await expect(page.getByRole('button', { name: 'Cerrar' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(open).toBeFocused()
  expect(errors).toEqual([])
})

test('reglas automáticas WCAG A y AA en inicio y diálogo', async ({ page }) => {
  await page.goto('./')
  const check = async () => {
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(result.violations).toEqual([])
  }
  await check()
  await page.getByRole('button', { name: 'Ver temas' }).click()
  await check()
})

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
for (const [width, height] of sizes) {
  test('vista ' + width + 'x' + height, async ({ page }, info) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./')
    await page.evaluate(() => document.fonts.ready)
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    expect(await fits()).toBe(true)
    const title = await page.getByRole('heading', { level: 1 }).boundingBox()
    const art = await page.locator('main img').boundingBox()
    expect(
      title && art && (title.x + title.width <= art.x + 1 || title.y + title.height <= art.y),
    ).toBeTruthy()
    await page.screenshot({ path: info.outputPath('home.png'), fullPage: true })
    const button = page.getByRole('button', { name: 'Ver temas' })
    expect((await button.boundingBox())?.height).toBeGreaterThanOrEqual(44)
    await button.click()
    expect(await fits()).toBe(true)
    const modal = page.getByRole('dialog')
    expect(await modal.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    await page.getByRole('button', { name: 'Cerrar' }).click()
    await expect(modal).toBeHidden()
  })
}
