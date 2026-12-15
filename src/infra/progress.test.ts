import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { afterEach, expect, it } from 'vitest'
import { startSession, current } from '../domain/education/session'
import { solutionResponse } from '../domain/education/question'
import { diagnosticPlan } from '../catalog/learning'
import { nextProbe } from '../domain/adaptive/diagnosis'
import { backup } from './backup'
import { sum } from '../catalog/pilots/arithmetic'
import {
  defaultPreferences,
  freshSave,
  profileGeneration,
  type Command,
} from '../domain/game/types'
import { wallet } from '../domain/game/reward-rules'
import { createRepository } from './progress'

const databases: ReturnType<typeof createRepository>[] = []
let number = 0
function repo(name = 'test-aq-' + number++) {
  const r = createRepository(name)
  databases.push(r)
  return r
}
afterEach(async () => {
  const names = new Set(databases.map((r) => r.db.name))
  databases.splice(0).forEach((r) => r.db.close())
  for (const name of names) await Dexie.delete(name)
})
const day = '2026-12-12'
const profile = (id = 'uno') => ({
  id,
  alias: 'Cometa',
  avatarId: 'questy',
  preferences: defaultPreferences,
})
const initial = () =>
  startSession(sum, {
    id: 'sesion',
    seed: 'sesion',
    count: 5,
    mode: 'practice',
    difficulty: 'beginner',
  })
const start = (): Command => ({
  type: 'start',
  activityId: sum.id,
  worldId: 'sumas',
  state: initial(),
  day,
})
const answer = (): Command => {
  const session = initial()
  return {
    type: 'step',
    day,
    sessionId: 'sesion',
    event: {
      type: 'submit',
      presentationId: current(session).id,
      revision: 0,
      at: day + 'T09:00:00.000Z',
      response: solutionResponse(current(session).question),
    },
  }
}

it('migra la versión 1 sin perder alias, avatar ni preferencias', async () => {
  const name = 'test-aq-migration'
  const legacy = new Dexie(name)
  legacy.version(1).stores({ profiles: '&id' })
  await legacy
    .table('profiles')
    .add({ id: 'uno', alias: 'Cometa', avatarId: 'buho', preferences: { reduceMotion: true } })
  legacy.close()
  const r = repo(name)
  expect(await r.load('uno')).toMatchObject({
    schemaVersion: 2,
    profile: {
      alias: 'Cometa',
      avatarId: 'buho',
      preferences: { reduceMotion: true, largeText: false },
    },
    history: [],
  })
})

it('detecta una sesión incompatible sin borrar la fila ni otro perfil válido', async () => {
  const r = repo()
  await r.save(freshSave(profile()), null)
  await r.save(freshSave(profile('dos')), null)
  await r.commit('uno', start())
  const before = (await r.load('uno'))!
  const broken = {
    ...before,
    state: {
      ...before.state,
      sessions: before.state.sessions.map((entry) => ({
        ...entry,
        state: { ...entry.state, index: 999 },
      })),
    },
  }
  await r.db.profiles.put(broken)
  await expect(r.load('uno')).rejects.toThrow(/incompatible/)
  let warnings = 0
  expect((await r.list(() => warnings++)).map((save) => save.id)).toEqual(['dos'])
  expect(warnings).toBe(1)
  expect(await r.db.profiles.get('uno')).toEqual(broken)
  expect((await r.load('dos'))?.id).toBe('dos')
})

it('serializa eventos de conexiones simultáneas y conserva intento, saldo y semilla exacta', async () => {
  const a = repo(),
    b = repo(a.db.name)
  await a.save(freshSave(profile()), null)
  await a.save(freshSave(profile('dos')), null)
  await a.commit('uno', start())
  await Promise.all([a.commit('uno', answer()), b.commit('uno', answer())])
  const load = await b.load('uno')
  const session = load!.state.sessions[0]!.state
  expect(session.attempts).toHaveLength(1)
  expect(current(session).question.key).toEqual(current(initial()).question.key)
  expect(current(session).question.response).toEqual(current(initial()).question.response)
  expect(wallet(load!.state.rewards).xp).toBe(10)
  expect((await b.load('dos'))?.state.sessions).toHaveLength(0)
})

it('una excepción posterior a guardar revierte intento y recompensa en el mismo commit', async () => {
  const r = repo()
  await r.save(freshSave(profile()), null)
  await r.commit('uno', start())
  const before = await r.load('uno')
  await expect(
    r.db.transaction('rw', r.db.profiles, async () => {
      await r.commit('uno', answer())
      throw new DOMException('Prueba de falta de espacio', 'QuotaExceededError')
    }),
  ).rejects.toMatchObject({ name: 'QuotaExceededError' })
  expect(await r.load('uno')).toEqual(before)
})

it('reabre desde disco, mezcla preferencias distintas y protege reemplazos y borrados atrasados', async () => {
  const a = repo(),
    b = repo(a.db.name)
  await a.save(freshSave(profile()), null)
  const original = (await a.load('uno'))!
  await Promise.all([
    a.preferences('uno', { largeText: true }),
    b.preferences('uno', { reduceMotion: true }),
  ])
  await expect(b.save(original, original.revision)).rejects.toThrow(/otra pestaña/)
  await expect(b.remove('uno', original.revision)).rejects.toThrow(/otra pestaña/)
  await a.commit('uno', start())
  a.db.close()
  const disk = await b.load('uno')
  expect(disk?.profile.preferences).toMatchObject({ largeText: true, reduceMotion: true })
  expect(disk?.state.sessions[0]?.status).toBe('active')
  await b.remove('uno', disk!.revision)
  await a.db.open()
  await expect(a.commit('uno', answer())).rejects.toThrow(/ya no está disponible/)
  expect(await b.load('uno')).toBeUndefined()
})

