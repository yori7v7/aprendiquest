import { diagnosticPlan, learningGraph } from '../catalog/learning'
import { worlds } from '../catalog/math'
import type { DiagnosticMove } from '../domain/adaptive/diagnosis'
import { activityFor } from '../catalog/activities'
import { difficulties } from '../domain/education/generator'
import { startSession, type SessionEvent, type SessionSettings } from '../domain/education/session'
import { applyCommand } from '../domain/game/apply'
import { accessories } from '../domain/game/catalog'
import { isDay } from '../domain/game/dates'
import { checkProfile, isId } from '../domain/game/profile'
import { freshSave, type Command, type LocalProfile } from '../domain/game/types'
import type { BackupCodec } from '../domain/storage'

export const maxBackupBytes = 8 * 1024 * 1024
const tag = '$aqBigInt'

function bigIntJSON(_key: string, value: unknown): unknown {
  return typeof value === 'bigint' ? { [tag]: value.toString() } : value
}
function revive(key: string, value: unknown): unknown {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype')
    throw new Error('Clave no permitida.')
  if (value && typeof value === 'object' && tag in value) {
    const digits = value[tag]
    if (
      Object.keys(value).length !== 1 ||
      typeof digits !== 'string' ||
      !/^(?:0|-?[1-9]\d{0,39})$/.test(digits)
    )
      throw new Error('Número exacto inválido.')
    return BigInt(digits)
  }
  return value
}
export const encodeExact = (data: unknown) => JSON.stringify(data, bigIntJSON)
export const decodeExact = (json: string): unknown => JSON.parse(json, revive)

function record(value: unknown): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Se esperaba un registro.')
  return value as Record<string, unknown>
}
// Compara sin depender del orden de las claves del archivo.
function canonical(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']'
  if (value !== null && typeof value === 'object') {
    const fields = record(value)
    return (
      '{' +
      Object.keys(fields)
        .sort()
        .map((k) => JSON.stringify(k) + ':' + canonical(fields[k]))
        .join(',') +
      '}'
    )
  }
  return encodeExact(value)
}
function same(value: unknown, expected: unknown) {
  if (canonical(value) !== canonical(expected)) throw new Error('Campos o relaciones inesperados.')
}
function profileFrom(value: unknown) {
  const input = record(value),
    prefs = record(input.preferences)
  const profile = {
    id: input.id,
    alias: input.alias,
    avatarId: input.avatarId,
    preferences: {
      sound: prefs.sound,
      reduceMotion: prefs.reduceMotion,
      largeText: prefs.largeText,
      locale: prefs.locale,
    },
  } as LocalProfile
  same(input, profile)
  return checkProfile(profile)
}
const answerValid = (value: unknown) =>
  value === null ||
  typeof value === 'boolean' ||
  (typeof value === 'string' && value.length <= 40) ||
  (Array.isArray(value) &&
    value.length <= 100 &&
    value.every(
      (part) =>
        (typeof part === 'string' && part.length <= 40) ||
        (typeof part === 'number' && Number.isSafeInteger(part) && part >= 0 && part <= 100),
    ))

function readEvent(raw: unknown, sessionId: string): SessionEvent {
  const event = record(raw)
  if (
    !Number.isSafeInteger(event.revision) ||
    Number(event.revision) < 0 ||
    typeof event.presentationId !== 'string' ||
    !/^\d$/.test(event.presentationId.slice(sessionId.length + 1)) ||
    !event.presentationId.startsWith(sessionId + ':')
  )
    throw new Error('La presentación no pertenece a la sesión.')
  const base = { presentationId: event.presentationId, revision: Number(event.revision) }
  let command: SessionEvent
  if (event.type === 'submit') {
    if (
      !answerValid(event.response) ||
      typeof event.at !== 'string' ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(event.at) ||
      !Number.isFinite(Date.parse(event.at)) ||
      new Date(event.at).toISOString() !== event.at
    )
      throw new Error('Respuesta o fecha inválida.')
    command = { ...base, type: 'submit', at: event.at, response: event.response }
  } else if (event.type === 'hint' || event.type === 'retry' || event.type === 'next') {
    command = { ...base, type: event.type }
  } else throw new Error('Acción educativa desconocida.')
  same(raw, command)
  return command
}

function readStart(input: Record<string, unknown>, day: string, version: number): Command {
  const pilot = typeof input.activityId === 'string' ? activityFor(input.activityId) : undefined
  if (!pilot || pilot.worldId !== input.worldId) throw new Error('Actividad o mundo desconocido.')
  const settings = record(record(input.state).settings)
  const review = settings.purpose === 'review'
  if (
    (settings.purpose !== undefined &&
      (!review || version !== 2 || settings.mode !== 'assessment')) ||
    !isId(settings.id) ||
    !isId(settings.seed) ||
    !difficulties.some((value) => value === settings.difficulty) ||
    (settings.mode !== 'practice' && settings.mode !== 'assessment') ||
    settings.count !== (settings.mode === 'assessment' && !review ? 10 : 5)
  )
    throw new Error('Configuración de actividad inválida.')
  const state = startSession(pilot, {
    id: settings.id,
    seed: settings.seed,
    mode: settings.mode,
    count: settings.mode === 'assessment' && !review ? 10 : 5,
    ...(review ? { purpose: 'review' as const } : {}),
    difficulty: settings.difficulty as SessionSettings['difficulty'],
  })
  const expected = {
    type: 'start',
    day,
    activityId: pilot.id,
    worldId: pilot.worldId,
    state,
  } as const
  // Un respaldo de otra versión se rechaza sin modificar el perfil guardado.
  if (canonical(input) !== canonical(expected))
    throw new Error('No se puede verificar el ejercicio o su versión.')
  return expected
}

