import type { Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from './browser'

const route = (path: string) => './#/' + path
async function snap(page: Page, engine: string, name: string) {
  if (engine === 'chromium') {
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({
      path: 'test-results/fase-05/perfiles/' + name + '.png',
      animations: 'disabled',
    })
  }
}
async function create(page: Page, alias: string) {
  await page.getByLabel('Tu apodo', { exact: true }).fill(alias)
  await page.getByRole('button', { name: 'Crear perfil', exact: true }).click()
  await expect(page.getByRole('heading', { name: alias, exact: true })).toBeVisible()
}
async function openSum(page: Page) {
  await page.goto(route('practica/sumar'))
  await expect(page.getByRole('heading', { name: 'Suma del bosque', exact: true })).toBeVisible()
}
async function solve(page: Page) {
  const values = (await page.locator('.prompt').innerText()).match(/\d+/g)!.map(Number)
  await page
    .getByRole('textbox', { name: 'Total', exact: true })
    .fill(String(values[0]! + values[1]!))
}
function loadDisk(page: Page) {
  return page.evaluate(async () => {
    const read = indexedDB.open('aprendiquest-local')
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      read.onsuccess = () => resolve(read.result)
      read.onerror = () => reject(read.error)
    })
    try {
      const query = db.transaction('profiles', 'readonly').objectStore('profiles').getAll()
      const rows = await new Promise<typeof query.result>((resolve, reject) => {
        query.onsuccess = () => resolve(query.result)
        query.onerror = () => reject(query.error)
      })
      return rows.map((row) => ({
        alias: row.profile.alias,
        sessions: row.state.sessions.map(
          (s: {
            status: string
            state: {
              attempts: unknown[]
              queue: Array<{
                question: {
                  key: unknown
                  response: { fields?: Array<{ expected: { numerator: unknown } }> }
                }
              }>
            }
          }) => ({
            status: s.status,
            count: s.state.attempts.length,
            key: s.state.queue[0]?.question.key,
            exact: typeof s.state.queue[0]?.question.response.fields?.[0]?.expected.numerator,
          }),
        ),
        rewards: row.state.rewards.map((r: { kind: string; amount: number; itemId?: string }) => ({
          kind: r.kind,
          amount: r.amount,
          itemId: r.itemId,
        })),
      })) as Array<{
        alias: string
        sessions: Array<{
          status: string
          count: number
          key: { seed: string; generatorVersion: string }
          exact: string
        }>
        rewards: Array<{ kind: string; amount: number; itemId?: string }>
      }>
    } finally {
      db.close()
    }
  })
}

test.describe('móvil', () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  test('incorporación, edición, selección y eliminación confirmada', async ({
    page,
    browserName,
  }) => {
    await page.goto(route('perfil'))
    await expect(page.getByRole('heading', { name: 'Ponle un apodo a tu aventura' })).toBeVisible()
    await snap(page, browserName, '01-incorporacion')
    await create(page, 'Cometa')
    await page.getByRole('heading', { name: 'Perfil', exact: true }).scrollIntoViewIfNeeded()
    await snap(page, browserName, '02-perfil')
    await page.getByRole('button', { name: 'Editar perfil' }).click()
    await page.getByLabel('Tu apodo', { exact: true }).fill('Cometa azul')
    await page.getByRole('radio', { name: /Búho/ }).check()
    await page.getByRole('button', { name: 'Guardar cambios' }).click()
    await expect(page.getByRole('heading', { name: 'Cometa azul' })).toBeVisible()
    await page.getByRole('button', { name: 'Añadir un perfil' }).click()
    await create(page, 'Estrella')
    await page.getByLabel('Perfil activo', { exact: true }).selectOption({ label: 'Cometa azul' })
    await expect(page.getByRole('heading', { name: 'Cometa azul' })).toBeVisible()
    await expect(page.getByRole('img', { name: 'Búho', exact: true })).toBeVisible()
    page.once('dialog', (dialog) => dialog.dismiss())
    await page.getByRole('button', { name: 'Eliminar perfil' }).click()
    await expect(page.getByRole('heading', { name: 'Cometa azul' })).toBeVisible()
    page.once('dialog', (dialog) => dialog.accept())
    await page.getByRole('button', { name: 'Eliminar perfil' }).click()
    await expect(page.getByRole('option', { name: 'Cometa azul' })).toHaveCount(0)
    await expect(page.getByRole('option', { name: 'Estrella' })).toHaveCount(1)
    expect(await page.locator('.viewport').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    )
    const accessibility = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(accessibility.violations).toEqual([])
  })
})

