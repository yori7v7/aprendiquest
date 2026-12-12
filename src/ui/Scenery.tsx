import { useId } from 'react'
import type { WorldId } from '../catalog/math'
import landmarks, { Pine, Castle } from './landmarks'

function Cloud({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <path
      transform={'translate(' + x + ' ' + y + ') scale(' + size + ')'}
      d="M0 0C-11 0-10-15 7-16C11-34 27-31 31-28C40-63 87-48 83-19C102-25 118 0 98 0Z"
      fill="white"
      opacity=".85"
    />
  )
}
function Spark({ x, y, r = 1 }: { x: number; y: number; r?: number }) {
  return (
    <path
      d="M0-16Q3-3 14 0 3 3 0 16-3 3-14 0-3-3 0-16"
      transform={'translate(' + x + ' ' + y + ') scale(' + r + ')'}
      fill="#ffce24"
      stroke="#fff3ac"
      strokeWidth="2"
    />
  )
}
export const themes = {
  numeros: ['#50c9ff', '#e4fbff', '#5ab946'],
  sumas: ['#55e0b6', '#f1ffa8', '#63c332'],
  restas: ['#a5acff', '#ffe5fc', '#8179ca'],
  multiplicacion: ['#ffc159', '#fffac4', '#ff8550'],
  divisiones: ['#42cfff', '#e4fff6', '#22b9e6'],
  fracciones: ['#4d299a', '#b67aff', '#632fbe'],
  decimales: ['#ff95b7', '#fff3de', '#ee6174'],
  geometria: ['#8cb3ff', '#d3faff', '#7563e5'],
  medidas: ['#41d3d3', '#e6fff9', '#13af9a'],
  tiempo: ['#fe9a5e', '#fffebc', '#e77640'],
  datos: ['#68c0ff', '#e5efff', '#387ace'],
  aventura: ['#ff95bc', '#ffd196', '#ec5c6c'],
} as const satisfies Record<WorldId, readonly string[]>

export function WorldArt({ id }: { id: WorldId }) {
  const uid = useId()
  const [top, bottom, land] = themes[id]
  const space = id === 'fracciones'
  return (
    <svg
      className="world-art"
      viewBox="0 0 400 180"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id={uid} x2="0" y2="1">
          <stop stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <path d="M0 0h400v180H0Z" fill={'url(#' + uid + ')'} />
      {space ? (
        <>
          {[20, 65, 115, 156, 240, 280, 315, 370].map((x) => (
            <g key={x} fill="white">
              <circle cx={x} cy={(x % 71) + 18} r="2.4" />
              <circle cx={x + 10} cy={(x % 35) + 115} r="1.8" />
            </g>
          ))}
          <circle cx="347" cy="47" r="21" fill="#ed81ce" />
          <path d="M310 56Q346 60 381 34Q352 67 310 56" fill="#ffc9ea" />
        </>
      ) : (
        <>
          <Cloud x={-15} y={86} />
          <Cloud x={278} y={66} size={0.83} />
          <path d="M0 89Q86 84 157 135Q292 120 333 95T410 90V180H0Z" fill={land} opacity=".5" />
          <path d="M0 122Q81 84 156 151L400 110V180H0Z" fill={land} />
        </>
      )}
      {landmarks[id]}
      {!space && (
        <>
          {id !== 'divisiones' && (
            <>
              <Pine x={53} y={163} size={0.73} />
              <Pine x={77} y={163} size={0.5} />
              <Pine x={348} y={160} size={0.94} />
              <Pine x={322} y={155} size={0.62} />
            </>
          )}
          <path
            d="M0 141Q77 168 146 151T302 151Q361 135 400 153V180H0Z"
            fill={id === 'divisiones' ? '#42d8f5' : '#99de48'}
          />
          <path d="M182 147Q217 154 168 161T135 181H243Q200 166 227 161T207 147Z" fill="#ffe493" />
          <path
            d="M0 141Q24 115 46 151Q85 137 93 164L152 180H0ZM400 132Q379 125 361 155Q322 139 306 170L265 180H400Z"
            fill="#079b70"
          />
          <path d="M0 165Q46 141 75 180H0ZM400 158Q375 146 349 180H400Z" fill="#3ec652" />
          <path
            d="M26 164h4m25-7h4m279 6h4m25 4h4"
            stroke="#ffe25a"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </>
      )}
      <Spark x={100} y={68} r={0.65} />
      <Spark x={297} y={37} r={0.68} />
      <Spark x={313} y={83} r={0.38} />
    </svg>
  )
}

