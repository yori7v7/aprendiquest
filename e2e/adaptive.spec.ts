import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { test, expect, expectLocalAssets } from './browser'
import { activityFor } from '../src/catalog/activities'
import { freshSave, defaultPreferences } from '../src/domain/game/types'
import { applyCommand } from '../src/domain/game/apply'
import { startSession } from '../src/domain/education/session'
import { solutionResponse } from '../src/domain/education/question'
import { prepareReview } from '../src/domain/adaptive/review'
import { backup } from '../src/infra/backup'

const day = '2026-01-02'
const target = activityFor('num-value')!
const seed = '06000000-0000-4000-8000-000000000006'

async function profile(page: Page, alias: string) {
  await page.goto('./#/perfil')
  await page.getByLabel('Tu apodo', { exact: true }).fill(alias)
  await page.getByRole('button', { name: 'Crear perfil', exact: true }).click()
  await expect(page.getByRole('heading', { name: alias, exact: true })).toBeVisible()
}
async function snap(page: Page, engine: string, name: string) {
  if (engine !== 'chromium') return
  await expectLocalAssets(page)
  await page.screenshot({ path: 'test-results/fase-06/adaptacion/' + name + '.png' })
}
function fixture() {
  let save = freshSave({
    id: 'progreso-sintetico',
    alias: 'Estrella',
    avatarId: 'questy',
    preferences: defaultPreferences,
  })
  for (const [index, date] of [day, '2026-01-06'].entries()) {
    const id = 'historia-' + index
    const state = startSession(target, {
      id,
      seed: id,
      mode: 'assessment',
      difficulty: 'intermediate',
      count: index ? 5 : 10,
      ...(index ? { purpose: 'review' as const } : {}),
    })
    save = applyCommand(save, {
      type: 'start',
      activityId: target.id,
      worldId: target.worldId,
      state,
      day: date,
    })
    for (const [i, presentation] of state.queue.entries()) {
      save = applyCommand(save, {
        type: 'step',
        day: date,
        sessionId: id,
        event: {
          type: 'submit',
          revision: i * 2,
          presentationId: presentation.id,
          at: date + 'T14:00:00.000Z',
          response: solutionResponse(presentation.question),
        },
      })
      save = applyCommand(save, {
        type: 'step',
        day: date,
        sessionId: id,
        event: { type: 'next', revision: i * 2 + 1, presentationId: presentation.id },
      })
    }
  }
  return save
}
async function restore(page: Page) {
  const synthetic = fixture()
  await page.goto('./#/configuracion')
  await page.getByLabel('Archivo de respaldo', { exact: true }).setInputFiles({
    name: 'prueba-educativa.json',
    mimeType: 'application/json',
    buffer: Buffer.from(backup.export(synthetic)),
  })
  await page.getByRole('button', { name: 'Importar respaldo' }).click()
  await expect(page.getByText('Respaldo recuperado.', { exact: true })).toBeVisible()
  return synthetic
}

test('diagnóstico opcional, omisión, reanudación y reserva de ayuda en móvil', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#/diagnostico')
  await expect(page.getByRole('link', { name: 'Elegir un perfil' })).toBeVisible()
  await profile(page, 'Cometa')
  await page.goto('./#/diagnostico')
  await page.getByRole('button', { name: 'Comenzar diagnóstico' }).click()
  await expect(page.getByText('0 preguntas registradas', { exact: false })).toBeVisible()
  await snap(page, browserName, '01-diagnostico-movil')
  await page.getByRole('button', { name: 'Omitir pregunta', exact: true }).click()
  await expect(page.getByText('1 pregunta registrada', { exact: false })).toBeVisible()
  const prompt = await page.locator('.prompt').innerText()
  await page.getByRole('link', { name: 'Guardar y volver después' }).click()
  await expect(page.getByRole('link', { name: 'Continuar diagnóstico' })).toBeVisible()
  await page.goto('./#/ayuda')
  await page.getByRole('link', { name: 'Volver a mi evaluación' }).click()
  await expect(page.locator('.prompt')).toHaveText(prompt)
  await page.reload()
  await expect(page.locator('.prompt')).toHaveText(prompt)
  await page.getByRole('button', { name: 'Terminar con lo que respondí' }).click()
  await expect(page.getByRole('heading', { name: 'Resultados del diagnóstico' })).toBeVisible()
  await expect(page.getByText('Evidencia insuficiente', { exact: true })).toHaveCount(1)
  await expect(page.getByText('Sin evaluar', { exact: true })).toHaveCount(10)
  await page.getByRole('heading', { name: 'Resultados del diagnóstico' }).scrollIntoViewIfNeeded()
  await snap(page, browserName, '02-resultado-movil')
})

