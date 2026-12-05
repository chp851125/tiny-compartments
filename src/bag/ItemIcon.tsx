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

// 每件以未旋轉的形狀繪製，一格 40 單位
const ART: Record<ItemKind, ReactNode> = {
  sleeve: (
    <>
      {[12, 20, 28].map((y) => (
        <g key={y}>
          <Rod d={`M40 ${y}H66`} w={2.6} />
          <path d={`M63 ${y - 4.5}L78 ${y}L63 ${y + 4.5}L66 ${y}Z`} fill={IRON} />
        </g>
      ))}
      <path d="M6 7H43V33H33V75H7Z" fill={LAC} />
      <path d="M5 6H44V12H5ZM6 68H34V76H6ZM36 6H43V34H36Z" fill={GOLD} />
      <Trim d="M10 16V64M10 16H32" color="#f0a58c" w={1} />
      <path d="M20 22L29 33L20 44L11 33Z" fill={JADE} />
      <Trim d="M12 50L28 56L12 62" w={2} />
      <Studs at={[[39.5, 17], [39.5, 26]]} r={1.6} />
    </>
  ),
  crossbow: (
    <>
      <path d="M8 37Q20 14 48 15H72Q100 14 112 37L106 36Q92 24 72 25H48Q28 24 14 36Z" fill={LAC} />
      <Trim d="M16 29Q30 18 50 19M70 19Q90 18 104 29" color="#f0a58c" />
      <Trim d="M10 36L60 31L110 36" color="#efe6cf" />
      <path d="M52 8H68L70 70Q60 78 50 70Z" fill={WOOD} />
      <Trim d="M56 12V68M64 40V66" color="#d9ab74" w={0.9} />
      <path d="M45 22H75V35H45Z" fill={GOLD} />
      <Trim d="M49 26H71M49 31H71" color="#7a571a" w={0.8} />
      <path d="M60 1L66 13L60 10L54 13ZM64 46Q78 48 74 60L70 59Q72 51 64 52Z" fill={IRON} />
      <Trim d="M50 40H70M51 44H69" color="#a5352a" w={2.4} />
      <Studs at={[[11, 36], [109, 36]]} r={3.5} />
      <Studs at={[[60, 62]]} r={3} />
    </>
  ),
  shotgun: (
    <>
      <path d="M20 58L5 15Q60 -10 116 15L104 39Q64 26 20 58Z" fill={SILK} />
      <path d="M20 58L5 15Q60 -10 116 15L112 23Q60 2 10 29Z" fill={LAC} />
      <Trim d="M9 15Q60 -6 112 16" color="#e8c46a" />
      <Trim d="M34 24Q48 14 56 22M44 30Q60 20 76 22" color="#4f8a76" w={2} />
      <circle cx={80} cy={18} r={5} fill={LAC} stroke="none" />
      {['M20 58L7 14', 'M20 58L32 6', 'M20 58L60 3', 'M20 58L90 7', 'M20 58L115 15'].map((d) => <Rod key={d} d={d} w={2.4} />)}
      <path d="M17 56L25 58L23 77L15 76Z" fill={WOOD} />
      <Studs at={[[20, 58]]} r={5} />
      <Trim d="M19 76Q8 70 9 60M19 76Q13 70 15 66" color="#b3321f" w={2} />
    </>
  ),
  repeater: (
    <>
      <path d="M124 2Q168 20 124 40L125 34Q150 20 125 8Z" fill={LAC} />
      <Trim d="M125 4L116 22L125 38" color="#8d8473" w={1} />
      <path d="M6 16H146V28H6Z" fill={WOOD} />
      <path d="M146 17L159 22L146 27Z" fill={IRON} />
      <path d="M46 28H116V73H46Z" fill={LAC} />
      <path d="M43 28H119V36H43ZM43 66H119V76H43Z" fill={GOLD} />
      <path d="M54 41H108V61H54Z" fill={WOOD} />
      <Trim d="M60 46H102M60 51H102M60 56H102" color="#e9e2c8" w={1.6} />
      <path d="M12 12H24V32H12ZM98 13H108V31H98Z" fill={GOLD} />
      <Studs at={[[49, 51], [113, 51]]} />
    </>
  ),
  cannon: (
    <>
      <path d="M3 66H77V76H3Z" fill={WOOD} />
      <Rod d="M18 68L42 26L66 68M28 52H56" w={5} />
      <Rod d="M16 52L104 10" w={6} />
      <Trim d="M104 10L96 28M104 10L114 28" color="#e9e2c8" />
      <circle cx={105} cy={29} r={11} fill="url(#g-stone)" />
      <Trim d="M99 25Q103 20 109 22M104 34L108 30" color="#e9e5da" />
      <path d="M5 45H28V65H5Z" fill={IRON} />
      <path d="M5 50H28V56H5Z" fill={LAC} />
      <Studs at={[[42, 26]]} r={5.5} />
      <Studs at={[[12, 71], [68, 71]]} r={3} />
    </>
  ),
  drum: (
    <>
      <path d="M20 62L16 16H22L28 62ZM100 62L104 16H98L92 62Z" fill={WOOD} />
      <circle cx={19} cy={14} r={10} fill={LAC} />
      <circle cx={101} cy={14} r={10} fill={LAC} />
      <circle cx={16} cy={11} r={2.8} fill="#fff" opacity={0.5} stroke="none" />
      <circle cx={98} cy={11} r={2.8} fill="#fff" opacity={0.5} stroke="none" />
      <path d="M28 47Q22 60 30 71Q60 85 90 71Q98 60 92 47Z" fill={LAC} />
      <ellipse cx={60} cy={47} rx={32} ry={11} fill={GOLD} />
      <ellipse cx={60} cy={46.5} rx={27} ry={8} fill={SILK} />
      <Trim d="M52 46Q56 41 62 44Q68 47 62 50Q56 51 58 46" color="#9c3b2e" w={1.6} />
      <Studs at={Array.from({ length: 9 }, (_, i) => [32 + i * 7, 56 + Math.sin((i / 8) * Math.PI) * 5])} r={1.8} />
      <Trim d="M36 66Q48 74 60 65Q72 74 84 66" color="#e8c46a" w={1.6} />
      <path d="M4 62H32V72H4ZM88 62H116V72H88Z" fill={WOOD} />
    </>
  ),
  flamer: (
    <>
      <path d="M20 2Q38 13 31 24Q24 31 20 22Q14 31 8 23Q4 12 20 2Z" fill={LAC} />
      <path d="M20 10Q28 17 23 23Q20 27 17 22Q13 17 20 10Z" fill={GOLD} stroke="none" />
      <path d="M13 28H27V84H13Z" fill={IRON} />
      <path d="M10 28H30V34H10ZM11 44H29V50H11ZM11 66H29V72H11Z" fill={GOLD} />
      <path d="M5 82H35V113H5Z" fill={WOOD} />
      <path d="M34 87H73V113H34Z" fill={LAC} />
      <path d="M41 87H46V113H41ZM61 87H66V113H61ZM3 79H37V85H3Z" fill={GOLD} />
      <circle cx={53.5} cy={100} r={5} fill={JADE} />
      <Studs at={[[11, 92], [29, 92], [11, 106], [29, 106]]} />
    </>
  ),
  bomb: (
    <>
      <circle cx={38} cy={48} r={28} fill={INK} />
      <Trim d="M17 40Q22 26 34 24" color="#b9b4c4" w={2.4} />
      <path d="M27 15H49V25H27Z" fill={GOLD} />
      <Trim d="M38 15Q42 2 62 10" color="#8a603a" w={3} />
      <path d="M64 2L67 9L75 10L69 14L71 22L63 17L56 21L59 13L53 8L61 9Z" fill={GOLD} />
      <path d="M26 45L38 32L50 45L38 63Z" fill={LAC} />
      <Trim d="M38 38V56M32 45H44" w={1.8} />
      <Trim d="M12 52Q38 66 64 52" color="#cf9f3e" w={2} />
    </>
  ),
  skybow: (
    <>
      <path d="M3 38Q18 8 50 8H70Q102 8 117 38L110 37Q94 20 70 20H50Q26 20 10 37Z" fill={LAC} />
      <Trim d="M14 27Q28 13 50 13M70 13Q92 13 106 27" color="#f0a58c" />
      <Trim d="M7 37L60 47L113 37" color="#efe6cf" />
      <path d="M52 12H68L69 114Q60 119 51 114Z" fill={WOOD} />
      <path d="M45 51H75V67H45Z" fill={GOLD} />
      <circle cx={60} cy={59} r={4.5} fill={JADE} />
      <path d="M60 1L70 19L60 15L50 19Z" fill={IRON} />
      <path d="M12 88H108V100H12Z" fill={LAC} />
      <path d="M16 85H25V103H16ZM95 85H104V103H95Z" fill={GOLD} />
      <Trim d="M56 22V48M56 72V86M56 104V112" color="#d9ab74" w={1} />
      <Studs at={[[8, 37], [112, 37]]} r={3.5} />
    </>
  ),
  longgun: (
    <>
      <path d="M4 17H150V23H4Z" fill={WOOD} />
      <Trim d="M8 18.5H146" color="#d9ab74" w={0.9} />
      <path d="M146 14H156L172 6Q186 14 198 20Q186 26 172 34L156 26H146Z" fill={IRON} />
      <Trim d="M158 20H194" color="#4c585c" />
      <Trim d="M170 11Q180 16 190 19" color="#fff" w={1} />
      <path d="M148 14Q136 12 120 4Q130 14 122 16Q132 18 118 28Q134 28 148 26Z" fill={LAC} />
      <Trim d="M146 18Q134 16 126 10M146 23Q134 24 126 28" color="#f0a58c" w={0.8} />
      <path d="M148 13H157V27H148ZM2 15H11V25H2ZM52 16H58V24H52ZM64 16H70V24H64Z" fill={GOLD} />
      <Trim d="M20 17L28 23M28 17L36 23M36 17L44 23" color="#c4452f" w={2} />
    </>
  ),
  thunder: (
    <>
      <path d="M12 8H146V16H12Z" fill={WOOD} />
      <path d="M15 10H25V76H15Z" fill={WOOD} />
      <path d="M36 16H132V35L120 28L108 35L96 28L84 35L72 28L60 35L48 28L36 35Z" fill={GOLD} />
      <path d="M36 16H132V21H36Z" fill={LAC} />
      <Trim d="M74 18L62 26H78L68 33M104 18L92 26H108L98 33" color="#9c2a1e" w={2.6} />
      <Trim d="M44 24Q50 20 56 24M114 24Q120 20 126 24" color="#4f8a76" w={2} />
      <Rod d="M142 12H157M142 12L153 3M142 12L153 22" w={3} color="#a9b5b8" shine="#fff" />
      <path d="M13 50H27V55H13ZM13 62H27V67H13Z" fill={LAC} />
      <circle cx={146} cy={12} r={5} fill={JADE} />
      <Studs at={[[20, 12], [20, 75]]} r={4} />
    </>
  ),
  crow: (
    <>
      <path d="M7 30H113V74H7Z" fill={WOOD} />
      <path d="M7 20Q60 12 113 20V32H7Z" fill={LAC} />
      <Trim d="M12 22Q60 16 108 22" color="#f0a58c" />
      <Trim d="M14 40H40M80 40H106M14 66H40M80 66H106" color="#d9ab74" w={0.9} />
      <path d="M26 24H34V74H26ZM86 24H94V74H86Z" fill={GOLD} />
      <circle cx={60} cy={53} r={17} fill={GOLD} />
      <circle cx={60} cy={53} r={13} fill="#241816" />
      <path d="M60 3Q68 16 92 8Q86 18 96 20Q82 22 84 30Q72 26 68 32L74 46L60 39L46 46L52 32Q48 26 36 30Q38 22 24 20Q34 18 28 8Q52 16 60 3Z" fill={LAC} />
      <Trim d="M44 17Q52 20 58 14M76 17Q68 20 62 14" color="#f2c14e" w={1.6} />
      <Studs at={[[11, 35], [11, 69], [109, 35], [109, 69], [30, 50], [90, 50]]} r={2.2} />
    </>
  ),
  puppet: (
    <>
      <path d="M28 25H58L62 44L74 50V73H61L56 57H47V45H34L26 37H6V26H28Z" fill={WOOD} />
      <path d="M31 27H55L58 43H48L36 40Z" fill={LAC} />
      <circle cx={42} cy={14} r={11} fill={WOOD} />
      <path d="M31 11Q42 -4 53 11Z" fill={LAC} />
      <path d="M12 18Q-2 31 12 44M100 44Q116 57 100 72" fill="none" stroke="#7d8a8e" strokeWidth={4} />
      <Trim d="M12 18V44M100 44V72" color="#8d8473" w={1} />
      <Rod d="M5 31H28M76 58H110" w={3} color="#a9b5b8" shine="#fff" />
      <Trim d="M37 15h2M45 15h2" color="#2a1a12" w={3} />
      <path d="M32 31H56V36H32Z" fill={GOLD} />
      <Studs at={[[28, 31], [60, 47], [67, 62]]} r={3.2} />
    </>
  ),
  blade: (
    <>
      {[0, 90, 180, 270].map((r) => (
        <g key={r} transform={`rotate(${r} 60 60)`}>
          <path d="M60 2Q82 24 72 50L60 46L50 50Q40 28 60 2Z" fill={IRON} />
          <Trim d="M60 8Q70 26 66 44" color="#fff" />
          <Trim d="M60 14V44" color="#56646a" w={1} />
          <circle cx={60} cy={38} r={2.6} fill={JADE} />
        </g>
      ))}
      <circle cx={60} cy={60} r={18} fill={GOLD} />
      <circle cx={60} cy={60} r={12} fill={LAC} />
      <circle cx={60} cy={60} r={5} fill={JADE} />
      <circle cx={57} cy={57} r={1.5} fill="#fff" stroke="none" />
    </>
  ),
  whetstone: (
    <>
      <path d="M10 11L30 6V62L10 67Z" fill="url(#g-stone)" />
      <Trim d="M14 14V60" color="#ece8de" />
      <Trim d="M17 24L25 38M17 40L25 54" color="#4c4840" w={1} />
      <path d="M4 61H36V75H4Z" fill={WOOD} />
      <path d="M4 61H10V75H4ZM30 61H36V75H30Z" fill={GOLD} />
    </>
  ),
  furnace: (
    <>
      <path d="M14 15Q18 0 23 9Q31 7 26 19Z" fill={LAC} />
      <Rod d="M12 59L8 74M28 59L32 74M20 62V72" w={3} color="#cf9f3e" shine="#fbe8a6" />
      <path d="M7 25H33L36 32Q41 52 28 61H12Q-1 52 4 32Z" fill={LAC} />
      <path d="M5 19H35V27H5ZM5 33H35V37H5Z" fill={GOLD} />
      <circle cx={20} cy={48} r={7} fill={GOLD} />
      <circle cx={20} cy={48} r={3} fill={JADE} />
      <Trim d="M8 42Q8 52 13 56" color="#f0a58c" />
    </>
  ),
  scope: (
    <>
      <path d="M5 14H35V28H5Z" fill={WOOD} />
      <path d="M34 11H59V31H34Z" fill={LAC} />
      <path d="M58 8H74V34H58Z" fill={WOOD} />
      <path d="M4 12H9V30H4ZM31 10H37V32H31ZM55 7H61V35H55ZM71 7H76V35H71Z" fill={GOLD} />
      <Trim d="M10 17H30M38 15H54" color="#f0c9a0" w={1} />
      <circle cx={47} cy={21} r={4} fill={JADE} />
    </>
  ),
  bracer: (
    <>
      <path d="M6 12Q40 1 74 12L70 32Q50 28 38 38Q30 50 34 72Q20 80 6 70Q12 42 6 12Z" fill={BLUE} />
      <Trim d="M10 18Q40 8 69 17M11 65Q20 71 30 66" w={3.4} />
      <Trim d="M14 32Q28 22 36 28Q28 36 18 52" color="#9fc4d6" />
      <circle cx={52} cy={21} r={5} fill={LAC} />
      <Studs at={[[24, 22], [40, 19], [64, 21], [20, 40], [19, 56]]} r={3.2} />
    </>
  ),
  toolbox: (
    <>
      <Rod d="M26 24V12H54V24" w={4} />
      <path d="M7 24H73V71H7Z" fill={WOOD} />
      <path d="M5 22H75V40H5Z" fill={LAC} />
      <Trim d="M10 26H70" color="#f0a58c" w={1} />
      <path d="M32 34H48V50H32Z" fill={GOLD} />
      <circle cx={40} cy={42} r={3} fill={JADE} />
      <path d="M7 61H17V71H7ZM63 61H73V71H63Z" fill={GOLD} />
      <Trim d="M20 55H60M20 63H60" color="#d9ab74" w={0.9} />
    </>
  ),
  barricade: (
    <>
      {[8, 38, 68, 98].map((x) => (
        <g key={x}>
          <Rod d={`M${x} 35L${x + 15} 8M${x + 15} 35L${x} 8`} w={3.6} />
          <path d={`M${x - 2} 11L${x - 1} 2L${x + 5} 8ZM${x + 17} 11L${x + 16} 2L${x + 10} 8Z`} fill={IRON} />
        </g>
      ))}
      <path d="M3 19H117V28H3Z" fill={LAC} />
      <Trim d="M7 21.5H113" color="#f0a58c" w={1} />
      <Studs at={[[15.5, 23.5], [45.5, 23.5], [75.5, 23.5], [105.5, 23.5]]} r={3} />
    </>
  ),
  jade: (
    <>
      <path d="M20 3L34 14L31 29L20 36L9 29L6 14Z" fill={GOLD} />
      <path d="M20 7L30 15L28 27L20 32L12 27L10 15Z" fill={JADE} />
      <Trim d="M10 15H30M20 7L15 15L20 32L25 15Z" color="#d7f0e0" w={0.8} />
      <circle cx={16} cy={13} r={1.6} fill="#fff" stroke="none" />
    </>
  ),
  scroll: (
    <>
      <path d="M9 7H31V33H9Z" fill={SILK} />
      <Rod d="M7 5V35M33 5V35" w={4} />
      <path d="M9 7H31V11H9ZM9 29H31V33H9Z" fill={BLUE} />
      <Trim d="M15 14V27M21 14V25M27 14V27" color="#2a1a12" w={1.1} />
      <path d="M22 22H28V28H22Z" fill={LAC} stroke="none" />
      <Studs at={[[7, 4], [33, 4], [7, 36], [33, 36]]} r={2.2} />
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
