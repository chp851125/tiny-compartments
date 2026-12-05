import type { CSSProperties, ReactNode } from 'react'
import { shapeCells } from './bag'
import type { ItemKind } from './bag'

const INK = '#23211e'
const WOOD = '#7a5f45'
const IRON = '#8d9291'
const PALE = '#f4f1e8'
const RED = '#9c3b2e'
const GOLD = '#c9a24e'
const JADE = '#6f9a82'
const BLUE = '#4c6272'

// 每件以未旋轉的形狀繪製，一格 40 單位
const ART: Record<ItemKind, ReactNode> = {
  sleeve: (
    <>
      <path d="M6 8H42V32H32V74H8Z" fill="#4d5250" />
      {[12, 20, 28].map((y) => (
        <g key={y}>
          <path d={`M42 ${y}H66`} stroke={WOOD} strokeWidth={3} />
          <path d={`M64 ${y - 4}L77 ${y}L64 ${y + 4}Z`} fill={PALE} strokeWidth={1.5} />
        </g>
      ))}
      <path d="M14 42L26 48L14 54L26 60L14 66" fill="none" stroke={RED} strokeWidth={4} />
    </>
  ),
  crossbow: (
    <>
      <path d="M12 34Q60 -8 108 34" fill="none" stroke={WOOD} strokeWidth={7} />
      <path d="M12 34L60 28L108 34" fill="none" strokeWidth={1} />
      <path d="M52 6H68V72H52Z" fill={WOOD} />
      <path d="M46 22H74V36H46Z" fill={IRON} />
      <path d="M60 3L65 12H55Z" fill={IRON} />
      <path d="M60 48H72V56" fill="none" />
    </>
  ),
  shotgun: (
    <>
      <path d="M20 58L6 14Q60 -8 115 14L106 36Q66 26 20 58Z" fill={PALE} />
      <path d="M20 58L8 13M20 58L36 6M20 58L66 3M20 58L94 7M20 58L115 14" fill="none" stroke={IRON} strokeWidth={3.5} />
      <path d="M20 58L22 73" stroke={WOOD} strokeWidth={8} />
      <circle cx={20} cy={58} r={4} fill={GOLD} />
    </>
  ),
  repeater: (
    <>
      <path d="M126 4Q164 20 126 38" fill="none" stroke={WOOD} strokeWidth={6} />
      <path d="M126 4L116 21L126 38" fill="none" strokeWidth={1} />
      <path d="M6 16H146V28H6Z" fill={WOOD} />
      <path d="M46 28H116V72H46Z" fill={WOOD} />
      <path d="M52 40H110M52 52H110M52 62H110" stroke={IRON} strokeWidth={4} />
      <path d="M146 18L158 22L146 26Z" fill={IRON} />
    </>
  ),
  cannon: (
    <>
      <path d="M4 70H76" stroke={WOOD} strokeWidth={8} />
      <path d="M18 68L42 26L66 68M28 52H56" fill="none" stroke={WOOD} strokeWidth={6} />
      <path d="M16 52L104 10" stroke={WOOD} strokeWidth={7} />
      <path d="M104 10L96 28M104 10L114 28" fill="none" strokeWidth={1.5} />
      <circle cx={105} cy={29} r={11} fill="#8d8a82" />
      <path d="M5 46H27V64H5Z" fill={IRON} />
      <circle cx={42} cy={26} r={5} fill={GOLD} />
    </>
  ),
  drum: (
    <>
      <path d="M22 62L18 14M98 62L102 14" fill="none" stroke={WOOD} strokeWidth={6} />
      <circle cx={18} cy={14} r={9} fill={RED} />
      <circle cx={102} cy={14} r={9} fill={RED} />
      <path d="M30 48V70Q60 82 90 70V48Z" fill={RED} />
      <ellipse cx={60} cy={48} rx={30} ry={11} fill={PALE} />
      <path d="M34 60L46 74L58 62L70 75L84 60" fill="none" stroke={GOLD} strokeWidth={3} />
      <path d="M6 66H30M90 66H114" stroke={WOOD} strokeWidth={8} />
    </>
  ),
  flamer: (
    <>
      <path d="M20 3Q36 14 30 24Q24 30 20 20Q14 30 9 22Q6 12 20 3Z" fill={RED} />
      <path d="M12 28H28V108H12Z" fill={IRON} />
      <path d="M12 44H28M12 66H28" stroke={GOLD} strokeWidth={4} />
      <path d="M6 82H34V112H6Z" fill={WOOD} />
      <path d="M34 88H72V112H34Z" fill={RED} />
      <path d="M42 88V112M64 88V112" stroke={GOLD} strokeWidth={3} />
    </>
  ),
  bomb: (
    <>
      <circle cx={38} cy={48} r={27} fill="#4d5250" />
      <path d="M28 16H48V24H28Z" fill={IRON} />
      <path d="M38 16Q42 2 62 10" fill="none" stroke={WOOD} strokeWidth={3} />
      <path d="M64 3L67 9L74 10L68 14L70 21L63 16L57 20L59 13L54 8L61 9Z" fill={GOLD} />
      <path d="M26 44L38 32L50 44L38 62Z" fill={RED} />
    </>
  ),
  skybow: (
    <>
      <path d="M6 36Q60 -18 114 36" fill="none" stroke={WOOD} strokeWidth={7} />
      <path d="M6 36L60 46L114 36" fill="none" strokeWidth={1} />
      <path d="M53 12H67V114H53Z" fill={WOOD} />
      <path d="M46 52H74V66H46Z" fill={IRON} />
      <path d="M60 2L68 18H52Z" fill={IRON} />
      <path d="M14 94H106" stroke={WOOD} strokeWidth={9} />
      <path d="M20 88V100M100 88V100" stroke={GOLD} strokeWidth={5} />
    </>
  ),
  longgun: (
    <>
      <path d="M6 20H152" stroke={WOOD} strokeWidth={8} />
      <path d="M148 10L170 8L196 20L170 32L148 30L156 20Z" fill={IRON} />
      <path d="M160 20H188" />
      <path d="M146 20Q134 24 128 36M146 20Q132 16 124 26M146 20Q136 10 130 5" fill="none" stroke={RED} strokeWidth={4} />
      <path d="M8 14V26M52 14V26M60 14V26" stroke={GOLD} strokeWidth={4} />
    </>
  ),
  thunder: (
    <>
      <path d="M12 12H148" stroke={WOOD} strokeWidth={7} />
      <path d="M20 12V74" stroke={WOOD} strokeWidth={9} />
      <path d="M38 14H130V34L118 28L106 34L94 28L82 34L70 28L58 34L48 28L38 34Z" fill={GOLD} />
      <path d="M74 16L62 25H78L68 33M104 16L92 25H108L98 33" fill="none" stroke={RED} strokeWidth={3} />
      <path d="M140 12H156M140 12L152 3M140 12L152 22" fill="none" stroke={IRON} strokeWidth={4} />
      <path d="M12 52H28M12 62H28" stroke={RED} strokeWidth={4} />
    </>
  ),
  crow: (
    <>
      <path d="M8 22H112V72H8Z" fill={WOOD} />
      <path d="M8 34H112M30 22V72M90 22V72" stroke={GOLD} strokeWidth={3} />
      <path d="M60 4Q70 18 90 10Q84 26 70 28L74 40L60 34L46 40L50 28Q36 26 30 10Q50 18 60 4Z" fill={RED} />
      <circle cx={60} cy={55} r={10} fill={INK} />
    </>
  ),
  puppet: (
    <>
      <circle cx={42} cy={14} r={10} fill={WOOD} />
      <path d="M28 25H58L62 44L74 50V72H62L56 56H48V44H34L26 36H6V26H28Z" fill={WOOD} />
      <path d="M12 20Q-1 31 12 42M100 46Q115 57 100 70" fill="none" stroke={IRON} strokeWidth={4} />
      <path d="M12 20V42M100 46V70" fill="none" strokeWidth={1} />
      <path d="M3 31H28M76 58H112" stroke={IRON} strokeWidth={4} />
      <path d="M38 13h1M46 13h1" strokeWidth={3} />
      <path d="M32 33H54" stroke={RED} strokeWidth={4} />
    </>
  ),
  blade: (
    <>
      <path d="M60 3Q80 26 70 48Q94 40 117 60Q94 80 72 70Q80 94 60 117Q40 94 50 72Q26 80 3 60Q26 40 48 50Q40 26 60 3Z" fill={IRON} />
      <circle cx={60} cy={60} r={14} fill={WOOD} />
      <circle cx={60} cy={60} r={5} fill={RED} />
    </>
  ),
  whetstone: (
    <>
      <path d="M10 10L30 6V62L10 66Z" fill={IRON} />
      <path d="M4 62H36V74H4Z" fill={WOOD} />
      <path d="M15 20L25 38M15 36L25 52" />
    </>
  ),
  furnace: (
    <>
      <path d="M14 14Q20 2 22 10Q30 8 26 18Z" fill={RED} />
      <path d="M7 24H33L36 32Q40 52 28 60H12Q0 52 4 32Z" fill={RED} />
      <path d="M12 60L8 74M28 60L32 74M20 62V70M6 32H34" strokeWidth={3} />
      <circle cx={20} cy={46} r={6} fill={GOLD} />
    </>
  ),
  scope: (
    <>
      <path d="M6 14H34V28H6ZM34 11H58V31H34ZM58 7H74V35H58Z" fill={WOOD} />
      <path d="M34 11V31M58 7V35M74 9V33" stroke={GOLD} strokeWidth={4} />
    </>
  ),
  bracer: (
    <>
      <path d="M6 12Q40 2 74 12L70 32Q50 28 38 38Q30 50 34 72Q20 79 6 70Q12 42 6 12Z" fill={BLUE} />
      <path d="M11 17Q40 9 68 17M11 66Q20 71 29 67" fill="none" stroke={GOLD} strokeWidth={4} />
      {[[24, 23], [44, 20], [62, 22], [21, 40], [20, 55]].map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={3.5} fill={GOLD} strokeWidth={1.5} />
      ))}
    </>
  ),
  toolbox: (
    <>
      <path d="M26 24V12H54V24" fill="none" stroke={WOOD} strokeWidth={5} />
      <path d="M7 24H73V70H7Z" fill={WOOD} />
      <path d="M7 40H73" />
      <path d="M33 34H47V48H33Z" fill={GOLD} />
    </>
  ),
  barricade: (
    <>
      <path d="M4 24H116" stroke={WOOD} strokeWidth={8} />
      {[8, 38, 68, 98].map((x) => (
        <path key={x} d={`M${x} 36L${x + 16} 6M${x + 16} 36L${x} 6`} stroke={WOOD} strokeWidth={4} />
      ))}
    </>
  ),
  jade: (
    <>
      <path d="M20 4L33 14L30 29L20 34L10 29L7 14Z" fill={JADE} />
      <path d="M7 14H33M20 4L14 14L20 34L26 14Z" fill="none" strokeWidth={1} />
    </>
  ),
  scroll: (
    <>
      <path d="M9 6H31V32H9Z" fill={PALE} />
      <path d="M7 4V34M33 4V34" stroke={WOOD} strokeWidth={5} />
      <path d="M15 11V27M21 11V24M27 11V27" strokeWidth={1.2} />
    </>
  ),
}

export default function ItemIcon({ kind, className }: { kind: ItemKind; className?: string }) {
  const cells = shapeCells(kind, 0)
  const w = Math.max(...cells.map((c) => c.x)) + 1
  const h = Math.max(...cells.map((c) => c.y)) + 1
  return (
    <svg className={className} viewBox={`0 0 ${w * 40} ${h * 40}`} aria-hidden="true" stroke={INK} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"
      style={{ '--uw': w, '--uh': h } as CSSProperties}>
      {ART[kind]}
    </svg>
  )
}