it('dos compras concurrentes del mismo objeto descuentan una sola vez', async () => {
  const a = repo(),
    b = repo(a.db.name)
  await a.save(freshSave(profile()), null)
  await a.commit('uno', start())
  for (let i = 0; i < 5; i++) {
    const state = (await a.load('uno'))!.state.sessions[0]!.state
    await a.commit('uno', {
      type: 'step',
      sessionId: 'sesion',
      day,
      event: {
        type: 'submit',
        response: solutionResponse(current(state).question),
        at: day + 'T09:00:00.000Z',
        presentationId: current(state).id,
        revision: state.revision,
      },
    })
    await a.commit('uno', {
      type: 'step',
      sessionId: 'sesion',
      day,
      event: { type: 'next', presentationId: current(state).id, revision: state.revision + 1 },
    })
  }
  const spend = { type: 'buy', itemId: 'brujula', day } as const
  await Promise.all([a.commit('uno', spend), b.commit('uno', spend)])
  const save = (await b.load('uno'))!
  expect(wallet(save.state.rewards).coins).toBe(0)
  expect(save.state.rewards.filter((r) => r.itemId === 'brujula')).toHaveLength(1)
  await expect(a.commit('uno', { type: 'buy', day, itemId: 'sol' })).rejects.toThrow(
    /faltan monedas/,
  )
  expect(await b.load('uno')).toEqual(save)
})

it('importar un historial más largo mantiene una revisión válida y descarta acciones previas al reemplazo', async () => {
  const db = repo()
  await db.save(freshSave(profile()), null)
  const before = (await db.load('uno'))!
  await db.commit('uno', start())
  await db.commit('uno', answer())
  const backup = (await db.load('uno'))!
  await db.remove('uno', backup.revision)
  await db.save(freshSave(profile()), null)
  await db.save(backup, 0)
  const restored = (await db.load('uno'))!
  expect(restored.revision).toBeGreaterThanOrEqual(restored.history.length)
  await expect(db.commit('uno', answer(), profileGeneration(before))).rejects.toThrow(/reemplazado/)
  expect(await db.load('uno')).toEqual(restored)
})

it('confirma un paso diagnóstico una sola vez entre pestañas y conserva el respaldo, el perfil y las recompensas', async () => {
  const first = repo('diagnostico-concurrente')
  const second = repo('diagnostico-concurrente')
  await first.save(freshSave(profile()), null)
  await first.save(freshSave(profile('otro')), null)
  await first.commit('uno', start())
  await first.commit('uno', answer())
  const previous = (await first.load('uno'))!
  const generation = profileGeneration(previous)
  const plan = diagnosticPlan('diagnostico', 'diagnostico')
  await first.commit('uno', { type: 'diagnostic-start', plan, day }, generation)
  const probe = nextProbe({ plan, answers: [], finished: false })!
  const command: Command = {
    type: 'diagnostic-step',
    diagnosisId: plan.id,
    move: {
      type: 'answer',
      probeId: probe.id,
      at: day + 'T10:00:00.000Z',
      response: solutionResponse(probe.question),
    },
    day,
  }
  await Promise.all([
    first.commit('uno', command, generation),
    second.commit('uno', command, generation),
  ])
  const saved = (await second.load('uno'))!
  const current = saved.state.learning!.diagnoses[0]!
  expect(current.answers).toHaveLength(1)
  expect(nextProbe(current)?.id).not.toBe(probe.id)
  expect(saved.state.rewards).toEqual(previous.state.rewards)
  expect((await second.load('otro'))?.state.learning).toBeUndefined()
  const original = backup.validateAndMigrate(backup.export(previous))
  const restored = backup.validateAndMigrate(backup.export(saved))
  expect(original.ok && restored.ok).toBe(true)
  if (!restored.ok) throw Error(restored.reason)
  expect(restored.data.state).toEqual(saved.state)
  const file = backup.export(saved)
  expect(JSON.parse(file).version).toBe(2)
  expect(JSON.parse(backup.export(previous)).version).toBe(1)
  expect(backup.validateAndMigrate(file.replace('"version":2', '"version":1')).ok).toBe(false)
  await first.save(restored.data, saved.revision)
  await expect(second.commit('uno', command, generation)).rejects.toThrow(/reemplazado/)
  expect((await first.load('uno'))?.state.learning?.diagnoses[0]?.answers).toHaveLength(1)
})

it('descarta edición, borrado y restauración obsoletos tras recrear el mismo perfil y revisión', async () => {
  const first = repo()
  const second = repo(first.db.name)
  const original = freshSave(profile())
  await first.save(original, null)
  const old = (await first.load('uno'))!
  await second.remove(old.id, old.revision, profileGeneration(old))
  await second.save(freshSave({ ...profile(), alias: 'Nube' }), null)
  const token = profileGeneration(old)
  await expect(first.edit(old.profile, old.revision, token)).rejects.toThrow(/reemplazado/)
  await expect(first.save(original, old.revision, token)).rejects.toThrow(/reemplazado/)
  await expect(first.remove(old.id, old.revision, token)).rejects.toThrow(/reemplazado/)
  expect((await second.load('uno'))?.profile.alias).toBe('Nube')
})