export function Landscape() {
  return (
    <svg className="landscape" viewBox="0 0 750 430" preserveAspectRatio="none" aria-hidden>
      <Cloud x={94} y={128} size={1.28} />
      <Cloud x={622} y={126} size={1.57} />
      <Cloud x={519} y={90} size={0.57} />
      <path
        d="M0 270 103 181Q120 163 136 178L223 248 245 218 356 285 563 203 650 261 750 170V430H0Z"
        fill="#75c9ec"
      />
      <path d="M0 279 120 171 103 278 259 270 139 380H0ZM673 243 750 170V320" fill="#94dffa" />
      <path d="M69 211 106 178Q120 163 136 178L177 212 131 199 116 220 98 202Z" fill="#e7fbff" />
      <path d="M0 272 Q130 186 245 288T496 259T750 226V430H0Z" fill="#4bcbc2" />
      <g transform="translate(445 102) scale(.94)">
        <Castle roof="#7246d7" />
      </g>
      <path d="M0 301Q103 215 225 272T447 303Q654 179 750 266V430H0Z" fill="#6bd16a" />
      <path d="M0 346Q175 235 330 311T750 282V430H0Z" fill="#9be254" />
      <path d="M606 246Q437 290 601 292T498 364L516 404Q800 308 620 283T646 244" fill="#fff0a7" />
      <Pine x={102} y={353} size={1.03} />
      <Pine x={164} y={332} size={1.42} />
      <Pine x={209} y={330} size={0.8} />
      <Pine x={551} y={288} size={0.72} />
      <Pine x={702} y={342} size={1.42} />
      <Pine x={750} y={333} size={1.85} />
      <path d="M0 305 Q203 350 350 311T750 350V430H0Z" fill="#b6e849" />
      <path d="M0 391 Q128 291 309 379T750 339V430H0Z" fill="#90d834" />
      <path
        d="M0 314Q79 286 99 353Q123 314 175 382Q215 341 273 430H0ZM750 290Q700 262 678 347Q616 303 603 374Q526 352 492 430H750Z"
        fill="#23b76c"
      />
      <path
        d="M0 347Q89 289 129 415Q174 364 213 430H0ZM750 309Q719 359 696 395Q651 330 604 430H750Z"
        fill="#078d72"
      />
      {[142, 219, 269, 510, 560, 647, 712].map((x, i) => (
        <g key={x} transform={'translate(' + x + ' ' + (385 + (i % 3) * 14) + ')'}>
          <path
            d="M-12 0H12M0-12V12"
            stroke={i % 2 ? '#ff93b9' : '#fff'}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <circle r="5" fill="#ffbf00" />
        </g>
      ))}
      <path
        d="M70 132 Q221 178 220 110C220 66 162 112 220 121Q263 131 299 72"
        stroke="#3689bd"
        fill="none"
        strokeDasharray="6 9"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="m260 61 60-17-24 53-8-25Z" fill="#fff" />
      <path d="m288 72 32-28-38 23v23Z" fill="#739ce3" />
      <Spark x={235} y={181} />
      <Spark x={141} y={65} r={0.7} />
      <Spark x={685} y={56} />
      <Spark x={543} y={170} r={0.67} />
    </svg>
  )
}
