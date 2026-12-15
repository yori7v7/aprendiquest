import { useId, useState } from 'react'
import type {
  Cell,
  ComplementModel,
  FractionPicture,
  Point,
} from '../../domain/education/complement-models'
import { clockAngles, clockText } from '../../domain/math/calendar'
import { barScale } from '../../domain/math/frequency'
import { boundary, cubeNet, normalizeCells, vertexCells } from '../../domain/math/geometry'
import { centsString } from '../../domain/math/exact'
import './complement.css'

export const pesos = (cents: number) => '$' + centsString(BigInt(cents)) + ' MXN'
const dials = Array.from({ length: 12 }, (_, i) => i + 1)
const polar = (angle: number, r: number) =>
  [60 + r * Math.sin((angle * Math.PI) / 180), 60 - r * Math.cos((angle * Math.PI) / 180)] as const

export function Clock({ minutes, label }: { minutes: number; label: string }) {
  const hands = clockAngles(minutes)
  const hour = polar(hands.hour, 29),
    minute = polar(hands.minute, 40)
  return (
    <svg className="aq-clock" viewBox="0 0 120 120" role="img" aria-label={label}>
      <circle cx="60" cy="60" r="56" className="model-fill" />
      {dials.map((h) => {
        const [x, y] = polar(h * 30, 46)
        return (
          <text key={h} x={x} y={y} textAnchor="middle" dominantBaseline="central">
            {h}
          </text>
        )
      })}
      <line x1="60" y1="60" x2={hour[0]} y2={hour[1]} strokeWidth="5" />
      <line x1="60" y1="60" x2={minute[0]} y2={minute[1]} strokeWidth="2.7" />
      <circle cx="60" cy="60" r="3.5" className="model-dot" />
    </svg>
  )
}
function sector(part: number, denominator: number) {
  const from = polar((part * 360) / denominator, 54),
    to = polar(((part + 1) * 360) / denominator, 54)
  return 'M60 60 L' + from.join(' ') + ' A54 54 0 0 1 ' + to.join(' ') + ' Z'
}
export function Portions({
  model,
  selected,
}: {
  model: FractionPicture
  selected?: readonly number[]
}) {
  const id = useId()
  return (
    <figure className="aq-portions">
      <figcaption>{model.label}</figcaption>
      {model.portions.map(({ numerator, denominator }, i) => {
        const marked = (part: number) => (selected ? selected.includes(part) : part < numerator)
        const description =
          (selected ? selected.length : numerator) + ' de ' + denominator + ' partes marcadas'
        if (model.form === 'círculo')
          return (
            <div className="aq-portion" key={i}>
              <svg viewBox="0 0 120 120" role="img" aria-label={description}>
                <defs>
                  <pattern id={id + '-' + i} width="5" height="5" patternUnits="userSpaceOnUse">
                    <rect width="5" height="5" fill="#c4e8dd" />
                    <path d="M0 5L5 0" stroke="#15534a" strokeWidth="1" />
                  </pattern>
                </defs>
                {Array.from({ length: denominator }, (_, n) => (
                  <path
                    key={n}
                    d={sector(n, denominator)}
                    className={marked(n) ? 'sector-marked' : 'model-fill'}
                    fill={marked(n) ? 'url(#' + id + '-' + i + ')' : undefined}
                  />
                ))}
              </svg>
              {!selected && <span>{description}</span>}
            </div>
          )
        if (model.form === 'recta')
          return (
            <div key={i} className="aq-portion">
              <div
                className="aq-fraction-track"
                style={{ gridTemplateColumns: 'repeat(' + denominator + ',minmax(0,1fr))' }}
                aria-hidden="true"
              >
                {Array.from({ length: denominator }, (_, n) => (
                  <span className={marked(n) ? 'aq-marked' : ''} key={n} />
                ))}
              </div>
              {!selected && <span>{description}</span>}
            </div>
          )
        return (
          <div key={i} className="aq-portion">
            <div
              className={model.form === 'colección' ? 'aq-collection' : 'aq-fraction-track'}
              style={{ gridTemplateColumns: 'repeat(' + denominator + ',minmax(0,1fr))' }}
              aria-hidden="true"
            >
              {Array.from({ length: denominator }, (_, n) => (
                <span className={marked(n) ? 'aq-marked' : ''} key={n}>
                  {marked(n) ? '✓' : ''}
                </span>
              ))}
            </div>
            {!selected && <span>{description}</span>}
          </div>
        )
      })}
    </figure>
  )
}