function validInstant(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === value
  )
}
function readDiagnosisMove(raw: unknown): DiagnosticMove {
  const input = record(raw)
  const { type, probeId, at, revision, response } = input
  let move: DiagnosticMove
  if (
    type === 'finish' &&
    Number.isInteger(revision) &&
    Number(revision) >= 0 &&
    Number(revision) <= 14
  )
    move = { type, revision: Number(revision) }
  else if (type === 'answer' && isId(probeId) && validInstant(at) && answerValid(response))
    move = { type, probeId, at, response }
  else if (type === 'skip' && isId(probeId) && validInstant(at)) move = { type, probeId, at }
  else throw new Error('Paso de diagnóstico inválido.')
  same(raw, move)
  return move
}
function readCommand(raw: unknown, version: number): Command {
  const input = record(raw)
  const { type, day, sessionId, itemId } = input
  if (!isDay(day)) throw new Error('Fecha de práctica inválida.')
  if (type === 'start') return readStart(input, day, version)
  let command: Command
  if (version === 2 && type === 'diagnostic-start') {
    const { id, seed } = record(input.plan)
    if (!isId(id) || !isId(seed)) throw new Error('Identidad diagnóstica inválida.')
    command = { type, day, plan: diagnosticPlan(id, seed) }
  } else if (version === 2 && type === 'diagnostic-step' && isId(input.diagnosisId)) {
    command = { type, day, diagnosisId: input.diagnosisId, move: readDiagnosisMove(input.move) }
  } else if (
    version === 2 &&
    type === 'select-world' &&
    (input.world === null ||
      (typeof input.world === 'string' && worlds.some((world) => world.id === input.world)))
  ) {
    command = { type, day, world: input.world }
  } else if (
    version === 2 &&
    type === 'defer-objective' &&
    typeof input.objectiveId === 'string' &&
    learningGraph().nodes.has(input.objectiveId)
  ) {
    command = { type, day, objectiveId: input.objectiveId }
  } else if (type === 'step' && isId(sessionId)) {
    command = { type, day, sessionId, event: readEvent(input.event, sessionId) }
  } else if (type === 'abandon' && isId(sessionId)) {
    command = { type, day, sessionId }
  } else if (
    (type === 'buy' || type === 'equip') &&
    typeof itemId === 'string' &&
    accessories.some((a) => a.id === itemId)
  ) {
    command = { type, day, itemId }
  } else if (type === 'equip' && itemId === null) {
    command = { type, day, itemId }
  } else throw new Error('Acción o accesorio no reconocido.')
  same(raw, command)
  return command
}

export const backup: BackupCodec = {
  export(save) {
    const serialized = encodeExact({
      format: 'aprendiquest',
      version: save.history.some(
        (command) =>
          ['diagnostic-start', 'diagnostic-step', 'select-world', 'defer-objective'].includes(
            command.type,
          ) ||
          (command.type === 'start' && command.state.settings.purpose === 'review'),
      )
        ? 2
        : 1,
      ruleVersion: 1,
      profile: save.profile,
      history: save.history,
    })
    if (new TextEncoder().encode(serialized).byteLength > maxBackupBytes)
      throw new Error('Este perfil supera el tamaño permitido para respaldos básicos.')
    return serialized
  },
  validateAndMigrate(input) {
    try {
      if (
        typeof input !== 'string' ||
        input.length > maxBackupBytes ||
        new TextEncoder().encode(input).byteLength > maxBackupBytes
      )
        throw new Error('El respaldo debe ser un archivo JSON de hasta 8 MiB.')
      const decoded = record(decodeExact(input))
      const { format, version, ruleVersion, profile, history } = decoded
      if (
        format !== 'aprendiquest' ||
        (version !== 1 && version !== 2) ||
        ruleVersion !== 1 ||
        Object.keys(decoded).length !== 5
      )
        throw new Error('Versión de respaldo no compatible.')
      if (!Array.isArray(history) || history.length > 30000) throw new Error('Historial inválido.')
      let state = freshSave(profileFrom(profile))
      const validated: Command[] = []
      for (const raw of history) {
        const command = readCommand(raw, version)
        const next = applyCommand(state, command)
        if (next === state)
          throw new Error('El historial contiene una acción repetida o fuera de orden.')
        validated.push(command)
        state = { ...next, history: [] }
      }
      return { ok: true, data: { ...state, history: validated } }
    } catch (error) {
      return {
        ok: false,
        reason: error instanceof Error ? error.message : 'No se pudo leer ese respaldo.',
      }
    }
  },
}
