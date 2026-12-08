import type { CSSProperties, ReactNode } from 'react'
import { shapeCells } from './bag'
import type { ItemKind } from './bag'

const LINE = '#2a1a12'
const WOOD = 'url(#g-wood)'
const IRON = 'url(#g-iron)'
const GOLD = 'url(#g-gold)'
const LAC = 'url(#g-lac)'
const JADE = 'url(#g-jade)'
const BLUE = 'url(#g-azure)'
const SILK = 'url(#g-silk)'
const INK = 'url(#g-ink)'

// 描邊的桿件：外框、本色、高光
function Rod({ d, w, color = '#8a603a', shine = '#d9ab74' }: { d: string; w: number; color?: string; shine?: string }) {
  return (
    <g fill="none">
      <path d={d} stroke={LINE} strokeWidth={w + 2} />
      <path d={d} stroke={color} strokeWidth={w - 0.4} />
      <path d={d} stroke={shine} strokeWidth={w / 5} opacity={0.8} />
    </g>
  )
}

// 裝飾細線
function Trim({ d, color = '#f6dc8c', w = 1.4 }: { d: string; color?: string; w?: number }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={w} />
}

function Studs({ at, r = 2.4, fill = GOLD }: { at: number[][]; r?: number; fill?: string }) {
  return <>{at.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} fill={fill} strokeWidth={0.9} />)}</>
}

// 齒輪
function Gear({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={x - 3} y={y - r - 3.5} width={6} height={6} fill={IRON} transform={`rotate(${i * 45} ${x} ${y})`} />
      ))}
      <circle cx={x} cy={y} r={r} fill={IRON} />
      <Trim d={`M${x - r + 3} ${y}H${x + r - 3}M${x} ${y - r + 3}V${y + r - 3}`} color="#56646a" w={1.2} />
      <circle cx={x} cy={y} r={r * 0.35} fill={GOLD} />
    </g>
  )
}

// 火鴉：展翅上竄，尾曳火焰
function Crow({ x, y, a }: { x: number; y: number; a: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <path d="M-3 5Q-1 17 0 23Q2 16 5 12Q3 8 3 5Z" fill={LAC} />
      <path d="M-1 7Q0 14 0.5 17Q2 12 2.5 9Z" fill={GOLD} stroke="none" />
      <path d="M-1 -2Q-9 -12 -17 -7Q-11 -2 -3 3ZM1 -2Q9 -12 17 -7Q11 -2 3 3Z" fill={INK} />
      <Trim d="M-13 -7L-6 -3M13 -7L6 -3" color="#8a8590" w={0.8} />
      <ellipse cy={1} rx={4} ry={6.5} fill={INK} />
      <circle cy={-7} r={3.6} fill={INK} />
      <path d="M-1.4 -10L0 -15L1.4 -10Z" fill={GOLD} />
      <circle cx={1.2} cy={-7.5} r={0.9} fill="#e2553a" stroke="none" />
    </g>
  )
}

