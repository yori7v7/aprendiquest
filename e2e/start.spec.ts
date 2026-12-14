import { expect, expectLocalAssets, test } from './browser'
import { worlds } from '../src/catalog/math'
import { pages, link } from '../src/app/routes'
import AxeBuilder from '@axe-core/playwright'

test('arranque local, idioma, teclado, diálogo, foco y créditos', async ({ page }) => {
  await page.goto('./')
  await expectLocalAssets(page)
  await page.reload()
  await expectLocalAssets(page)
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-MX')
  await expect(page.getByRole('banner')).toContainText('AprendiQuest')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('contentinfo')).toContainText('Creado por Diego Yorel Castelán Silva')
  await expect(page.getByText('© 2026 AprendiQuest')).toBeVisible()
  expect(
    await page.evaluate(() => Array.from(document.images).every((img) => img.naturalWidth > 0)),
  ).toBe(true)
  await page.keyboard.press('Tab')
  await expect(page.getByText('Saltar al contenido')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await page.keyboard.press('Tab')
  const explore = page.getByRole('link', { name: 'Explorar mundos' })
  // WebKit can skip links in the default Tab order according to keyboard settings.
  if (await explore.evaluate((el) => el === document.activeElement))
    await page.keyboard.press('Tab')
  const open = page.getByRole('button', { name: '¿Cómo funciona?' })
  await expect(open).toBeFocused()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: '¿Cómo funciona?' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('listitem')).toHaveCount(5)
  await expect(page.getByRole('button', { name: 'Cerrar' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(open).toBeFocused()
  await explore.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Explora los mundos')
})

test('navega por cada sección, carga directa, recarga y recuperación', async ({ page }) => {
  await page.goto('./')
  await expectLocalAssets(page)
  for (const key of Object.keys(pages) as (keyof typeof pages)[]) {
    const target = link(key)
    const item = (key === 'ayuda' ? page.getByRole('main') : page.getByRole('banner')).getByRole(
      'link',
      { name: pages[key], exact: true },
    )
    await item.click()
    if (key === 'ayuda')
      await expect(
        page.getByRole('banner').getByRole('link', { name: 'Práctica', exact: true }),
      ).toHaveAttribute('aria-current', 'page')
    else await expect(item).toHaveAttribute('aria-current', 'page')
    await expect(page).toHaveTitle(pages[key] + ' · AprendiQuest')
    await expect(page).toHaveURL(new URL(target, page.url()).href)
    await expectLocalAssets(page)
    await page.reload()
    await expect(page.getByRole('main')).toHaveAccessibleName(pages[key])
    await expectLocalAssets(page)
    if (key === 'informacion')
      await expect(page.getByRole('main')).toContainText('Creado por Diego Yorel Castelán Silva')
    expect(await page.locator('progress,[role=progressbar],input[type=text]').count()).toBe(0)
    await expect(page.locator('main')).not.toContainText(
      /\d+\s*(XP|monedas|estrellas|días de racha)/i,
    )
    if (key === 'logros')
      await expect(page.getByRole('heading', { name: 'Álbum de logros' })).toBeVisible()
    if (key === 'perfil')
      await expect(page.getByRole('button', { name: 'Crear perfil' })).toBeVisible()
  }
  await page.goto('./#/mundos/perdido')
  await expect(page.getByText('No encontramos ese camino')).toBeVisible()
  await page.getByRole('link', { name: 'Explorar mundos' }).click()
  await expect(page.locator('.trail li')).toHaveCount(12)
})

test('mapa, lista, doce detalles, pistas y disponibilidad', async ({ page }) => {
  test.setTimeout(65000)
  await page.goto('./#/mundos')
  await expect(page.locator('.trail li')).toHaveCount(12)
  await page.getByRole('link', { name: 'Lista', exact: true }).click()
  await expect(page.locator('.world-list li')).toHaveCount(12)
  await expect(page.locator('.world-list .planned')).toHaveCount(0)
  await expect(page.locator('.world-list .available')).toHaveCount(12)
  for (const world of worlds) {
    await page.getByRole('link', { name: new RegExp(world.title) }).click()
    await expect(page).toHaveTitle(world.title + ' · AprendiQuest')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(world.title)
    await expect(page.locator('.goals li')).toHaveText(world.objectives.map((o) => o.title))
    await expect(page.locator('.tip')).toContainText(world.clue)
    await expect(page.locator('.world-labels .status')).toHaveText(
      world.availability === 'available' ? 'Disponible' : 'En preparación',
    )
    await expect(page.locator('main')).not.toContainText(/bloqueado|\d+ XP|%/)
    await expect(page.getByRole('navigation').getByText('Mundos')).toHaveAttribute(
      'aria-current',
      'page',
    )
    await page.getByRole('link', { name: 'Volver a la lista' }).click()
  }
})

test('historial, rutas directas y controles anterior y siguiente', async ({ page }) => {
  await page.goto('./#/mundos/numeros')
  await expectLocalAssets(page)
  await page.reload()
  await expectLocalAssets(page)
  await page.getByText('Siguiente').click()
  await expect(page).toHaveURL(/#\/mundos\/sumas$/)
  await page.goBack()
  await expect(page).toHaveTitle(/Reino de los números/)
  await page.goForward()
  await expect(page).toHaveTitle(/Bosque de las sumas/)
  await page.getByText('Anterior').click()
  await page.getByText('Volver al mapa').click()
  await expect(page.locator('.trail li')).toHaveCount(12)
})

test('preferencias de sesión y tacto', async ({ browser, baseURL }) => {
  const touch = await browser.newPage({
    baseURL: baseURL!,
    hasTouch: true,
    viewport: { width: 320, height: 568 },
  })
  try {
    await touch.goto('./#/configuracion')
    await expectLocalAssets(touch)
    await touch.getByLabel('Texto más grande').tap()
    await touch.getByLabel('Reducir movimiento').tap()
    await expect(touch.locator('.app')).toHaveAttribute('data-large', 'true')
    await expect(touch.locator('.app')).toHaveAttribute('data-motion', 'reduce')
    await expect(touch.locator('main')).toHaveCSS('animation-name', 'none')
    await touch.getByRole('navigation').getByRole('link', { name: 'Inicio', exact: true }).tap()
    await expect(touch.getByRole('main')).toHaveAccessibleName('Inicio')
    expect(await touch.locator('.viewport').evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(
      true,
    )
    await touch.getByRole('button', { name: '¿Cómo funciona?' }).tap()
    await touch.getByLabel('Cerrar').tap()
    await touch.reload()
    await expectLocalAssets(touch)
    await expect(touch.locator('.app')).toHaveAttribute('data-large', 'false')
  } finally {
    await touch.close()
  }
})

for (const route of [
  'inicio',
  'mundos',
  'mundos?vista=lista',
  'mundos/numeros',
  'mundos/fracciones',
  'practica',
  'logros',
  'perfil',
  'configuracion',
  'informacion',
]) {
  test('axe A y AA · ' + route, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./#/' + route)
    const check = async () => {
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(result.violations).toEqual([])
    }
    await check()
    if (route === 'inicio') {
      await page.getByRole('button', { name: '¿Cómo funciona?' }).click()
      await check()
    }
  })
}
