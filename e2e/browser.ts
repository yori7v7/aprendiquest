import { test as base, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
export { expect }

export async function expectLocalAssets(page: Page) {
  await expect(page.locator('main h1')).toBeVisible()
  const loaded = await page.evaluate(async () => {
    const fonts = await document.fonts.load('700 1rem Nunito', 'AprendiQuest')
    await Promise.all(Array.from(document.images, (image) => image.decode()))
    return fonts.some((font) => font.status === 'loaded')
  })
  expect(loaded).toBe(true)
}
export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('response', (r) => {
      if (!r.ok() && r.status() !== 304) errors.push(r.status() + ' ' + r.url())
    })
    page.on('requestfailed', (r) => errors.push(r.url()))
    page.on('request', (r) => {
      if (r.url().startsWith('http') && !r.url().startsWith(baseURL!)) errors.push(r.url())
    })
    await use(page)
    expect(errors).toEqual([])
  },
})
