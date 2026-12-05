import { ENEMIES, FIELD } from './data'
import type { EnemyKind } from './data'

const INK = '#23211e'
const PAPER = '#ece6d8'
const RED = '#9c3b2e'
const GOLD = '#c9a24e'
const stroke = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

function Bamboo({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0Q-6 -44 5 -80" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} cx={i % 2 ? 14 : -12} cy={-78 + i * 13} rx={17} ry={4.5} fill="#33352f" opacity={0.3 + i * 0.1} transform={`rotate(${i % 2 ? 22 : -22} 0 ${-78 + i * 13})`} />
      ))}
    </g>
  )
}

export function Road() {
  return (
    <g>
      <rect y={-400} width={FIELD.width} height={FIELD.height + 400} fill={PAPER} />
      <path d="M0 120L40 50L60 90L78 30L84 110L0 210Z" fill="#8f938c" opacity={0.3} />
      <path d="M390 170L350 80L326 140L312 50L306 150L390 260Z" fill="#6f756f" opacity={0.25} />
      <path d={`M68 -400H322L326 ${FIELD.wallY}H64Z`} fill="#e2dac8" />
      <path d={`M68 -400L64 ${FIELD.wallY}M322 -400L326 ${FIELD.wallY}`} fill="none" stroke="#6d6a60" strokeWidth={3} strokeDasharray="60 8 18 6" opacity={0.55} />
      <Bamboo x={30} y={230} />
      <Bamboo x={362} y={330} />
      <Bamboo x={22} y={372} />
    </g>
  )
}