export function Hundred({ cents, selected }: { cents: number; selected?: readonly number[] }) {
  return (
    <div
      className="aq-hundred"
      role="img"
      aria-label={(selected ? selected.length : cents) + ' de 100 cuadritos marcados'}
    >
      {Array.from({ length: 100 }, (_, i) => (
        <span
          key={i}
          className={
            (
              selected
                ? selected.includes(i)
                : i % 10 < Math.floor(cents / 10) ||
                  (i % 10 === Math.floor(cents / 10) && Math.floor(i / 10) < cents % 10)
            )
              ? 'aq-marked'
              : ''
          }
        />
      ))}
    </div>
  )
}
function Cells({ cells, choices = [] }: { cells: readonly Cell[]; choices?: readonly Cell[] }) {
  const footprint = [...cells, ...choices]
  const height = Math.max(...footprint.map(([, y]) => y)) + 1,
    width = Math.max(...footprint.map(([x]) => x)) + 1
  return (
    <svg
      viewBox={'-0.04 -0.04 ' + (width + 0.08) + ' ' + (height + 0.08)}
      className="aq-cells"
      role="img"
      aria-label={
        'Retícula de ' +
        width +
        ' columnas por ' +
        height +
        ' filas con ' +
        cells.length +
        ' casillas'
      }
    >
      {cells.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="1" height="1" rx=".03" className="model-fill" />
      ))}
      {choices.map(([x, y]) => (
        <rect
          key={x + ',' + y}
          x={x + 0.05}
          y={y + 0.05}
          width=".9"
          height=".9"
          rx=".03"
          className="aq-net-option"
        />
      ))}
    </svg>
  )
}
function Net({
  cells,
  choices = [],
  explore,
}: {
  cells: readonly Cell[]
  choices?: readonly Cell[]
  explore: boolean
}) {
  const [turned, setTurned] = useState(false)
  const [folded, setFolded] = useState(false)
  const completed = choices.find((candidate) => cubeNet([...cells, candidate]))
  const canFold = cubeNet(cells) || completed !== undefined
  const drawn = turned ? normalizeCells(cells.map(([x, y]) => [-y, x])) : cells
  return (
    <div className="aq-instrument">
      <Cells cells={drawn} choices={turned ? [] : choices} />
      <details>
        <summary>Leer posiciones de los cuadrados</summary>
        <ol>
          {drawn.map(([x, y]) => (
            <li key={x + ',' + y}>
              Columna {x + 1}, fila {y + 1}
            </li>
          ))}
        </ol>
      </details>
      {explore && (
        <div className="aq-tool-actions">
          {choices.length === 0 && (
            <button type="button" className="action secondary" onClick={() => setTurned(!turned)}>
              Girar red
            </button>
          )}
          <button type="button" className="action secondary" onClick={() => setFolded(!folded)}>
            {folded ? 'Ver red' : 'Comprobar plegado del ejemplo'}
          </button>
          {folded && (
            <div className="aq-fold-result">
              {canFold ? (
                <>
                  <Prism sides={4} focus="caras" form="cubo" />
                  <p>Las seis caras cierran el cubo.</p>
                </>
              ) : (
                <p>Estas caras no cierran un cubo sin traslapos.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
function Polygon({ points, diagonals = false }: { points: readonly Point[]; diagonals?: boolean }) {
  const minX = Math.min(...points.map(([x]) => x)),
    maxY = Math.max(...points.map(([, y]) => y))
  const dots = points.map(([x, y]): Point => [20 + (x - minX) * 14, 30 + (maxY - y) * 14])
  const wide = Math.max(...dots.map(([x]) => x)) + 25,
    tall = Math.max(...dots.map(([, y]) => y)) + 22
  return (
    <figure className="aq-instrument">
      <svg
        className="aq-polygon"
        viewBox={'0 0 ' + wide + ' ' + tall}
        role="img"
        aria-label={points.map(([x, y], i) => 'Punto ' + (i + 1) + ': ' + x + ', ' + y).join('. ')}
      >
        {Array.from({ length: Math.floor((wide - 20) / 14) + 1 }, (_, i) => (
          <line
            className="model-grid"
            key={'x' + i}
            x1={20 + i * 14}
            y1="0"
            x2={20 + i * 14}
            y2={tall}
          />
        ))}
        {Array.from({ length: Math.floor((tall - 16) / 14) + 1 }, (_, i) => (
          <line
            className="model-grid"
            key={'y' + i}
            x1="0"
            y1={16 + i * 14}
            x2={wide}
            y2={16 + i * 14}
          />
        ))}
        <polyline
          className="model-shape"
          points={(dots.length === 3 ? dots : [...dots, dots[0]!])
            .map((point) => point.join(','))
            .join(' ')}
        />
        {diagonals &&
          [
            [0, 2],
            [1, 3],
          ].map(([a, b]) => (
            <line
              key={a}
              className="model-diagonal"
              x1={dots[a!]![0]}
              y1={dots[a!]![1]}
              x2={dots[b!]![0]}
              y2={dots[b!]![1]}
            />
          ))}
        {dots.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="3.4" className="model-dot" />
            <text x={x + 5} y={y - 5}>
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        {diagonals
          ? 'Diagonales punteadas entre puntos 1–3 y 2–4'
          : 'Puntos de la retícula en orden'}
      </figcaption>
    </figure>
  )
}
function Prism({
  sides,
  focus,
  form,
}: {
  sides: number
  focus: 'caras' | 'aristas' | 'vértices'
  form: string
}) {
  const [view, setView] = useState(0)
  const [part, setPart] = useState(focus)
  const controls = ['caras', 'aristas', 'vértices'] as const
  const front = Array.from({ length: sides }, (_, i): Point => [
    82 + 44 * Math.cos((i * 2 * Math.PI) / sides + view),
    93 + 28 * Math.sin((i * 2 * Math.PI) / sides + view),
  ])
  const rear = front.map(([x, y]): Point => [x + 42, y - 43])
  return (
    <figure className="aq-instrument">
      <svg
        className="aq-prism"
        viewBox="0 0 210 135"
        role="img"
        aria-label={
          'Perspectiva esquemática de un prisma de base de ' + sides + ' lados; se destacan ' + part
        }
      >
        {part === 'caras' &&
          front.map((point, i) => {
            const next = (i + 1) % sides
            return (
              <polygon
                key={'lateral-' + i}
                className="model-side"
                points={[point, front[next]!, rear[next]!, rear[i]!]
                  .map((p) => p.join(','))
                  .join(' ')}
              />
            )
          })}
        {[front, rear].map((cells, i) => (
          <polygon
            key={i}
            className={
              part === 'caras'
                ? 'model-side'
                : part === 'aristas'
                  ? 'model-emphasis'
                  : 'model-outline'
            }
            points={cells.map((p) => p.join(',')).join(' ')}
          />
        ))}
        {front.map(([x, y], i) => (
          <line
            key={i}
            className={part === 'aristas' ? 'model-emphasis' : 'model-outline'}
            x1={x}
            y1={y}
            x2={rear[i]![0]}
            y2={rear[i]![1]}
          />
        ))}
        {part === 'vértices' &&
          [...front, ...rear].map(([x, y], i) => (
            <circle className="model-dot" key={i} cx={x} cy={y} r="4" />
          ))}
      </svg>
      <figcaption>
        Vista esquemática {form === 'cubo' ? 'del cubo' : 'del prisma'}. Cada base tiene {sides}{' '}
        lados.
      </figcaption>
      <div className="aq-tool-actions">
        {controls.map((key) => (
          <button
            className="action secondary"
            type="button"
            key={key}
            aria-pressed={part === key}
            onClick={() => setPart(key)}
          >
            {key}
          </button>
        ))}
        <button
          type="button"
          className="action secondary"
          onClick={() => setView((n) => n + Math.PI / 6)}
        >
          Girar vista
        </button>
      </div>
    </figure>
  )
}
function Surface({
  model,
  explore,
}: {
  model: Extract<ComplementModel, { kind: 'surface' }>
  explore: boolean
}) {
  const w = Math.max(...model.cells.map(([x]) => x)) + 1,
    h = Math.max(...model.cells.map(([, y]) => y)) + 1
  const [width, setWidth] = useState(w),
    [height, setHeight] = useState(h)
  const [changed, setChanged] = useState(false)
  const cells = changed ? vertexCells(width, height) : model.cells
  return (
    <figure className="aq-instrument">
      <Cells cells={cells} />
      <figcaption>
        {changed ? 'Retícula de exploración. ' : ''}Cada cuadrado tiene lados de 1 {model.unit}.
      </figcaption>
      {explore && model.editable && (
        <div className="aq-tool-actions">
          <label>
            Base{' '}
            <input
              type="range"
              min="2"
              max="12"
              value={width}
              onChange={(e) => {
                setWidth(Number(e.target.value))
                setChanged(true)
              }}
            />{' '}
            {width}
          </label>
          <label>
            Altura{' '}
            <input
              type="range"
              min="2"
              max="12"
              value={height}
              onChange={(e) => {
                setHeight(Number(e.target.value))
                setChanged(true)
              }}
            />{' '}
            {height}
          </label>
          <output>
            Perímetro: {boundary(cells)} m · Área: {cells.length} m²
          </output>
        </div>
      )}
    </figure>
  )
}
export function Frequencies({
  model,
  explore,
  trial,
  readScale = false,
}: {
  model: Extract<ComplementModel, { kind: 'frequencies' }>
  explore: boolean
  readScale?: boolean
  trial?: readonly string[] | undefined
}) {
  const [view, setView] = useState(model.view)
  const [active, setActive] = useState('')
  const plotted = model.rows.map((row) => {
    const index = model.buildLabels?.indexOf(row.label) ?? -1
    if (index < 0 || !trial) return row
    const text = trial[index]?.trim() ?? ''
    return { ...row, count: /^[0-9]{1,2}$/.test(text) ? Number(text) : 0 }
  })
  const scale = barScale(Math.max(...plotted.map((row) => row.count)))
  return (
    <figure className="aq-instrument aq-frequencies">
      <figcaption>{model.title}</figcaption>
      <div className="aq-tool-actions">
        <button
          className="action secondary"
          type="button"
          onClick={() => setView(view === 'tabla' ? 'barras' : 'tabla')}
        >
          {view === 'tabla' ? 'Ver gráfica' : 'Ver tabla'}
        </button>
      </div>
      {view === 'tabla' ? (
        <table>
          <caption className="sr-only">{model.title}</caption>
          <thead>
            <tr>
              <th scope="col">Categoría</th>
              <th scope="col">Frecuencia</th>
            </tr>
          </thead>
          <tbody>
            {model.rows.map(({ label, count }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="aq-bars" role="group" aria-label="Gráfica de barras desde cero">
          <p>
            {readScale
              ? 'Frecuencia'
              : 'Frecuencia · escala de ' + scale.step + ' en ' + scale.step}
          </p>
          <div className="aq-bar-row">
            <span />
            <div
              className="aq-axis"
              data-dense={scale.maximum / scale.step > 10}
              aria-hidden="true"
            >
              {Array.from({ length: scale.maximum / scale.step + 1 }, (_, i) => (
                <span key={i}>
                  <span>{i * scale.step}</span>
                </span>
              ))}
            </div>
          </div>
          <span className="sr-only">
            Marcas del eje de frecuencias:{' '}
            {Array.from({ length: scale.maximum / scale.step + 1 }, (_, i) => i * scale.step).join(
              ', ',
            )}
            .
          </span>
          {plotted.map(({ label, count }) => (
            <div className="aq-bar-row" key={label}>
              <button
                type="button"
                className="action text"
                aria-pressed={active === label}
                onClick={() => setActive(label)}
              >
                {label} <span className="sr-only">{count} registros</span>
              </button>
              <div className="aq-bar-track">
                <span
                  style={{ width: (count / scale.maximum) * 100 + '%' }}
                  className={label === active ? 'aq-marked' : ''}
                />
              </div>
              <span>{count}</span>
            </div>
          ))}
        </div>
      )}
      {explore && active && <p aria-live="polite">Seleccionaste {active}.</p>}
    </figure>
  )
}
export function ComplementPanel({
  model,
  explore = false,
}: {
  model: ComplementModel
  explore?: boolean
}) {
  switch (model.kind) {
    case 'portions':
      return <Portions model={model} />
    case 'hundred':
      return (
        <figure className="aq-instrument">
          <Hundred cents={model.cents} />
          <figcaption>{model.label}</figcaption>
        </figure>
      )
    case 'decimal-columns':
      return (
        <div className="written-model" role="group" aria-label="Operación decimal en columnas">
          <span>{model.top}</span>
          <span>
            {model.sign} {model.bottom}
          </span>
        </div>
      )
    case 'shopping':
      return (
        <figure className="aq-instrument">
          <figcaption>Mercado de práctica. Pago con {pesos(model.bill)}.</figcaption>
          <ul>
            {model.products.map((product) => (
              <li key={product.id}>
                {product.label} · {pesos(product.cents)}
              </li>
            ))}
          </ul>
        </figure>
      )
    case 'polygon':
      return <Polygon points={model.points} diagonals={model.diagonals === true} />
    case 'solid':
      return <Prism sides={model.sides} focus={model.focus} form={model.form} />
    case 'net':
      return <Net cells={model.cells} choices={model.choices ?? []} explore={explore} />
    case 'surface':
      return <Surface model={model} explore={explore} />
    case 'clock': {
      const minute = model.minutes % 60,
        hour = Math.floor(model.minutes / 60) % 12 || 12
      return (
        <Clock
          minutes={model.minutes}
          label={
            'Reloj analógico. La manecilla larga está en la marca ' +
            minute +
            ' desde el 12. La corta ' +
            (minute ? 'está entre ' + hour + ' y ' + ((hour % 12) + 1) : 'señala el ' + hour) +
            '.'
          }
        />
      )
    }
    case 'timeline':
      return (
        <figure className="aq-timeline">
          <figcaption>{model.caption}</figcaption>
          <p>
            {model.start} <span aria-hidden="true">→</span> {model.end}
          </p>
        </figure>
      )
    case 'frequencies':
      return <Frequencies model={model} explore={explore} />
  }
}
export function ClockDraft({ draft }: { draft: readonly string[] }) {
  const hour = Number(draft[0]),
    minute = Number(draft[1])
  const valid =
    draft.every((part) => /^[0-9]{1,2}$/.test(part)) &&
    hour >= 0 &&
    hour < 24 &&
    minute >= 0 &&
    minute < 60
  return (
    <Clock
      minutes={valid ? hour * 60 + minute : 0}
      label={
        valid
          ? 'Tu reloj muestra ' + clockText(hour * 60 + minute)
          : 'Escribe una hora y minutos para mover las manecillas.'
      }
    />
  )
}