test('recarga conserva pregunta, versión, semilla e intento errado de evaluación y aísla otro perfil', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto(route('perfil'))
  await create(page, 'Cometa')
  await openSum(page)
  await page.getByLabel('Modo', { exact: true }).selectOption('assessment')
  await page.getByRole('button', { name: 'Iniciar actividad' }).click()
  const prompt = await page.locator('.prompt').innerText()
  await page.getByRole('textbox', { name: 'Total', exact: true }).fill('0')
  await page.getByRole('button', { name: 'Registrar respuesta' }).click()
  await expect(page.getByRole('heading', { name: 'Respuesta registrada' })).toBeVisible()
  const first = (await loadDisk(page))[0]!.sessions[0]!
  expect(first).toMatchObject({ count: 1, exact: 'bigint', key: { generatorVersion: '1' } })
  expect(first.key.seed).toBeTruthy()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Sesión guardada' })).toBeVisible()
  await snap(page, browserName, '07-recuperacion')
  await page.getByRole('button', { name: 'Continuar sesión' }).click()
  await expect(page.getByRole('heading', { name: 'Respuesta registrada' })).toBeVisible()
  await expect(page.locator('.prompt')).toHaveText(prompt)
  await expect(page.getByRole('button', { name: /pista|volver a intentar/i })).toHaveCount(0)
  expect((await loadDisk(page))[0]!.sessions[0]).toEqual(first)
  await page.getByRole('navigation').getByRole('link', { name: 'Perfil' }).click()
  await page.getByRole('button', { name: 'Añadir un perfil' }).click()
  await create(page, 'Estrella')
  await openSum(page)
  await expect(page.getByRole('button', { name: 'Iniciar actividad' })).toBeVisible()
  await page.getByRole('navigation').getByRole('link', { name: 'Perfil' }).click()
  await page.getByLabel('Perfil activo', { exact: true }).selectOption({ label: 'Cometa' })
  await openSum(page)
  await expect(page.getByRole('heading', { name: 'Sesión guardada' })).toBeVisible()
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Abandonar sesión' }).click()
  await expect(page.getByRole('button', { name: 'Iniciar actividad' })).toBeVisible()
  const all = await loadDisk(page)
  expect(all.find((row) => row.alias === 'Cometa')?.sessions[0]).toMatchObject({
    status: 'abandoned',
    count: 1,
  })
  expect(all.find((row) => row.alias === 'Estrella')?.sessions).toHaveLength(0)
})

