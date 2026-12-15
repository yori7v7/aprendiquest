import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { test, expect, expectLocalAssets } from './browser'
import { activityFor } from '../src/catalog/activities'
import { applyCommand } from '../src/domain/game/apply'
import { defaultPreferences, freshSave, type LocalSave } from '../src/domain/game/types'
import { current, startSession, type SessionEvent } from '../src/domain/education/session'
import { solutionResponse } from '../src/domain/education/question'
import { backup } from '../src/infra/backup'

const day = '2026-01-03'
function fixture(adaptive: boolean, reserve: boolean) {
  let save = freshSave({
    id: 'acompanamiento',
    alias: 'Cometa',
    avatarId: 'questy',
    preferences: defaultPreferences,
  })
  const session = (
    activityId: string,
    count: number,
    mode: 'practice' | 'assessment',
    finish = true,
  ) => {
    const activity = activityFor(activityId)!
    const state = startSession(activity, {
      id: activityId,
      seed: activityId,
      mode,
      count,
      difficulty: 'intermediate',
    })
    save = applyCommand(save, { type: 'start', day, activityId, worldId: activity.worldId, state })
    const send = (
      make: (base: Pick<SessionEvent, 'revision' | 'presentationId'>) => SessionEvent,
    ) => {
      const session = save.state.sessions.find(({ activityId: id }) => id === activityId)!.state
      save = applyCommand(save, {
        type: 'step',
        day,
        sessionId: state.settings.id,
        event: make({
          revision: session.revision,
          presentationId: current(session).id,
        }),
      })
    }
    for (const [i, { question }] of state.queue.entries()) {
      const at = day + 'T16:00:00.000Z'
      if (activityId === 'num-value' && i === 0) send((base) => ({ ...base, type: 'hint' }))
      if (activityId === 'num-value' && i > 0) {
        send((base) => ({ ...base, type: 'submit', at, response: ['999999'] }))
        if (i === 1) send((base) => ({ ...base, type: 'retry' }))
      }
      if (activityId !== 'num-value' || i < 2)
        send((base) => ({ ...base, type: 'submit', at, response: solutionResponse(question) }))
      if (!finish) break
      send((base) => ({ ...base, type: 'next' }))
    }
  }
  session('num-value', 5, 'practice')
  session('data-count', 10, 'assessment')
  if (reserve) session('res-meaning', 10, 'assessment', false)
  if (adaptive) save = applyCommand(save, { type: 'select-world', world: 'numeros', day })
  return save
}

async function importBackup(page: Page, input: LocalSave | string) {
  const exported = typeof input === 'string' ? input : backup.export(input)
  await page.getByLabel('Archivo de respaldo').setInputFiles({
    name: 'progreso-sintetico.json',
    mimeType: 'application/json',
    buffer: Buffer.from(exported),
  })
  await page.getByRole('button', { name: 'Importar respaldo' }).click()
  await expect(page.getByText('Respaldo recuperado.')).toBeVisible()
}

async function downloaded(page: Page) {
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar respaldo' }).click()
  const file = await pending
  return readFile((await file.path())!, 'utf8')
}

test('consulta cifras reales, filtra los mundos y conserva el respaldo al consultar', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#/configuracion')
  await importBackup(page, fixture(false, false))
  const before = await downloaded(page)
  expect(JSON.parse(before).version).toBe(1)
  await page.goto('./#/perfil')
  await page.getByRole('link', { name: 'Panel de acompañamiento' }).click()
  await expect(page.getByRole('heading', { name: 'Acompañamiento' })).toBeVisible()
  await expect(page.locator('.companion-worlds li')).toHaveCount(12)
  await expect(page.getByText('11 de 15 ejercicios distintos respondidos')).toBeVisible()
  await expect(
    page.getByText(
      'De los 12 resueltos, 10 en evaluación independiente, 2 con pistas o tras corregir y 0 en práctica sin pistas.',
    ),
  ).toBeVisible()
  const violations = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(violations.violations).toEqual([])
  if (browserName === 'chromium') {
    await expectLocalAssets(page)
    await page.screenshot({ path: 'test-results/fase-07/panel-escritorio.png', fullPage: true })
  }
  const world = page.getByLabel('Filtrar por mundo')
  await world.selectOption('numeros')
  await expect(page.getByText('1 de 5 ejercicios distintos respondidos')).toBeVisible()
  await expect(page.getByText(/Temas que conviene reforzar/)).toBeVisible()
  await page.getByText(/Ver los \d+ objetivos/).click()
  await expect(page.getByText('Aprendiendo · Conviene reforzar', { exact: true })).toBeVisible()
  await expect(page.getByText('Dificultad sugerida', { exact: false })).toBeVisible()
  await expect(page.locator('.companion-worlds li')).toHaveCount(1)
  const recommendation = page
    .getByRole('list', { name: 'Recomendaciones' })
    .getByRole('link')
    .first()
  await recommendation.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#\/practica\//)
  // El hash cambia antes de que termine de cargar la actividad recomendada.
  await expect(page.getByRole('button', { name: 'Iniciar actividad' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Acompañamiento' })).toBeVisible()
  await page.reload()
  await expect(page.getByText('11 de 15 ejercicios distintos respondidos')).toBeVisible()
  await page.getByRole('link', { name: 'Preferencias y respaldos' }).click()
  expect(await downloaded(page)).toBe(before)
})

test('aísla perfiles, recupera respaldo v2 y reserva la evaluación abierta en móvil', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#/tutores')
  await page.getByRole('link', { name: 'Ir a Perfil' }).click()
  await page.getByLabel('Tu apodo', { exact: true }).fill('Nube')
  await page.getByRole('button', { name: 'Crear perfil', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Nube', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Panel de acompañamiento' }).click()
  await expect(page.getByText('Sin respuestas', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Preferencias y respaldos' }).click()
  const data = backup.export(fixture(true, true))
  expect(JSON.parse(data).version).toBe(2)
  await importBackup(page, data)
  await page.goto('./#/tutores')
  await expect(page.getByText('11 de 15 ejercicios distintos respondidos')).toBeVisible()
  await expect(
    page.getByText('Los resultados de una evaluación en curso se mostrarán al terminarla.'),
  ).toBeVisible()
  await expect(page.getByRole('list', { name: 'Sesiones recientes' }).locator('li')).toHaveCount(2)
  await page.getByLabel('Filtrar por mundo').selectOption('numeros')
  await expect(page.locator('a[href*="#/practica/"]')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  if (browserName === 'chromium') {
    await page.setViewportSize({ width: 390, height: 844 })
    await expectLocalAssets(page)
    await page.screenshot({ path: 'test-results/fase-07/panel-movil.png', fullPage: true })
  }
  await page.getByRole('link', { name: 'Cambiar o eliminar perfil' }).click()
  await page.getByLabel('Perfil activo').selectOption({ label: 'Nube' })
  await page.getByRole('link', { name: 'Panel de acompañamiento' }).click()
  await expect(page.getByText('Sin respuestas', { exact: true })).toBeVisible()
  await expect(
    page.getByText('Los resultados de una evaluación en curso se mostrarán al terminarla.'),
  ).toHaveCount(0)
})
