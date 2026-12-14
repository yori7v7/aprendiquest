import { ComplementInput } from './ComplementInput'
import type { Model } from '../../domain/education/models'
import { display } from '../../catalog/lessons/shared'
import type { ResponseSpec } from '../../domain/education/question'
import type { NumberFormat } from '../../domain/math/exact'

export type Draft = string | boolean | readonly string[] | readonly number[] | null
export function initialDraft(spec: ResponseSpec): Draft {
  if (spec.kind === 'clock' || spec.kind === 'basket') return ['', '']
  if (spec.kind === 'select') return []
  if (spec.kind === 'number' || spec.kind === 'fraction' || spec.kind === 'procedure')
    return spec.fields.map(() => '')
  if (spec.kind === 'match') return spec.rows.map(() => '')
  if (spec.kind === 'order' || spec.kind === 'visual') return []
  return null
}

const formatHelp: Record<NumberFormat, string> = {
  natural: 'Escribe un número entero sin separadores.',
  decimal: 'Usa punto o coma y hasta dos decimales, sin signo de pesos.',
  fraction: 'Usa una diagonal entre numerador y denominador.',
  irreducible: 'Usa una diagonal y simplifica la fracción.',
}

export function AnswerInput({
  spec,
  draft,
  change,
  model,
}: {
  spec: ResponseSpec
  draft: Draft
  change: (response: Draft) => void
  model?: Model | undefined
}) {
  if (
    ['clock', 'basket', 'scaled-line', 'select'].includes(spec.kind) ||
    (spec.kind === 'visual' && (model?.kind === 'portions' || model?.kind === 'hundred'))
  )
    return <ComplementInput spec={spec} draft={draft} change={change} model={model} />
  if (spec.kind === 'choice' || spec.kind === 'boolean') {
    const options =
      spec.kind === 'choice'
        ? spec.options.map((option) => ({ label: option.label, value: option.id }))
        : [
            { label: 'Verdadero', value: true },
            { label: 'Falso', value: false },
          ]
    return (
      <fieldset className="answers">
        <legend>Elige una respuesta</legend>
        <div className="option-grid">
          {options.map((option, i) => (
            <label className="answer-option" key={String(option.value)}>
              <input
                type="radio"
                name="respuesta"
                checked={draft === option.value}
                onChange={() => change(option.value)}
              />
              <span>
                <small>{String.fromCharCode(65 + i)}</small>
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    )
  }
  if (spec.kind === 'match') {
    const values = draft as readonly string[]
    return (
      <fieldset className="answers">
        <legend>Une cada pareja</legend>
        <div className="match-grid">
          {spec.rows.map((row, i) => (
            <label key={row.label}>
              <span>{row.label}</span>
              <select
                value={values[i]}
                onChange={(e) =>
                  change(values.map((value, j) => (i === j ? e.target.value : value)))
                }
              >
                <option value="">Elige un número</option>
                {spec.options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </fieldset>
    )
  }
  if (spec.kind === 'line') {
    return (
      <fieldset className="answers">
        <legend>Elige una marca</legend>
        <div className="line-answer">
          {spec.marks.map((mark, i) => (
            <label key={mark} className="line-mark">
              <input
                type="radio"
                name="recta"
                aria-label={
                  i === 0 || i === spec.marks.length - 1 ? display(mark) : 'Marca ' + (i + 1)
                }
                checked={draft === String(i)}
                onChange={() => change(String(i))}
              />
              <span>{i === 0 || i === spec.marks.length - 1 ? display(mark) : i + 1}</span>
            </label>
          ))}
        </div>
      </fieldset>
    )
  }
  if (spec.kind === 'number' || spec.kind === 'fraction' || spec.kind === 'procedure') {
    const values = draft as readonly string[]
    const procedure = spec.kind === 'procedure'
    return (
      <fieldset
        className="answers"
        aria-describedby={procedure ? 'formato-procedimiento' : undefined}
      >
        <legend>{procedure ? 'Completa el procedimiento' : 'Escribe tu respuesta'}</legend>
        {procedure && (
          <p className="procedure-help" id="formato-procedimiento">
            {spec.fields.some((field) => field.format === 'decimal')
              ? 'En pesos y resultados decimales usa punto o coma.'
              : 'Escribe números enteros.'}
          </p>
        )}
        <div className={procedure ? 'input-grid procedure-fields' : 'input-grid'}>
          {spec.fields.map((field, i) => (
            <div key={field.label}>
              <label htmlFor={'respuesta-' + i}>{field.label}</label>
              <input
                id={'respuesta-' + i}
                type="text"
                maxLength={40}
                aria-describedby={procedure ? undefined : 'formato-' + i}
                autoComplete="off"
                inputMode={
                  field.format === 'natural'
                    ? 'numeric'
                    : field.format === 'decimal'
                      ? 'decimal'
                      : 'text'
                }
                value={values[i] ?? ''}
                onChange={(e) => change(values.map((part, j) => (i === j ? e.target.value : part)))}
              />
              {!procedure && <small id={'formato-' + i}>{formatHelp[field.format]}</small>}
            </div>
          ))}
        </div>
      </fieldset>
    )
  }
  if (spec.kind === 'visual') {
    const selected = draft as readonly number[]
    const columns = spec.parts <= 5 ? spec.parts : spec.parts === 10 ? 5 : 3
    return (
      <fieldset className="answers">
        <legend>Marca las partes que necesitas</legend>
        <div
          className="fraction-grid"
          style={{ gridTemplateColumns: 'repeat(' + columns + ', minmax(0, 1fr))' }}
        >
          {Array.from({ length: spec.parts }, (_, i) => (
            <button
              type="button"
              className="part"
              key={i}
              aria-label={'Parte ' + (i + 1)}
              aria-pressed={selected.includes(i)}
              onClick={() =>
                change(selected.includes(i) ? selected.filter((j) => j !== i) : [...selected, i])
              }
            >
              {selected.includes(i) ? '✓' : i + 1}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {selected.length} de {spec.parts} partes marcadas
        </p>
      </fieldset>
    )
  }
  if (spec.kind === 'order') {
    const selected = draft as readonly string[]
    return (
      <fieldset className="answers">
        <legend>{spec.descending ? 'Elige primero el mayor' : 'Elige primero el menor'}</legend>
        <div className="order-items">
          {spec.items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="order-item"
              disabled={selected.includes(item.id)}
              onClick={() => change([...selected, item.id])}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          Tu orden:{' '}
          {selected.map((id) => spec.items.find((item) => item.id === id)?.label).join(' → ') ||
            'todavía vacío'}
        </p>
        <button
          type="button"
          className="action text"
          disabled={!selected.length}
          onClick={() => change(selected.slice(0, -1))}
        >
          Deshacer selección
        </button>
      </fieldset>
    )
  }
  return null
}
