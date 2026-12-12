import type { WorldId } from '../catalog/math'

export function Pine({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + size + ')'}>
      <rect x="-4" y="-32" width="8" height="32" rx="3" fill="#874932" />
      <path
        fill="#078565"
        d="M0-97-19-59-11-60-24-33-15-35-28-10Q0-3 28-10L15-35 24-33 11-60 19-59Z"
      />
      <path fill="#19bf73" d="M0-97-19-59-11-60-24-33-15-35-28-10-7-15 0-47Z" />
      <path fill="#85d735" d="M0-97-19-59-6-64Z" />
    </g>
  )
}
function Tower({ x, y, roof }: { x: number; y: number; roof: string }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path d="M-16 0H16V72H-16Z" fill="#fff2d4" />
      <path d="M2 0H16V72H2Z" fill="#efb777" />
      <path d="M0-30V-51" stroke="#6a4897" strokeWidth="3" />
      <path d="M0-51 23-46 0-39Z" fill="#fc4464" />
      <path d="M0-35-23 3H23Z" fill={roof} />
      <path d="M0-35 23 3H4Z" fill="#52244f" opacity=".25" />
      <path d="M-4 24V15Q0 7 4 15V24Z" fill="#643783" />
      <path d="M-17 30H17" stroke="#fc9941" strokeWidth="4" />
    </g>
  )
}
export function Castle({ roof = '#8857ff' }: { roof?: string }) {
  return (
    <g>
      <Tower x={200} y={61} roof={roof} />
      <path d="M145 100H255V154H145Z" fill="#fee5a0" />
      <Tower x={152} y={86} roof={roof} />
      <Tower x={248} y={86} roof={roof} />
      <path d="M173 157V94H185V101H194V94H206V101H215V94H227V157" fill="#ffbc4f" />
      <path
        d="M185 157V127A15 15 0 0 1 215 127V157"
        fill="#7f4282"
        stroke="#fff1bb"
        strokeWidth="5"
      />
      <path
        d="M184 61 177 38 192 46 200 32 210 46 224 38 216 61Z"
        fill="#ffbc11"
        stroke="#ffe277"
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <path d="m200 44 5 7-5 6-5-6z" fill="#ff4665" />
    </g>
  )
}
function Forest() {
  return (
    <g>
      {[107, 286, 147, 243].map((x, i) => (
        <Pine key={x} x={x} y={160} size={i < 2 ? 1.3 : 1.56} />
      ))}
      <path d="M190 90h18v72h-18z" fill="#995531" />
      <path
        d="M147 63H242L264 90 242 117H147Q137 90 147 63"
        fill="#d57833"
        stroke="#9c4d25"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M149 68H240L256 89H147Z" fill="#ffa843" />
      <path d="M198 74V106M182 90H214" stroke="white" strokeWidth="11" strokeLinecap="round" />
      <path
        d="M155 77v2m0 21v2m81-25v2m0 21v2"
        stroke="#914226"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  )
}
function Planet() {
  return (
    <g transform="rotate(-19 200 93)">
      <circle cx="200" cy="93" r="70" fill="#7445d3" />
      <circle cx="196" cy="87" r="65" fill="#af82ff" />
      <path d="M196 87V22A65 65 0 0 1 261 87Z" fill="#ffcb36" stroke="#fff2a0" strokeWidth="4" />
      <path d="M196 87H131A65 65 0 0 0 196 152Z" fill="#f47cbd" />
      <path d="M196 87V152A65 65 0 0 0 261 87Z" fill="#26dbcf" />
      <path d="M196 22V152M131 87H261" stroke="#fff" strokeWidth="4" />
      <path d="M135 72C-20 113 423 132 258 71L262 81C320 111 82 105 135 83Z" fill="#ffe797" />
      <path
        d="M146 67Q156 44 177 39"
        stroke="#e1caff"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="80" cy="67" r="12" fill="#ff9b61" />
      <circle cx="311" cy="132" r="8" fill="#ef77da" />
    </g>
  )
}
const landmarks: Record<WorldId, React.ReactNode> = {
  numeros: <Castle />,
  sumas: <Forest />,
  fracciones: <Planet />,
  restas: (
    <g>
      <path d="m70 167 121-144 123 144" fill="#7764b3" />
      <path d="M191 23 165 167H70" fill="#ab99e6" />
      <path d="M191 23 135 89 168 78 188 98 206 75 246 88Z" fill="white" />
      <path d="M169 122H218" stroke="#ffcf27" strokeWidth="16" strokeLinecap="round" />
    </g>
  ),
  multiplicacion: (
    <g>
      {[65, 90, 125, 80, 57].map((height, i) => (
        <g key={height} transform={'translate(' + (84 + i * 46) + ' ' + (157 - height) + ')'}>
          <rect
            width="46"
            height={height}
            rx="6"
            fill={['#ffad35', '#7c47d3', '#4866be', '#f46b89', '#ff9350'][i]}
          />
          {Array.from({ length: Math.floor(height / 20) }, (_, row) => (
            <path
              key={row}
              d={'M9 ' + (row * 19 + 14) + 'h10m7 0h10'}
              stroke="#fff2b5"
              strokeWidth="10"
            />
          ))}
        </g>
      ))}
      <path d="m166 67 69 67m0-67-69 67" stroke="white" strokeWidth="18" strokeLinecap="round" />
    </g>
  ),
  divisiones: (
    <g>
      <ellipse cx="200" cy="148" rx="116" ry="25" fill="#ffda78" />
      <path d="M154 143Q165 87 131 59" stroke="#ab663e" strokeWidth="16" fill="none" />
      <path
        fill="#039761"
        d="M131 60Q82 23 61 79Q87 61 118 68Q97 69 94 111L133 71 178 98Q176 72 152 62L202 66Q182 28 143 49Q120 6 94 24Z"
      />
      <circle cx="135" cy="68" r="12" fill="#8d552b" />
      <path
        d="M203 87h58m-29-30v1m0 57v1"
        stroke="#7840cf"
        strokeWidth="19"
        strokeLinecap="round"
      />
    </g>
  ),
  decimales: (
    <g>
      <path d="M120 66H280V151H120Z" fill="#a04a36" stroke="#ffe395" strokeWidth="8" />
      <path d="M108 66 139 26H261L292 66Z" fill="#fff2c1" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={'M' + (108 + i * 31) + ' 63h31v10a15.5 15.5 0 0 1-31 0Z'}
          fill={i % 2 ? '#fff2c1' : '#fd5775'}
        />
      ))}
      <path d="M120 124h160v32H120Z" fill="#ed9342" />
      {['#81cd2b', '#ffba20', '#ff4a46', '#81cd2b', '#ffba20', '#ff4a46'].map((fill, i) => (
        <circle key={i} cx={138 + i * 25} cy="111" r="14" fill={fill} />
      ))}
    </g>
  ),
  geometria: (
    <g>
      <Castle roof="#f75987" />
      <path d="m99 65 25 13v33l-25 13-25-13V78Z" fill="#7040d9" />
      <path d="M74 78 99 91 124 78 99 65" fill="#d3a1ff" />
      <path d="M99 91 124 78V111L99 124" fill="#b56eff" />
    </g>
  ),
  medidas: (
    <g transform="rotate(-18 200 90)">
      <path d="M95 99H305V146H95Z" fill="#ffbf23" />
      <path d="M103 111H300" stroke="#924422" strokeDasharray="3 12" strokeWidth="21" />
    </g>
  ),
  tiempo: (
    <g>
      <circle cx="200" cy="91" r="68" fill="#f39b19" />
      <circle cx="200" cy="87" r="61" fill="white" stroke="#ffd951" strokeWidth="9" />
      <circle
        cx="200"
        cy="87"
        r="47"
        fill="none"
        stroke="#7455bf"
        strokeWidth="9"
        strokeDasharray="4 20.61"
      />
      <path
        d="M200 49V87L229 100"
        fill="none"
        stroke="#42316b"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="200" cy="87" r="9" fill="#ef4780" />
    </g>
  ),
  datos: (
    <g>
      <path d="M110 145V88H142V145" fill="#ffab39" />
      <path d="M153 145V64H185V145" fill="#f96399" />
      <path d="M196 145V43H228V145" fill="#6c37d9" />
      <path d="M240 108 291 153" stroke="#543680" strokeWidth="25" strokeLinecap="round" />
      <circle cx="206" cy="73" r="57" stroke="#363d74" fill="#fff6" strokeWidth="13" />
    </g>
  ),
  aventura: (
    <g>
      <path d="M197 95V146M145 145H250" stroke="#a66729" strokeWidth="16" />
      <path
        d="M166 55H108Q105 111 170 105M234 55H292Q295 111 230 105"
        fill="none"
        stroke="#ffb715"
        strokeWidth="14"
      />
      <path d="M144 34H256Q256 121 200 126Q144 121 144 34" fill="#ffce21" />
      <path d="m200 46 9 18 22 4-16 15 3 20-18-10-18 10 3-20-16-15 22-4z" fill="#fffbd2" />
    </g>
  ),
}
export default landmarks