test('dos pestañas confirman solo un resultado y una compra, y conservan equipamiento', async ({
  page,
  context,
  browserName,
}) => {
  // Este recorrido usa dos pestañas y completa una sesión antes de verificar la compra.
  test.setTimeout(60_000)
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(route('perfil'))
  await create(page, 'Cometa')
  await openSum(page)
  await page.getByRole('button', { name: 'Iniciar actividad' }).click()
  const other = await context.newPage()
  try {
    await openSum(other)
    await other.getByRole('button', { name: 'Continuar sesión' }).click()
    await Promise.all([solve(page), solve(other)])
    await Promise.all(
      [page, other].map((tab) =>
        tab.locator('.question-panel form').evaluate((form) => {
          form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
          form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
        }),
      ),
    )
    await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
    await expect(other.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
    expect((await loadDisk(page))[0]!.sessions[0]!.count).toBe(1)
    for (let i = 1; i <= 5; i++) {
      await page
        .getByRole('button', { name: i === 5 ? 'Ver resumen' : 'Siguiente ejercicio' })
        .click()
      if (i < 5) {
        await expect(
          page.getByRole('heading', { name: 'Ejercicio ' + (i + 1) + ' de 5', exact: true }),
        ).toBeVisible()
        await solve(page)
        await page.getByRole('button', { name: 'Comprobar' }).click()
        await expect(page.getByRole('heading', { name: '¡Bien hecho!' })).toBeVisible()
      }
    }
    await expect(page.getByText('+70 XP · +5 monedas · +3 estrellas')).toBeVisible()
    await snap(page, browserName, '04-recompensas')
    await page.goto(route('perfil'))
    await expect(page.getByText('70 XP', { exact: true })).toBeVisible()
    await snap(page, browserName, '03-experiencia')
    await Promise.all([page.goto(route('logros')), other.goto(route('logros'))])
    await expect(page.getByText('Conseguido', { exact: true })).toHaveCount(3)
    await snap(page, browserName, '05-logros')
    const purchases = await Promise.all(
      [page, other].map((tab) =>
        tab.getByRole('button', { name: 'Comprar Brújula violeta', exact: true }).elementHandle(),
      ),
    )
    await Promise.all(
      purchases.map((button) =>
        button!.evaluate((element) => (element as HTMLButtonElement).click()),
      ),
    )
    await expect(page.getByText('Saldo disponible · 0 monedas virtuales.')).toBeVisible()
    expect(
      (await loadDisk(page))[0]!.rewards.filter((r) => r.kind === 'coins' && r.amount < 0),
    ).toHaveLength(1)
    const equip = page.getByRole('button', { name: 'Equipar Brújula violeta', exact: true })
    if (await equip.count()) await equip.click()
    await expect(
      page.getByRole('button', { name: 'Desequipar Brújula violeta', exact: true }),
    ).toBeVisible()
    await page.reload()
    await expect(
      page.getByRole('button', { name: 'Desequipar Brújula violeta', exact: true }),
    ).toBeVisible()
    await page.getByRole('heading', { name: 'Tienda e inventario' }).scrollIntoViewIfNeeded()
    await snap(page, browserName, '06-tienda')
  } finally {
    await other.close()
  }
})

test('preferencias después de recarga, respaldo válido e inválido y reemplazo confirmado', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(route('perfil'))
  await create(page, 'Cometa')
  await page.goto(route('configuracion'))
  await page.getByLabel('Texto más grande').check()
  await page.getByLabel('Reducir movimiento').check()
  await expect(page.locator('.app')).toHaveAttribute('data-motion', 'reduce')
  await expect(page.locator('.app')).toHaveAttribute('data-large', 'true')
  await expect(page.getByText('Guardando ajustes…', { exact: true })).toBeHidden()
  await page.reload()
  await expect(page.getByLabel('Texto más grande')).toBeChecked()
  await expect(page.getByLabel('Reducir movimiento')).toBeChecked()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar respaldo' }).click()
  const bytes = await readFile(await (await download).path())
  const file = page.getByLabel('Archivo de respaldo', { exact: true })
  await file.setInputFiles({
    name: 'incorrecto.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"format":"aprendiquest","version":999}'),
  })
  await page.getByRole('button', { name: 'Importar respaldo' }).click()
  await expect(page.getByRole('alert')).toContainText('Respaldo inválido')
  await page.goto(route('perfil'))
  await expect(page.getByRole('heading', { name: 'Cometa', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Editar perfil' }).click()
  await page.getByLabel('Tu apodo', { exact: true }).fill('Cometa nuevo')
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(page.getByRole('heading', { name: 'Cometa nuevo', exact: true })).toBeVisible()
  await page.goto(route('configuracion'))
  await file.setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer: bytes })
  page.once('dialog', (dialog) => dialog.dismiss())
  await page.getByRole('button', { name: 'Importar respaldo' }).click()
  expect((await loadDisk(page))[0]!.alias).toBe('Cometa nuevo')
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Importar respaldo' }).click()
  await expect(page.getByText('Respaldo recuperado.', { exact: true })).toBeVisible()
  expect((await loadDisk(page))[0]!.alias).toBe('Cometa')
  await page.getByRole('heading', { name: 'Configuración', exact: true }).scrollIntoViewIfNeeded()
  await snap(page, browserName, '08-configuracion')
})

test('migración real de IndexedDB conserva alias y preferencias de la versión 1', async ({
  page,
}) => {
  await page.goto('./licenses.txt')
  await page.evaluate(async () => {
    const request = indexedDB.open('aprendiquest-local', 10)
    request.onupgradeneeded = () => {
      const profiles = request.result.createObjectStore('profiles', { keyPath: 'id' })
      profiles.add({
        id: 'legacy',
        alias: 'Estrella',
        avatarId: 'buho',
        preferences: { reduceMotion: true },
      })
    }
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    db.close()
  })
  await page.goto(route('perfil'))
  await page.getByLabel('Perfil activo', { exact: true }).selectOption({ label: 'Estrella' })
  await expect(page.getByRole('heading', { name: 'Estrella', exact: true })).toBeVisible()
  await page.goto(route('configuracion'))
  await expect(page.getByLabel('Reducir movimiento')).toBeChecked()
  await expect(page.getByLabel('Texto más grande')).not.toBeChecked()
})
