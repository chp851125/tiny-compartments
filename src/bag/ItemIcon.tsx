import type { CSSProperties, ReactNode } from 'react'
import { shapeCells } from './bag'
import type { ItemKind } from './bag'

const INK = '#23211e'
const WOOD = '#7a5f45'
const IRON = '#8d9291'
const RED = '#9c3b2e'
const GOLD = '#c9a24e'

// 每件以未旋轉的形狀繪製，一格 40 單位
const ART: Record<ItemKind, ReactNode> = {
  sleeve: (
    <>
      <path d="M8 10H70V30H32V72H10Z" fill="url(#wash-wood)" />
      <path d="M14 16H64M14 24H64" />
      <path d="M64 12L76 16L64 20ZM64 22L76 26L64 28Z" fill="url(#wash-iron)" />
      <path d="M10 46H32M10 58H32" stroke={RED} strokeWidth={4} />
    </>
  ),
  crossbow: (
    <>
      <path d="M12 34Q60 -8 108 34" fill="none" stroke={WOOD} strokeWidth={7} />
      <path d="M12 34L60 28L108 34" fill="none" strokeWidth={1} />
      <path d="M52 6H68V72H52Z" fill="url(#wash-wood)" />
      <path d="M46 22H74V36H46Z" fill="url(#wash-iron)" />
      <path d="M60 3L65 12H55Z" fill="url(#wash-iron)" />
      <path d="M60 48H72V56" fill="none" />
    </>
  ),
  shotgun: (
    <>
      <path d="M34 12H96L114 5V35L96 28H34Z" fill="url(#wash-iron)" />
      <path d="M6 14H40V30L32 34L30 72L10 74L12 32L6 28Z" fill="url(#wash-wood)" />
      <path d="M52 12V28M72 12V28" stroke={GOLD} strokeWidth={4} />
      <circle cx={110} cy={20} r={3} fill={INK} />
    </>
  ),
  repeater: (
    <>
      <path d="M126 4Q164 20 126 38" fill="none" stroke={WOOD} strokeWidth={6} />
      <path d="M126 4L116 21L126 38" fill="none" strokeWidth={1} />
      <path d="M6 16H146V28H6Z" fill="url(#wash-wood)" />
      <path d="M46 28H116V72H46Z" fill="url(#wash-wood)" />
      <path d="M52 40H110M52 52H110M52 62H110" stroke={IRON} strokeWidth={4} />
      <path d="M146 18L158 22L146 26Z" fill="url(#wash-iron)" />
    </>
  ),
  cannon: (
    <>
      <path d="M8 16Q8 6 22 8L108 4V44L22 40Q8 42 8 32Z" fill="url(#wash-iron)" />
      <path d="M96 4V44M42 7V41M68 6V42" stroke={GOLD} strokeWidth={4} />
      <path d="M20 40L8 70H30L40 44M50 44L60 70H76L66 44Z" fill="url(#wash-wood)" />
      <circle cx={48} cy={60} r={15} fill="url(#wash-wood)" />
      <circle cx={48} cy={60} r={4} fill={INK} />
    </>
  ),
  flamer: (
    <>
      <path d="M20 3Q36 14 30 24Q24 30 20 20Q14 30 9 22Q6 12 20 3Z" fill="url(#wash-red)" />
      <path d="M12 28H28V108H12Z" fill="url(#wash-iron)" />
      <path d="M12 44H28M12 66H28" stroke={GOLD} strokeWidth={4} />
      <path d="M6 82H34V112H6Z" fill="url(#wash-wood)" />
      <path d="M34 88H72V112H34Z" fill="url(#wash-red)" />
      <path d="M42 88V112M64 88V112" stroke={GOLD} strokeWidth={3} />
    </>
  ),
  bomb: (
    <>
      <circle cx={38} cy={48} r={27} fill="#4d5250" />
      <path d="M28 16H48V24H28Z" fill="url(#wash-iron)" />
      <path d="M38 16Q42 2 62 10" fill="none" stroke={WOOD} strokeWidth={3} />
      <path d="M64 3L67 9L74 10L68 14L70 21L63 16L57 20L59 13L54 8L61 9Z" fill="url(#wash-gold)" />
      <path d="M26 44L38 32L50 44L38 62Z" fill="url(#wash-red)" />
    </>
  ),
  skybow: (
    <>
      <path d="M6 36Q60 -18 114 36" fill="none" stroke={WOOD} strokeWidth={7} />
      <path d="M6 36L60 46L114 36" fill="none" strokeWidth={1} />
      <path d="M53 12H67V114H53Z" fill="url(#wash-wood)" />
      <path d="M46 52H74V66H46Z" fill="url(#wash-iron)" />
      <path d="M60 2L68 18H52Z" fill="url(#wash-iron)" />
      <path d="M14 94H106" stroke={WOOD} strokeWidth={9} />
      <path d="M20 88V100M100 88V100" stroke={GOLD} strokeWidth={5} />
    </>
  ),
  longgun: (
    <>
      <path d="M4 10L46 14H70V28H44L6 34Z" fill="url(#wash-wood)" />
      <path d="M62 14H192V24H62Z" fill="url(#wash-iron)" />
      <path d="M96 12V28M134 14V26M188 11V27" stroke={GOLD} strokeWidth={4} />
      <path d="M64 28Q74 38 84 28" fill="none" />
    </>
  ),
  thunder: (
    <>
      <path d="M26 7H134L152 3V37L134 33H26Z" fill="url(#wash-iron)" />
      <path d="M8 10H32V32L30 72H10L8 30Z" fill="url(#wash-wood)" />
      <path d="M52 7V33M82 7V33M112 7V33" stroke={GOLD} strokeWidth={5} />
      <path d="M62 12L72 19L65 21L76 29M92 12L102 19L95 21L106 29" fill="none" stroke="#9fd0d8" strokeWidth={2.5} />
    </>
  ),
  crow: (
    <>
      <path d="M8 22H112V72H8Z" fill="url(#wash-wood)" />
      <path d="M8 34H112M30 22V72M90 22V72" stroke={GOLD} strokeWidth={3} />
      <path d="M60 4Q70 18 90 10Q84 26 70 28L74 40L60 34L46 40L50 28Q36 26 30 10Q50 18 60 4Z" fill="url(#wash-red)" />
      <circle cx={60} cy={55} r={10} fill={INK} />
    </>
  ),
  puppet: (
    <>
      <circle cx={42} cy={14} r={10} fill="url(#wash-wood)" />
      <path d="M28 25H58L62 44L74 50V72H62L56 56H48V44H34L26 36H6V26H28Z" fill="url(#wash-wood)" />
      <path d="M2 24H20V36H2ZM72 52H112V62H72Z" fill="url(#wash-iron)" />
      <path d="M38 13h1M46 13h1" strokeWidth={3} />
      <path d="M32 33H54" stroke={RED} strokeWidth={4} />
    </>
  ),
  blade: (
    <>
      <path d="M60 3Q80 26 70 48Q94 40 117 60Q94 80 72 70Q80 94 60 117Q40 94 50 72Q26 80 3 60Q26 40 48 50Q40 26 60 3Z" fill="url(#wash-iron)" />
      <circle cx={60} cy={60} r={14} fill="url(#wash-wood)" />
      <circle cx={60} cy={60} r={5} fill="url(#wash-red)" />
    </>
  ),
  whetstone: (
    <>
      <path d="M10 10L30 6V62L10 66Z" fill="url(#wash-iron)" />
      <path d="M4 62H36V74H4Z" fill="url(#wash-wood)" />
      <path d="M15 20L25 38M15 36L25 52" />
    </>
  ),
  furnace: (
    <>
      <path d="M14 14Q20 2 22 10Q30 8 26 18Z" fill="url(#wash-red)" />
      <path d="M7 24H33L36 32Q40 52 28 60H12Q0 52 4 32Z" fill="url(#wash-red)" />
      <path d="M12 60L8 74M28 60L32 74M20 62V70M6 32H34" strokeWidth={3} />
      <circle cx={20} cy={46} r={6} fill="url(#wash-gold)" />
    </>
  ),
  scope: (
    <>
      <path d="M6 14H34V28H6ZM34 11H58V31H34ZM58 7H74V35H58Z" fill="url(#wash-wood)" />
      <path d="M34 11V31M58 7V35M74 9V33" stroke={GOLD} strokeWidth={4} />
    </>
  ),
  bracer: (
    <>
      <path d="M8 12H72L68 34H34L32 72H12Z" fill="url(#wash-wood)" />
      <path d="M24 12L22 34M44 12L43 34M60 12L59 34M12 50H32" stroke={GOLD} strokeWidth={3} />
      <circle cx={21} cy={23} r={5} fill="url(#wash-iron)" />
    </>
  ),
  toolbox: (
    <>
      <path d="M26 24V12H54V24" fill="none" stroke={WOOD} strokeWidth={5} />
      <path d="M7 24H73V70H7Z" fill="url(#wash-wood)" />
      <path d="M7 40H73" />
      <path d="M33 34H47V48H33Z" fill="url(#wash-gold)" />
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
      <path d="M20 4L33 14L30 29L20 34L10 29L7 14Z" fill="url(#wash-jade)" />
      <path d="M7 14H33M20 4L14 14L20 34L26 14Z" fill="none" strokeWidth={1} />
    </>
  ),
  scroll: (
    <>
      <path d="M9 6H31V32H9Z" fill="url(#wash-pale)" />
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
      {/* 底層淡墨暈染，上層毛筆輪廓 */}
      <g filter="url(#ink-bleed)" opacity={0.38}>{ART[kind]}</g>
      <g filter="url(#ink-brush)" strokeWidth={2.6}>{ART[kind]}</g>
    </svg>
  )
}