test('la ruta explica preparación, permite posponer y mantiene la práctica libre', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await profile(page, 'Cometa')
  await page.goto('./#/ruta')
  await expect(page.getByRole('heading', { name: 'Prepara la aventura final' })).toBeVisible()
  await page.getByLabel('Mundo que te gustaría explorar').selectOption('datos')
  const suggestions = page.getByRole('list', { name: 'Aventuras sugeridas' })
  await expect(suggestions.getByRole('heading', { name: 'Lee la tabla' })).toBeVisible()
  await snap(page, browserName, '03-ruta-escritorio')
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(axe.violations).toEqual([])
  await suggestions
    .getByRole('listitem')
    .filter({ hasText: 'Lee la tabla' })
    .getByRole('button', { name: 'Para mañana' })
    .press('Enter')
  await expect(suggestions.getByRole('heading', { name: 'Lee la tabla' })).toHaveCount(0)
  await page.reload()
  await expect(page.getByLabel('Mundo que te gustaría explorar')).toHaveValue('datos')
  await expect(suggestions.getByRole('heading', { name: 'Lee la tabla' })).toHaveCount(0)
  await page.goto('./#/practica/mission-final')
  await expect(page.getByRole('button', { name: 'Iniciar actividad' })).toBeVisible()
})

test('un respaldo con dominio demostrado ofrece repaso y conserva la sesión al recargar', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(
    (id) => Object.defineProperty(crypto, 'randomUUID', { value: () => id }),
    seed,
  )
  const synthetic = await restore(page)
  await page.goto('./#/mundos/numeros')
  await expect(page.getByRole('heading', { name: 'Progreso educativo' })).toBeVisible()
  await expect(page.getByText(/1 de \d+ objetivos con dominio actual/)).toBeVisible()
  await page.goto('./#/ruta')
  await expect(page.getByText('Dominio demostrado', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Empezar repaso' }).first().click()
  await expect(page.getByText('Repaso independiente', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Iniciar actividad' }).click()
  const known = new Set(
    synthetic.state.sessions.flatMap((row) =>
      row.state.queue.map(({ question }) => question.fingerprint),
    ),
  )
  const expected = prepareReview(target, { id: seed, seed, difficulty: 'intermediate' }, known)
  const prompt = expected.queue[0]!.question.prompt
  await expect(page.locator('.prompt')).toHaveText(prompt)
  await expect(page.getByRole('button', { name: 'Ver pista' })).toHaveCount(0)
  await snap(page, browserName, '04-repaso-escritorio')
  await page.reload()
  await page.getByRole('button', { name: 'Continuar sesión' }).click()
  await expect(page.locator('.prompt')).toHaveText(prompt)
  for (const [index, { question }] of expected.queue.entries()) {
    const [answer] = solutionResponse(question) as string[]
    await page.getByRole('textbox').fill(answer!)
    await page.getByRole('button', { name: 'Registrar respuesta' }).click()
    await page
      .getByRole('button', { name: index === 4 ? 'Ver resumen' : 'Siguiente ejercicio' })
      .click()
  }
  await expect(page.getByText('Repaso registrado en tu ruta.')).toBeVisible()
  await expect(page.locator('.earned-summary')).toHaveCount(0)
  await page.getByRole('link', { name: 'Volver a mi ruta' }).click()
  await expect(page.getByText('Dominio retenido', { exact: true })).toBeVisible()
  await page.getByText('Dominio retenido', { exact: true }).scrollIntoViewIfNeeded()
  await snap(page, browserName, '05-dominio-retenido')
})