export function Wall() {
  const y = FIELD.wallY
  return (
    <g>
      <rect x={-4} y={y} width={FIELD.width + 8} height={44} fill="#8d8a82" {...stroke} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${6 + i * 46} ${y}v-14h28v14`} fill="#8d8a82" {...stroke} />
      ))}
      <path d={`M0 ${y + 22}H390${Array.from({ length: 8 }, (_, i) => `M${24 + i * 48} ${y}v22M${48 + i * 48} ${y + 22}v22`).join('')}`} stroke={INK} strokeWidth={0.8} opacity={0.6} />
      <rect x={-4} y={y + 44} width={FIELD.width + 8} height={80} fill="#5d554a" {...stroke} />
      {[40, 350].map((x) => (
        <g key={x} transform={`translate(${x} ${y + 48})`}>
          <path d="M0 -6V4M0 32V46" {...stroke} />
          <ellipse cy={18} rx={12} ry={15} fill={RED} {...stroke} />
          <path d="M-7 4H7M-7 32H7" stroke={GOLD} strokeWidth={3} />
        </g>
      ))}
    </g>
  )
}

export function Hero() {
  return (
    <g transform={`translate(${FIELD.width / 2} ${FIELD.wallY + 20})`}>
      <path d="M-13 9Q-31 20 -30 50L-37 92Q0 101 37 92L30 50Q31 20 13 9Q0 4 -13 9Z" fill="#f4f1e8" {...stroke} />
      <path d="M-23 53Q0 59 23 53M-9 60L-14 94M9 60Q17 76 26 91M-13 12Q0 27 13 12" fill="none" stroke="#4c6272" strokeWidth={2.4} />
      <ellipse cy={-5} rx={10} ry={13} fill={INK} />
      <circle cy={-22} r={5.5} fill={INK} />
      <path d="M-6 -18H6M5 -18q17 9 9 32" fill="none" stroke={RED} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M40 4L-33 94" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <path d="M30 6L47 20" stroke={GOLD} strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

function Shadow() {
  return <ellipse cy={27} rx={19} ry={5} fill={INK} opacity={0.22} />
}

function Crown({ y }: { y: number }) {
  return <path d={`M-8 ${y}L-10 ${y - 10}L-4 ${y - 5}L0 ${y - 13}L4 ${y - 5}L10 ${y - 10}L8 ${y}Z`} fill={GOLD} {...stroke} strokeWidth={1} />
}

function Zombie({ robe }: { robe: string }) {
  return (
    <g>
      <Shadow />
      <path d="M-8 -6L-24 3L-24 9L-9 5L-15 28H-4L0 14L4 28H15L9 5L24 9L24 3L8 -6Z" fill={robe} {...stroke} />
      <path d="M-24 6h-4M24 6h4M-6 5H6" {...stroke} />
      <ellipse cy={-13} rx={6.5} ry={8} fill="#9aa597" {...stroke} />
      <path d="M-13 -17Q-9 -30 0 -31Q9 -30 13 -17Z" fill={INK} />
      <circle cy={-32} r={2.4} fill={RED} />
      <path d="M-3.5 -18H3.5L4.5 8H-4.5Z" fill="#d9bd7a" {...stroke} strokeWidth={1} />
      <path d="M0 -14V3M-2 -9H2M-2 -2H2" stroke={RED} strokeWidth={1.3} />
    </g>
  )
}

export function EnemyArt({ kind }: { kind: EnemyKind }) {
  if (kind === 'oxGeneral' || kind === 'oxKing')
    return (
      <g transform={`scale(${ENEMIES[kind].radius / ENEMIES.ox.radius})`}>
        <EnemyArt kind="ox" />
        {kind === 'oxKing' ? <Crown y={-29} /> : <path d="M-13 -9L-22 30L-12 26M13 -9L22 30L12 26" fill={RED} {...stroke} />}
      </g>
    )
  if (kind === 'zombieKing')
    return (
      <g transform={`scale(${ENEMIES[kind].radius / ENEMIES.zombie.radius})`}>
        <Zombie robe="#3d3448" />
        <Crown y={-33} />
      </g>
    )
  if (kind === 'wispMother')
    return (
      <g transform={`scale(${ENEMIES[kind].radius / ENEMIES.wisp.radius})`}>
        <EnemyArt kind="wisp" />
        <Crown y={-27} />
      </g>
    )
  if (kind === 'priest')
    return (
      <g>
        <Shadow />
        <path d="M-9 -6Q-18 6 -19 28H19Q18 6 9 -6Z" fill="#5f4a63" {...stroke} />
        <path d="M-6 -4L0 6L6 -4M0 6V28" fill="none" stroke={PAPER} strokeWidth={1.2} />
        <ellipse cy={-13} rx={6.5} ry={8} fill="#d8c8aa" {...stroke} />
        <path d="M-8 -18L-5 -34H5L8 -18Z" fill={INK} />
        <path d="M-3 -9Q0 4 3 -9" fill={INK} />
        <path d="M10 0L22 -6" {...stroke} />
        <rect x={19} y={-18} width={8} height={18} fill="#d9bd7a" {...stroke} strokeWidth={1} />
        <path d="M23 -15V-4" stroke={RED} strokeWidth={1.3} />
      </g>
    )
  if (kind === 'wisp')
    return (
      <g>
        <path d="M2 -30Q-1 -15 10 -9Q22 3 12 13Q0 21 -12 12Q-21 0 -9 -11Q-10 -3 -4 -2Q-8 -18 2 -30Z" fill="#6f97a0" {...stroke} />
        <path d="M0 -10Q8 2 5 9Q0 15 -6 8Q-9 1 0 -10Z" fill="#dce9e6" />
        <path d="M-5 3L-2 5M5 3L2 5" {...stroke} strokeWidth={2} />
        <path d="M-12 17q4 6 -1 11M10 18q-3 5 2 9" fill="none" stroke="#6f97a0" strokeWidth={2} strokeLinecap="round" />
      </g>
    )
  if (kind === 'ox')
    return (
      <g>
        <Shadow />
        <path d="M-17 -10L-28 12L-22 16L-15 4L-18 30H-5L0 19L5 30H18L15 4L22 16L28 12L17 -10Q0 -18 -17 -10Z" fill="#6a4636" {...stroke} />
        <path d="M-15 6H15M-8 -8L0 4L8 -8" fill="none" stroke={GOLD} strokeWidth={2} />
        <path d="M-8 -22Q-26 -20 -25 -36Q-18 -27 -7 -28ZM8 -22Q26 -20 25 -36Q18 -27 7 -28Z" fill={PAPER} {...stroke} />
        <path d="M-10 -26Q0 -32 10 -26L7 -10Q0 -5 -7 -10Z" fill="#4a352b" {...stroke} />
        <path d="M-6 -21L-2 -19M6 -21L2 -19" stroke="#d9734f" strokeWidth={2} strokeLinecap="round" />
        <path d="M-3 -12h.5M3 -12h.5" stroke={PAPER} strokeWidth={2} strokeLinecap="round" />
        <path d="M24 -14L28 30" {...stroke} strokeWidth={3} />
        <path d="M24 -14Q36 -16 34 -2L26 -6Z" fill="#8d8a82" {...stroke} />
      </g>
    )
  return <Zombie robe={kind === 'hopper' ? RED : '#4d5250'} />
}
