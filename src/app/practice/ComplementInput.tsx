import type { Model } from '../../domain/education/models'
import type { ResponseSpec } from '../../domain/education/question'
import type { Draft } from './AnswerInput'
import { ClockDraft, Hundred, Portions, pesos } from './ComplementPanel'

export function ComplementInput({
  spec,
  draft,
  change,
  model,
}: {
  spec: ResponseSpec
  draft: Draft
  change: (value: Draft) => void
  model?: Model | undefined
}) {
  if (spec.kind === 'scaled-line' && spec.labels.length > 6) {
    const marker = Number(draft ?? 0)
    return (
      <fieldset className="answers">
        <legend>{spec.caption}</legend>
        <label className="aq-range">
          Marca en la recta
          <input
            type="range"
            min="0"
            max={spec.labels.length - 1}
            value={marker}
            aria-valuetext={spec.labels[marker]}
            onChange={(event) => change(event.target.value)}
          />
        </label>
        <p>
          {spec.labels[0]} → {spec.labels.at(-1)}
        </p>
        <output aria-live="polite">
          Marca elegida: {draft === null ? 'elige una marca' : spec.labels[marker]}
        </output>
        <button type="button" className="action secondary" onClick={() => change('0')}>
          Elegir el extremo izquierdo
        </button>
      </fieldset>
    )
  }
  if (spec.kind === 'scaled-line')
    return (
      <fieldset className="answers">
        <legend>{spec.caption}</legend>
        <div
          className="line-answer"
          style={{ gridTemplateColumns: 'repeat(' + spec.labels.length + ',minmax(0,1fr))' }}
        >
          {spec.labels.map((label, i) => (
            <label className="line-mark" key={label}>
              <input
                type="radio"
                name="escala"
                checked={draft === String(i)}
                onChange={() => change(String(i))}
                aria-label={i === 0 || i === spec.labels.length - 1 ? label : 'Marca ' + i}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    )
  if (spec.kind === 'select') {
    const selected = draft as readonly string[]
    return (
      <fieldset className="answers">
        <legend>Selecciona todas las opciones que corresponden</legend>
        <div className="aq-checkboxes">
          {spec.items.map(({ id, label }) => (
            <label key={id}>
              <input
                type="checkbox"
                checked={selected.includes(id)}
                onChange={() =>
                  change(
                    selected.includes(id)
                      ? selected.filter((key) => key !== id)
                      : [...selected, id],
                  )
                }
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    )
  }
  if (spec.kind === 'clock') {
    const time = draft as readonly string[]
    return (
      <fieldset className="answers">
        <legend>Escribe la hora en formato de 24 horas</legend>
        {model?.kind !== 'clock' && <ClockDraft draft={time} />}
        <div className="input-grid">
          {['Horas (0–23)', 'Minutos (0–59)'].map((label, i) => (
            <label key={label}>
              {label}
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={time[i] ?? ''}
                onChange={(e) => change(time.map((v, j) => (i === j ? e.target.value : v)))}
              />
            </label>
          ))}
        </div>
      </fieldset>
    )
  }
  if (spec.kind === 'basket' && model?.kind === 'shopping') {
    const [total = '', changeDue = '', ...selected] = draft as readonly string[]
    return (
      <fieldset className="answers">
        <legend>Elige productos y registra tu cuenta</legend>
        <p>Pago con {pesos(model.bill)} de práctica.</p>
        <div className="aq-checkboxes">
          {model.products.map(({ id, label, cents }) => (
            <label key={id}>
              <input
                type="checkbox"
                checked={selected.includes(id)}
                onChange={() =>
                  change([
                    total,
                    changeDue,
                    ...(selected.includes(id)
                      ? selected.filter((key) => key !== id)
                      : [...selected, id]),
                  ])
                }
              />
              {label} <span>{pesos(cents)}</span>
            </label>
          ))}
        </div>
        <div className="input-grid">
          <label>
            Total en pesos
            <input
              type="text"
              inputMode="decimal"
              maxLength={12}
              value={total}
              onChange={(e) => change([e.target.value, changeDue, ...selected])}
            />
          </label>
          <label>
            Cambio en pesos
            <input
              type="text"
              inputMode="decimal"
              maxLength={12}
              value={changeDue}
              onChange={(e) => change([total, e.target.value, ...selected])}
            />
          </label>
        </div>
      </fieldset>
    )
  }
  if (spec.kind === 'visual' && (model?.kind === 'portions' || model?.kind === 'hundred')) {
    const selected = draft as readonly number[]
    const occupied = new Set(selected)
    return (
      <fieldset className="answers">
        <legend>Marca partes de la unidad</legend>
        {model.kind === 'portions' ? (
          <Portions model={model} selected={selected} />
        ) : (
          <Hundred cents={0} selected={selected} />
        )}
        {spec.parts === 100 && (
          <div className="aq-tool-actions">
            <button
              className="action secondary"
              type="button"
              disabled={selected.length > 90}
              onClick={() =>
                change([
                  ...selected,
                  ...Array.from({ length: 100 }, (_, i) => i)
                    .filter((i) => !occupied.has(i))
                    .slice(0, 10),
                ])
              }
            >
              Marca diez más
            </button>
            <button
              className="action secondary"
              type="button"
              disabled={!selected.length}
              onClick={() => change([])}
            >
              Borrar selección
            </button>
          </div>
        )}
        <div className="aq-pickers">
          {Array.from({ length: spec.parts }, (_, i) => (
            <button
              className="part"
              type="button"
              key={i}
              aria-label={'Parte ' + (i + 1)}
              aria-pressed={occupied.has(i)}
              onClick={() =>
                change(occupied.has(i) ? selected.filter((j) => j !== i) : [...selected, i])
              }
            >
              {i + 1}
            </button>
          ))}
        </div>
        <output aria-live="polite">
          {selected.length} de {spec.parts} partes marcadas
        </output>
      </fieldset>
    )
  }
  return null
}