// 每件以未旋轉的形狀繪製，一格 40 單位
const ART: Record<ItemKind, ReactNode> = {
  sleeve: (
    <>
      <path d="M10 32H32V70Q32 76 26 76H16Q10 76 10 70Z" fill="url(#g-hide)" />
      <Trim d="M10 44H32M10 62H32" color="#2a1a12" w={3.4} />
      <path d="M18 40.5h6v7h-6ZM18 58.5h6v7h-6Z" fill={GOLD} />
      <Trim d="M14 50V56M28 50V56" color="#d9ab74" w={0.9} />
      {[13, 20, 27].map((y) => (
        <path key={y} d={`M69 ${y - 3.5}L79 ${y}L69 ${y + 3.5}Z`} fill={IRON} />
      ))}
      <path d="M6 10Q6 6 10 6H63V34H10Q6 34 6 30Z" fill={LAC} />
      <path d="M62 7H70V33H62Z" fill={IRON} />
      <path d="M12 6H18V34H12ZM46 6H52V34H46Z" fill={GOLD} />
      <Trim d="M22 15q3 -4 6 0q3 4 6 0q3 -4 6 0M22 25q3 -4 6 0q3 4 6 0q3 -4 6 0" color="#f6dc8c" w={1.1} />
      <Trim d="M20 9.5H44" color="#f0a58c" w={1} />
      <Studs at={[[57, 12], [57, 28]]} r={1.8} />
    </>
  ),
  crossbow: (
    <>
      <Rod d="M66 40Q84 48 76 70" w={3} />
      <circle cx={76} cy={71} r={3.4} fill={GOLD} />
      <path d="M4 34Q12 8 44 12H76Q108 8 116 34L109 34Q100 20 76 21H44Q20 20 11 34Z" fill={LAC} />
      <Trim d="M14 25Q25 15.5 44 15.5M76 15.5Q95 15.5 106 25" color="#f0a58c" w={1} />
      <Trim d="M7 35L60 45L113 35" color="#efe6cf" w={1.2} />
      <circle cx={6.5} cy={34} r={3.2} fill={GOLD} />
      <circle cx={113.5} cy={34} r={3.2} fill={GOLD} />
      <path d="M53 26H67L68 66Q60 78 52 66Z" fill={WOOD} />
      <Trim d="M57 34V64" color="#d9ab74" w={0.9} />
      <path d="M57 4L60 0L63 4ZM51 5L54 1L57 5ZM63 5L66 1L69 5Z" fill={IRON} />
      <path d="M46 4H74V30H46Z" fill={WOOD} />
      <path d="M44 4H76V9H44ZM44 25H76V30H44Z" fill={GOLD} />
      <path d="M50 12H70V22H50Z" fill={LAC} />
      <circle cx={60} cy={17} r={3} fill={JADE} />
      <path d="M56 48H64V56H56Z" fill={GOLD} />
    </>
  ),
  shotgun: (
    <>
      <path d="M4 8Q59 -9 118 22L64 37.4Q41.5 19.7 12.8 31.1Z" fill={SILK} />
      <Trim d="M28 27L36 17L42 23L50 12L62 25" color="#3f6480" w={1.6} />
      <Trim d="M42 23L47 28M50 12L56 21" color="#4f9a7e" w={1.2} />
      <circle cx={86} cy={15} r={3.6} fill={LAC} stroke="none" />
      <Trim d="M68 23q2.5 -2 5 0M75 20q2.5 -2 5 0" color="#2a1a12" w={0.8} />
      {[[22, 3], [44, 2], [66, 4], [88, 8], [106, 14]].map(([x, y]) => (
        <path key={x} d={`M20 50L${x} ${y}`} stroke="#4c585c" strokeWidth={1.3} />
      ))}
      <Rod d="M20 50L4 8M20 50L118 22" w={4} color="#7b8689" shine="#e9eef0" />
      <Trim d="M6 8Q59 -7 116 21" color="#c9a24e" w={1.3} />
      <Trim d="M20 55V61" color="#a5352a" w={1.6} />
      <circle cx={20} cy={63.5} r={3} fill={LAC} />
      <Trim d="M18 66L15 77M20 67V78M22 66L25 77" color="#b8301f" w={1.6} />
      <circle cx={20} cy={50} r={5} fill={GOLD} />
      <circle cx={20} cy={50} r={1.8} fill={LAC} stroke="none" />
    </>
  ),
  repeater: (
    <>
      <path d="M46 28H114V74H46Z" fill={WOOD} />
      <path d="M44 26H116V33H44ZM44 69H116V76H44Z" fill={GOLD} />
      <path d="M52 37H108V65H52Z" fill={LAC} />
      <Trim d="M56 41H104V61H56Z" color="#f6dc8c" w={1} />
      <Gear x={80} y={51} r={9} />
      <Rod d="M80 51L98 44" w={2.6} />
      <circle cx={98} cy={44} r={3.2} fill={GOLD} />
      <path d="M8 14H140V26H8Z" fill={WOOD} />
      <Trim d="M16 17.5H136" color="#d9ab74" w={0.9} />
      <path d="M3 12H14V28H3ZM40 13H46V27H40ZM116 13H122V27H116Z" fill={GOLD} />
      <path d="M128 20Q124 6 136 2L139 6Q130 9 133 20Q130 31 139 34L136 38Q124 34 128 20Z" fill={LAC} />
      <Trim d="M138 4L120 20L138 36" color="#efe6cf" w={1} />
      <path d="M140 15L157 20L140 25Z" fill={IRON} />
      <Studs at={[[49, 51], [111, 51]]} />
    </>
  ),
  cannon: (
    <>
      <path d="M4 61H78V69H4Z" fill={WOOD} />
      {[18, 64].map((x) => (
        <g key={x}>
          <circle cx={x} cy={70} r={8} fill={WOOD} />
          <Trim d={`M${x - 7} 70H${x + 7}M${x} 63V77`} color="#4e3220" w={1.2} />
          <circle cx={x} cy={70} r={2.4} fill={GOLD} />
        </g>
      ))}
      <Rod d="M14 63L40 26L66 63M25 47H55" w={4.4} />
      <Trim d="M12 39L8 58M15 39L15 58M18 38L22 57" color="#c9a24e" w={1} />
      <Rod d="M12 39L112 6" w={4.6} color="#7a4a34" shine="#c0915a" />
      <Trim d="M112 6Q117 17 111 22M112 6Q104 14 101 21" color="#8a603a" w={1.2} />
      <circle cx={106} cy={28} r={8} fill="url(#g-stone)" />
      <Trim d="M101 25Q104 21 109 22" color="#e9e5da" w={1.2} />
      <Studs at={[[63, 22.2], [88, 14]]} r={2} />
      <circle cx={40} cy={26} r={4.5} fill={GOLD} />
    </>
  ),
  drum: (
    <>
      <Rod d="M10 38L29 9M110 38L91 9" w={3.6} />
      <circle cx={29} cy={8} r={6.5} fill={LAC} />
      <circle cx={91} cy={8} r={6.5} fill={LAC} />
      <circle cx={27} cy={6} r={2} fill="#fff" opacity={0.5} stroke="none" />
      <circle cx={89} cy={6} r={2} fill="#fff" opacity={0.5} stroke="none" />
      <Trim d="M26 15Q32 22 27 30M94 15Q88 22 93 30" color="#b8301f" w={1.6} />
      <path d="M22 44Q60 39 98 44V76Q60 81 22 76Z" fill={LAC} />
      <Trim d="M34 43Q60 40 86 43M34 77Q60 80 86 77" color="#f0a58c" w={1} />
      <Trim d="M44 58q4 -6 9 -1q-3 4 -6 1M57 63q5 -6 10 0q-3 4 -6 1M71 57q4 -5 8 0" color="#f6dc8c" w={1.2} />
      <Studs at={[0, 1, 2, 3, 4, 5].flatMap((i) => [[30, 46 + i * 5.6], [90, 46 + i * 5.6]])} r={1.6} />
      <ellipse cx={22} cy={60} rx={6} ry={16} fill={SILK} />
      <ellipse cx={98} cy={60} rx={6} ry={16} fill={SILK} />
      <ellipse cx={98} cy={60} rx={3} ry={9} fill="none" stroke="#c9a24e" strokeWidth={0.9} />
    </>
  ),
  flamer: (
    <>
      <Rod d="M4 52H36" w={3.2} />
      <path d="M13 34H27V86H13Z" fill={IRON} />
      <Trim d="M16 38V82" color="#fff" w={1} />
      <path d="M11 40H29V45H11ZM11 60H29V65H11ZM11 76H29V81H11Z" fill={GOLD} />
      <circle cx={4} cy={52} r={3} fill={GOLD} />
      <circle cx={36} cy={52} r={3} fill={GOLD} />
      <path d="M12 34L7 22H33L28 34Z" fill={GOLD} />
      <Trim d="M10 25H30" color="#8a621c" w={0.9} />
      <path d="M20 0Q34 8 30 17Q26 23 20 20Q14 23 10 17Q6 8 20 0Z" fill={LAC} />
      <path d="M20 7Q27 12 24 17Q21 20 20 17Q19 20 16 17Q13 12 20 7Z" fill={GOLD} stroke="none" />
      <Trim d="M9 12Q4 9 6 3M31 12Q36 9 34 3" color="#c4452f" w={1.4} />
      <path d="M4 84H76V116H4Z" fill={WOOD} />
      <path d="M4 84H76V90H4ZM4 110H76V116H4ZM4 84H10V116H4ZM70 84H76V116H70Z" fill={GOLD} />
      <path d="M40 94H66V106H40Z" fill={LAC} />
      <circle cx={53} cy={100} r={4} fill={JADE} />
      <Trim d="M14 96H32M14 104H32" color="#d9ab74" w={0.9} />
    </>
  ),
  bomb: (
    <>
      <circle cx={40} cy={46} r={29} fill={INK} />
      <Trim d="M15 36Q24 22 38 20" color="#8a8590" w={2.2} />
      <Trim d="M11 46Q40 56 69 46" color="#c9a24e" w={1.4} />
      <Trim d="M18 27Q42 46 30 73M62 27Q38 46 50 73M12 52Q40 36 68 52M14 60Q40 72 66 60" color="#a87050" w={1.7} />
      <circle cx={40} cy={47} r={9} fill={GOLD} />
      <Trim d="M35 52V42H45V50H38.5V45.5H42" color="#8a621c" w={1.3} />
      <path d="M32 14H48V20H32Z" fill={IRON} />
      <path d="M30 11H50V15H30Z" fill={GOLD} />
      <Trim d="M40 11Q42 4 50 5Q56 6 58 3" color="#8a603a" w={2.4} />
      <path d="M61 0Q67 4 63 9Q60 11 58 8Q56 5 61 0Z" fill={LAC} />
      <path d="M61 3Q64 6 62 8Q60 8 60 6Z" fill={GOLD} stroke="none" />
    </>
  ),
  skybow: (
    <>
      <path d="M51 14H69L70 110Q60 117 50 110Z" fill={WOOD} />
      <Trim d="M55 40V60M55 70V92" color="#d9ab74" w={0.9} />
      <Trim d="M60 14V96" color="#7a4a34" w={2} />
      <path d="M60 92L54 104L60 100L66 104Z" fill={SILK} />
      <path d="M4 38Q12 8 44 10H76Q108 8 116 38L109 38Q100 20 76 20H44Q20 20 11 38Z" fill={LAC} />
      <Trim d="M13 28Q25 14 44 14M76 14Q95 14 107 28" color="#f0a58c" w={1} />
      <Trim d="M8 39L60 56L112 39" color="#efe6cf" w={1.3} />
      <circle cx={7} cy={38} r={3.4} fill={GOLD} />
      <circle cx={113} cy={38} r={3.4} fill={GOLD} />
      <path d="M60 0L68 14L60 11L52 14Z" fill={IRON} />
      <path d="M46 20H74V34H46Z" fill={GOLD} />
      <circle cx={60} cy={27} r={4} fill={JADE} />
      <path d="M64 64H72L70 84H66Z" fill={GOLD} />
      <path d="M50 108H70L66 118H54Z" fill={GOLD} />
    </>
  ),
  longgun: (
    <>
      <path d="M10 17H148V23H10Z" fill={WOOD} />
      <Trim d="M14 18.6H144" color="#d9ab74" w={0.8} />
      <path d="M10 16L2 20L10 24Z" fill={IRON} />
      <path d="M8 15H14V25H8ZM40 16H44V24H40ZM100 16H104V24H100Z" fill={GOLD} />
      <Trim d="M60 17L64 23M66 17L70 23M72 17L76 23M78 17L82 23" color="#a5352a" w={1.6} />
      <path d="M148 14Q136 6 124 4Q132 12 126 15Q134 18 122 24Q132 26 126 34Q138 32 148 26Z" fill={LAC} />
      <Trim d="M146 18Q136 14 128 9M146 22Q136 26 128 30" color="#f0a58c" w={0.8} />
      <path d="M146 14H160L164 17V23L160 26H146Z" fill={GOLD} />
      <Trim d="M151 15V25M156 15V25" color="#8a621c" w={0.8} />
      <path d="M164 15Q176 10 198 20Q176 30 164 25Z" fill={IRON} />
      <Trim d="M166 20H194" color="#56646a" w={1} />
      <Trim d="M168 14.6Q180 12.4 194 19" color="#fff" w={0.8} />
    </>
  ),
  thunder: (
    <>
      <Rod d="M20 6V76" w={5} />
      <path d="M16 72H24L20 80Z" fill={IRON} />
      <path d="M17 48H23V52H17ZM17 60H23V64H17Z" fill={LAC} />
      <path d="M20 0L25 6H15Z" fill={GOLD} />
      <Rod d="M14 10H146" w={4} />
      <path d="M30 13H134V32L124 38L114 32L104 38L94 32L84 38L74 32L64 38L54 32L44 38L34 32L30 34Z" fill={BLUE} />
      <path d="M30 13H134V18H30Z" fill={LAC} />
      <path d="M64 19L55 28H62L56 36L71 24H63L69 19ZM110 19L101 28H108L102 36L117 24H109L115 19Z" fill={GOLD} />
      <Trim d="M38 22h7v7h-5v-3h2M80 22h7v7h-5v-3h2M122 22h7v7h-5v-3h2" color="#f6dc8c" w={1.1} />
      <Studs at={[34, 44, 54, 64, 74, 84, 94, 104, 114, 124].map((x) => [x + 0, x % 20 === 4 ? 32 : 37.5])} r={1.5} />
      <circle cx={149} cy={10} r={5} fill={JADE} />
      <Trim d="M154 6l3 -3l1 3l2 -3M155 12l3 2l-1 2l3 2" color="#c9a24e" w={1.3} />
      <Studs at={[[20, 10]]} r={3} />
    </>
  ),
  crow: (
    <>
      <Crow x={38} y={15} a={-15} />
      <Crow x={84} y={13} a={14} />
      <path d="M6 36H114V76H6Z" fill={WOOD} />
      <path d="M4 32H116V40H4Z" fill={LAC} />
      <Trim d="M8 34.5H112" color="#f6dc8c" w={1} />
      {[48, 58, 68].map((y, r) =>
        Array.from({ length: 8 - (r % 2) }, (_, i) => (
          <circle key={`${y},${i}`} cx={20 + i * 11.5 + (r % 2) * 5.75} cy={y} r={3.6} fill="#241816" stroke="#c9a24e" strokeWidth={1} />
        )),
      )}
      <path d="M6 68H14V76H6ZM106 68H114V76H106Z" fill={GOLD} />
    </>
  ),
  puppet: (
    <>
      <path d="M12 6Q4 22 12 38L8 38Q0 22 8 6Z" fill={LAC} />
      <Trim d="M11 7L24 22L11 37" color="#efe6cf" w={1} />
      <Rod d="M7 22H34" w={3.4} />
      <path d="M6 19L1 22L6 25Z" fill={IRON} />
      <path d="M108 46Q116 62 108 78L112 78Q120 62 112 46Z" fill={LAC} />
      <Trim d="M109 47L96 62L109 77" color="#efe6cf" w={1} />
      <Rod d="M86 62H113" w={3.4} />
      <path d="M114 59L119 62L114 65Z" fill={IRON} />
      <Rod d="M50 34L41 30L34 23M70 54L80 58L88 62" w={3.4} />
      <path d="M48 30H72L74 70H46Z" fill={WOOD} />
      <path d="M51 36H69V52H51Z" fill={LAC} />
      <Trim d="M54 40q3 -3 6 0q3 3 6 0M54 47q3 -3 6 0q3 3 6 0" color="#f6dc8c" w={1} />
      <path d="M45 64H75V70H45ZM57 27H63V31H57Z" fill={GOLD} />
      <path d="M44 70H76V76H44Z" fill={WOOD} />
      <Studs at={[[50, 34], [41, 30], [70, 54], [80, 58], [50, 76], [70, 76]]} r={2.4} />
      <circle cx={60} cy={18} r={10} fill={WOOD} />
      <Trim d="M55 18h3M62 18h3" color="#2a1a12" w={2} />
      <circle cx={54} cy={22} r={1.6} fill="#d9664c" stroke="none" />
      <circle cx={66} cy={22} r={1.6} fill="#d9664c" stroke="none" />
      <path d="M49 14Q60 2 71 14Z" fill={LAC} />
      <circle cx={60} cy={5.5} r={2.4} fill={GOLD} />
    </>
  ),
  blade: (
    <>
      <circle cx={60} cy={60} r={27} fill="none" stroke={LINE} strokeWidth={5} />
      <circle cx={60} cy={60} r={27} fill="none" stroke="#a9b5b8" strokeWidth={2.6} />
      {[0, 90, 180, 270].map((r) => (
        <g key={r} transform={`rotate(${r} 60 60)`}>
          <path d="M54 46Q50 20 60 2Q64 18 78 26Q68 34 66 48Z" fill={IRON} />
          <Trim d="M60 7Q56.5 24 58 44" color="#56646a" w={1} />
          <Trim d="M62 9Q66 18 74 25" color="#fff" w={1} />
        </g>
      ))}
      <circle cx={60} cy={60} r={15} fill={GOLD} />
      <circle cx={60} cy={60} r={10} fill={LAC} />
      <Studs at={[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [60 + Math.cos(i * 0.785) * 12.5, 60 + Math.sin(i * 0.785) * 12.5])} r={1} />
      <circle cx={60} cy={60} r={4} fill={JADE} />
    </>
  ),
  whetstone: (
    <>
      <path d="M20 0Q24 6 20 8Q16 6 20 0Z" fill={BLUE} />
      <path d="M10 10Q20 14 30 10V58H10Z" fill="url(#g-stone)" />
      <path d="M25 12V58H30V10Z" fill="#625d53" stroke="none" opacity={0.45} />
      <Trim d="M14 20L22 26M14 34L24 40M14 46L20 50" color="#4c4840" w={0.9} />
      <Trim d="M13 16V54" color="#ece8de" w={1.2} />
      <path d="M4 56H36V76H4Z" fill={WOOD} />
      <path d="M4 56h5v20h-5ZM31 56h5v20h-5Z" fill={GOLD} />
      <Trim d="M12 63H28M12 69H28" color="#d9ab74" w={0.9} />
    </>
  ),
  furnace: (
    <>
      <Rod d="M7 22Q1 24 3 31M33 22Q39 24 37 31" w={3} color="#cf9f3e" shine="#fbe8a6" />
      <path d="M8 78Q5 70 11 65Q12 71 16 69Q16 62 21 59Q22 67 26 67Q28 63 30 65Q35 71 32 78Z" fill={LAC} />
      <path d="M13 78Q12 73 15 71Q17 74 20 72Q21 68 24 66Q25 72 28 74Q29 77 28 78Z" fill={GOLD} stroke="none" />
      <Rod d="M11 52L7 66M29 52L33 66M20 54V64" w={3} color="#cf9f3e" shine="#fbe8a6" />
      <path d="M6 21H34Q38 40 30 54H10Q2 40 6 21Z" fill={LAC} />
      <circle cx={20} cy={38} r={7} fill={SILK} />
      <path d="M20 31A3.5 3.5 0 0 1 20 38A3.5 3.5 0 0 0 20 45A7 7 0 0 1 20 31Z" fill={INK} stroke="none" />
      <path d="M8 20Q8 10 20 9Q32 10 32 20Z" fill={GOLD} />
      <path d="M5 19H35V24H5Z" fill={GOLD} />
      <Trim d="M12 15Q20 12 28 15" color="#8a621c" w={0.9} />
      <circle cx={20} cy={6} r={3.5} fill={GOLD} />
    </>
  ),
  scope: (
    <>
      <path d="M4 15H22V25H4Z" fill={WOOD} />
      <path d="M22 12H46V28H22Z" fill={LAC} />
      <path d="M46 8H72V32H46Z" fill={WOOD} />
      <Trim d="M27 20q4 -4 8 0q4 4 8 0" color="#f6dc8c" w={1.1} />
      <Trim d="M51 14H67M51 26H67" color="#d9ab74" w={0.8} />
      <path d="M3 14H8V26H3ZM20 11H25V29H20ZM44 7H49V33H44ZM70 6H75V34H70Z" fill={GOLD} />
      <ellipse cx={76} cy={20} rx={2.6} ry={12} fill={JADE} />
      <Trim d="M34 28V32" color="#a5352a" w={1.4} />
      <circle cx={34} cy={34} r={2} fill={LAC} />
      <Trim d="M33 36L32 40M35 36L36 40" color="#b8301f" w={1.2} />
    </>
  ),
  bracer: (
    <>
      <Rod d="M30 21H52" w={4} color="#cf9f3e" shine="#fbe8a6" />
      <Gear x={60} y={20} r={10} />
      <path d="M8 8Q20 4 32 8L34 72Q20 78 6 72Z" fill={BLUE} />
      <path d="M7 8Q20 3 33 8V15Q20 10 7 15ZM6 66Q20 71 34 66V72Q20 77 6 72Z" fill={GOLD} />
      <Trim d="M12 24L28 32M28 24L12 32M12 40L28 48M28 40L12 48M12 54L28 60M28 54L12 60" color="#b8301f" w={1.4} />
      <Trim d="M10 18Q9 40 10 62" color="#9fc4d6" w={1.2} />
      <Studs at={[[10, 20], [30, 20], [10, 36], [30, 36], [10, 52], [30, 52]]} r={1.8} />
    </>
  ),
  toolbox: (
    <>
      <Rod d="M20 36L42 10" w={3.4} />
      <path d="M37.5 1.4L51.1 13.2L46.5 18.6L32.9 6.8Z" fill={IRON} />
      <path d="M52 4H58V30H76V36H52Z" fill={GOLD} />
      <Trim d="M55 10h3M55 16h3M55 22h3M63 33v-3M69 33v-3" color="#8a621c" w={0.8} />
      <path d="M6 34H74V76H6Z" fill={WOOD} />
      <path d="M4 32H76V40H4Z" fill={LAC} />
      <Trim d="M8 34.5H72" color="#f0a58c" w={1} />
      <Trim d="M10 52H28M52 52H70M10 64H70" color="#d9ab74" w={0.9} />
      <path d="M33 45H47V58H33Z" fill={GOLD} />
      <Trim d="M40 49V54" color="#2a1a12" w={1.6} />
      <path d="M6 68H14V76H6ZM66 68H74V76H66Z" fill={GOLD} />
    </>
  ),
  barricade: (
    <>
      {[10, 40, 70, 100].map((x) => (
        <g key={x}>
          <Rod d={`M${x} 37L${x + 12} 8M${x + 12} 37L${x} 8`} w={3.6} />
          <path d={`M${x - 3} 10L${x - 2} 1L${x + 3} 7ZM${x + 15} 10L${x + 14} 1L${x + 9} 7Z`} fill={IRON} />
        </g>
      ))}
      <path d="M4 18H116V28H4Z" fill={WOOD} />
      <Trim d="M10 20.5H60M66 25.5H110" color="#4e3220" w={0.8} />
      <ellipse cx={4.5} cy={23} rx={3} ry={5} fill="#d9ab74" />
      <ellipse cx={115.5} cy={23} rx={3} ry={5} fill="#d9ab74" />
      {[16, 46, 76, 106].map((x) => <path key={x} d={`M${x - 2.5} 17H${x + 2.5}V29H${x - 2.5}Z`} fill={LAC} />)}
    </>
  ),
  jade: (
    <>
      <Trim d="M20 1V7" color="#b8301f" w={1.6} />
      <path d="M17 5h6v4h-6Z" fill={LAC} />
      <circle cx={20} cy={20} r={11} fill={JADE} />
      <circle cx={20} cy={20} r={4} fill="#f8f0da" />
      <Trim d="M12 18q2 -5 6 -4M28 22q-2 5 -6 4" color="#d7f0e0" w={1} />
      <circle cx={15} cy={15} r={1.3} fill="#fff" stroke="none" />
      <circle cx={20} cy={33.5} r={1.8} fill={LAC} />
      <Trim d="M18.5 35L17 39.5M20 35.5V40M21.5 35L23 39.5" color="#b8301f" w={1.2} />
    </>
  ),
  scroll: (
    <>
      <path d="M4 12L6 9L9 11V34H4Z" fill="#d9bf86" />
      {[9, 14, 19, 24].map((x) => <path key={x} d={`M${x} 6H${x + 5}V34H${x}Z`} fill="#d9bf86" />)}
      <Trim d="M6.5 15v3M6.5 21v4M11.5 11v3M11.5 16v6M16.5 11v4M16.5 18v3M16.5 23v3M21.5 12v4M21.5 19v5M26.5 11v3M26.5 17v4" color="#2a1a12" w={1.1} />
      <Trim d="M3 9.5H30M3 29.5H30" color="#7a3a24" w={1.4} />
      <rect x={29} y={4} width={8} height={32} rx={4} fill={WOOD} />
      <Trim d="M31.5 8V32M34.5 8V32" color="#d9ab74" w={0.8} />
    </>
  ),
}

export default function ItemIcon({ kind, className }: { kind: ItemKind; className?: string }) {
  const cells = shapeCells(kind, 0)
  const w = Math.max(...cells.map((c) => c.x)) + 1
  const h = Math.max(...cells.map((c) => c.y)) + 1
  return (
    <svg className={className} viewBox={`0 0 ${w * 40} ${h * 40}`} aria-hidden="true" stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" strokeLinecap="round"
      style={{ '--uw': w, '--uh': h } as CSSProperties}>
      {ART[kind]}
    </svg>
  )
}
