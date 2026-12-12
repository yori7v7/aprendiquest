import { useId } from 'react'
const labels = {
  welcome: 'te saluda',
  neutral: 'te acompaña',
  think: 'piensa',
  explain: 'te explica',
  cheer: 'celebra',
  support: 'te anima',
  rest: 'descansa',
}
export type Pose = keyof typeof labels
export function Questy({ pose = 'welcome' }: { pose?: Pose }) {
  const id = useId()
  const wave = pose === 'welcome' || pose === 'cheer' || pose === 'explain'
  return (
    <svg
      className="questy"
      viewBox="83 4 406 375"
      role="img"
      aria-label={'Questy, el zorro explorador, ' + labels[pose]}
    >
      <defs>
        <linearGradient id={id + 'fur'} x1=".3" y1="0" x2=".6" y2="1">
          <stop stopColor="#ffb328" />
          <stop offset=".6" stopColor="#ff8318" />
          <stop offset="1" stopColor="#ee5716" />
        </linearGradient>
        <linearGradient id={id + 'scarf'} x2=".6" y2="1">
          <stop stopColor="#29e9ce" />
          <stop offset="1" stopColor="#008993" />
        </linearGradient>
      </defs>
      <ellipse cx="286" cy="354" rx="147" ry="16" fill="#30255c" opacity=".16" />
      <path
        d="M261 324C197 400 79 318 110 204Q115 193 128 215C172 267 233 222 261 324"
        fill={'url(#' + id + 'fur)'}
      />
      <path
        d="M107 270Q99 241 111 202Q118 195 129 215Q153 239 173 241L149 249L158 259L129 258L137 274Z"
        fill="#fff7dc"
      />
      <rect
        x="184"
        y="215"
        width="105"
        height="119"
        rx="30"
        fill="#6530c9"
        stroke="#54229e"
        strokeWidth="5"
        transform="rotate(9 203 220)"
      />
      <rect x="175" y="254" width="48" height="60" rx="12" fill="#9b70fa" />
      <path d="M182 271h30" stroke="#ffc643" strokeWidth="5" strokeLinecap="round" />
      <path d="M262 219Q223 303 250 334H362Q386 282 345 217" fill={'url(#' + id + 'fur)'} />
      <ellipse cx="314" cy="290" rx="41" ry="47" fill="#fff5d9" />
      <path
        d="M261 304Q248 313 249 329Q235 357 266 357H284Q301 356 292 337L286 310M327 308 320 339Q317 358 340 357H363Q381 352 367 334L364 309"
        fill="#8c4026"
      />
      <path d="M256 344q4-6 8-6m66 6 6-6" stroke="#c37340" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M268 220Q194 207 182 245L209 241 208 263Q243 260 268 220"
        fill={'url(#' + id + 'scarf)'}
      />
      <path d="M230 206 364 200Q391 245 301 273Q241 259 230 206" fill={'url(#' + id + 'scarf)'} />

      <path d="M231 229Q254 256 247 307" fill="none" stroke="#7c3aed" strokeWidth="18" />
      <circle cx="309" cy="261" r="13" fill="#ffbe15" stroke="#ffe47c" strokeWidth="4" />
      <path fill="white" d="m309 252 3 6 6 3-6 3-3 6-3-6-6-3 6-3z" />
      <g
        transform={
          pose === 'think'
            ? 'rotate(9 302 158)'
            : pose === 'rest'
              ? 'translate(0 13)'
              : pose === 'welcome' || pose === 'support'
                ? 'rotate(-7 302 158)'
                : 'rotate(-2 302 158)'
        }
      >
        <path
          d="M209 157Q176 87 200 40Q215 18 277 92L332 92Q391 19 403 46Q427 99 394 158"
          fill={'url(#' + id + 'fur)'}
        />
        <path
          d="M216 129Q198 97 209 59Q233 70 252 102M352 103Q370 70 393 60Q402 96 387 129"
          fill="#833824"
        />
        <path d="M216 127 216 83 243 111M364 106 387 82 383 130" fill="#ff987c" />
        <path
          d="M206 149Q224 85 280 84L273 69Q289 66 305 79L318 65 323 82Q386 90 399 151L418 162 407 169 422 180Q407 220 341 234Q277 254 212 211L184 177 200 173 189 162Z"
          fill={'url(#' + id + 'fur)'}
        />
        <path
          d="M187 178Q223 147 268 181Q303 212 339 180Q386 148 420 180Q410 212 358 231Q302 252 242 231Q201 220 187 178"
          fill="#fff9e7"
        />
        {pose === 'rest' || pose === 'cheer' ? (
          <path
            d={
              pose === 'rest'
                ? 'M240 150q16 20 32 0m65 0q16 20 32 0'
                : 'M240 155q16-31 32 0m65 0q16-31 32 0'
            }
            fill="none"
            stroke="#382237"
            strokeWidth="8"
            strokeLinecap="round"
          />
        ) : (
          <g transform={pose === 'think' ? 'translate(5 -7)' : ''} fill="#382237">
            <ellipse cx="256" cy="151" rx="14" ry="19" />
            <ellipse cx="353" cy="151" rx="14" ry="19" />
            <g fill="white">
              <circle cx="251" cy="144" r="5" />
              <circle cx="348" cy="144" r="5" />
              <circle cx="261" cy="158" r="2.6" />
              <circle cx="358" cy="158" r="2.6" />
            </g>
          </g>
        )}
        <path fill="#382237" d="M292 175C292 166 318 166 318 175Q306 195 292 175" />
        {pose === 'rest' || pose === 'think' || pose === 'neutral' ? (
          <path
            d="M288 196Q305 209 322 196"
            fill="none"
            stroke="#382237"
            strokeWidth="5"
            strokeLinecap="round"
          />
        ) : (
          <>
            <path fill="#382237" d="M283 191Q305 203 327 191Q322 218 305 218Q288 217 283 191" />
            <path d="M292 211Q305 199 318 211Q305 226 292 211" fill="#ff6c70" />
          </>
        )}
        <g fill="#ffac80">
          <ellipse cx="234" cy="181" rx="15" ry="7" />
          <ellipse cx="374" cy="181" rx="15" ry="7" />
        </g>
        <path
          d="M241 123q9-10 18-7m89 0q8-3 18 7"
          fill="none"
          stroke="#ac421b"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>

      <g
        transform={
          pose === 'cheer' ? 'rotate(127 241 251)' : pose === 'support' ? 'rotate(-42 241 251)' : ''
        }
      >
        <path
          d="M241 253Q216 283 241 304"
          fill="none"
          stroke="#f5791b"
          strokeWidth="34"
          strokeLinecap="round"
        />
        <ellipse cx="244" cy="302" rx="19" ry="20" fill="#934023" />
      </g>
      {wave ? (
        <g transform={pose === 'explain' ? 'rotate(38 362 252)' : ''}>
          <path
            d="M363 254Q418 270 437 213"
            fill="none"
            stroke="#fb861c"
            strokeWidth="40"
            strokeLinecap="round"
          />
          <g className={pose === 'welcome' ? 'wave' : ''}>
            <ellipse
              cx="440"
              cy="205"
              rx="24"
              ry="28"
              fill="#8e3924"
              transform="rotate(20 440 205)"
            />
            <g fill="#ffb18f">
              <circle cx="430" cy="195" r="4" />
              <circle cx="443" cy="190" r="4" />
              <circle cx="454" cy="198" r="4" />
              <ellipse cx="439" cy="210" rx="10" ry="8" />
            </g>
          </g>
          {pose === 'welcome' && (
            <path
              d="M432 162l-1-13m21 15 8-16m5 27 13-6"
              fill="none"
              stroke="#7240cd"
              strokeWidth="7"
              strokeLinecap="round"
            />
          )}
        </g>
      ) : (
        <g
          transform={
            pose === 'think'
              ? 'rotate(105 361 257)'
              : pose === 'support'
                ? 'rotate(48 361 257)'
                : ''
          }
        >
          <path
            d="M363 251Q382 277 359 301"
            fill="none"
            stroke="#f5791b"
            strokeWidth="34"
            strokeLinecap="round"
          />
          <ellipse cx="358" cy="299" rx="19" ry="20" fill="#934023" />
        </g>
      )}
      {pose === 'support' && (
        <path
          d="M303 310Q240 268 278 259Q296 256 303 274Q321 245 341 268Q352 287 303 310"
          fill="#ec4976"
        />
      )}
      {pose === 'cheer' && (
        <path
          d="m146 93 8 23 22 9-22 8-8 24-9-24-22-8 22-9Zm298-50 6 16 17 7-17 6-6 17-6-17-17-6 17-7Z"
          fill="#ffc200"
        />
      )}
    </svg>
  )
}
