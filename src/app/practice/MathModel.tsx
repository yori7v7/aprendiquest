import { ComplementPanel } from './ComplementPanel'
import type { Model } from '../../domain/education/models'
import { display, places } from '../../catalog/lessons/shared'

export function MathModel({ model, explore = false }: { model: Model; explore?: boolean }) {
  switch (model.kind) {
    case 'line':
      return (
        <ol className="example-line" aria-label="Recta del ejemplo">
          {model.marks.map((mark, i) => (
            <li key={mark}>
              {display(mark)}
              {model.target === i && <strong>Marca buscada</strong>}
            </li>
          ))}
        </ol>
      )
    case 'place':
      return (
        <div className="place-grid" role="group" aria-label="Tablero de valor posicional">
          {model.digits.map((digit, i) => {
            const place = places[model.digits.length - i - 1]
            return (
              <div key={place} className="place-cell">
                <strong>{place}</strong>
                <div className="blocks" aria-hidden="true">
                  {Array.from({ length: digit }, (_, j) => (
                    <span key={j} />
                  ))}
                </div>
                <span>
                  {digit} {digit === 1 ? 'grupo' : 'grupos'}
                </span>
              </div>
            )
          })}
        </div>
      )
    case 'array':
      return (
        <div className="tile-model">
          <div
            className="tile-array"
            style={{ gridTemplateColumns: 'repeat(' + model.columns + ', 1fr)' }}
            aria-hidden="true"
          >
            {Array.from({ length: model.rows * model.columns }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <span>
            {model.rows} filas de {model.columns} fichas
          </span>
        </div>
      )
    case 'groups':
      return (
        <ul className="group-model" aria-label="Grupos">
          {model.groups.map((value, i) => (
            <li key={i}>
              <strong>
                {value} {model.label}
              </strong>
              <div className="blocks" aria-hidden="true">
                {Array.from({ length: Math.floor(value / 10) }, (_, j) => (
                  <span className="bundle" key={'d' + j} />
                ))}
                {Array.from({ length: value % 10 }, (_, j) => (
                  <span key={j} />
                ))}
              </div>
            </li>
          ))}
        </ul>
      )
    case 'columns':
      return (
        <div className="written-model" role="group" aria-label="Operación vertical">
          <span>{display(model.top)}</span>
          <span>
            {model.sign} {display(model.bottom)}
          </span>
        </div>
      )
    case 'division':
      return (
        <div className="division-model" role="group" aria-label="División escrita">
          <span>{model.divisor}</span>
          <strong>{model.dividend}</strong>
        </div>
      )
    default:
      return <ComplementPanel model={model} explore={explore} />
  }
}
