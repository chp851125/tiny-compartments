import { ENEMIES, FIELD } from './data'
import type { EnemyKind } from './data'

const INK = '#3b2418'
const stroke = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

export function Road() {
  const slabs = []
  for (let row = -8; row < 9; row++) {
    for (let col = 0; col < 3; col++) {
      slabs.push(
        <rect key={`${row}-${col}`} x={82 + col * 76 + (row % 2) * 8} y={row * 46 - 6} width={66} height={38} rx={10} fill="#f1dcb4" {...stroke} strokeWidth={2} />,
      )
    }
  }
  return (
    <g>
      <rect y={-400} width={FIELD.width} height={FIELD.height + 400} fill="#9cc47e" />
      <rect x={70} y={-400} width={250} height={FIELD.wallY + 400} fill="#e0c690" {...stroke} />
      {slabs}
    </g>
  )
}

export function Wall() {
  const y = FIELD.wallY
  return (
    <g>
      <rect x={-4} y={y + 74} width={FIELD.width + 8} height={50} fill="#8a5a38" {...stroke} />
      <rect x={-4} y={y} width={FIELD.width + 8} height={40} fill="#b9b1a2" {...stroke} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={6 + i * 50} y={y - 12} width={30} height={20} rx={4} fill="#b9b1a2" {...stroke} />
      ))}
      <rect x={-4} y={y + 40} width={FIELD.width + 8} height={34} fill="#5a3826" {...stroke} />
      {[40, 350].map((x) => (
        <g key={x} transform={`translate(${x} ${y + 40})`}>
          <path d="M0 -14V-2M0 32V42" {...stroke} />
          <ellipse cy={15} rx={16} ry={18} fill="#e2503f" {...stroke} />
          <path d="M-9 -2H9M-9 32H9" stroke="#ffd96a" strokeWidth={5} />
        </g>
      ))}
    </g>
  )
}

export function Hero() {
  return (
    <g transform={`translate(${FIELD.width / 2} ${FIELD.wallY + 62})`}>
      <path d="M-22 48Q-24 8 0 8Q24 8 22 48Z" fill="#fff" {...stroke} />
      <path d="M-21 34H21" stroke="#4a78b5" strokeWidth={7} />
      <path d="M-14 14Q0 24 14 14" fill="none" stroke="#4a78b5" strokeWidth={4} />
      <circle cy={-12} r={27} fill="#4a2f22" {...stroke} />
      <circle cy={-42} r={11} fill="#4a2f22" {...stroke} />
      <path d="M-10 -34H10M8 -34L18 -22" stroke="#e2503f" strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}

function Crown({ y }: { y: number }) {
  return <path d={`M-13 ${y}L-15 ${y - 15}L-6 ${y - 8}L0 ${y - 18}L6 ${y - 8}L15 ${y - 15}L13 ${y}Z`} fill="#ffd96a" {...stroke} />
}

export function EnemyArt({ kind }: { kind: EnemyKind }) {
  if (kind === 'oxGeneral' || kind === 'oxKing')
    return (
      <g transform={`scale(${ENEMIES[kind].radius / ENEMIES.ox.radius})`}>
        <EnemyArt kind="ox" />
        {kind === 'oxKing' ? <Crown y={-26} /> : <path d="M-23 -16Q0 -42 23 -16Z" fill="#c8453a" {...stroke} />}
      </g>
    )
  if (kind === 'zombieKing')
    return (
      <g transform={`scale(${ENEMIES[kind].radius / ENEMIES.zombie.radius})`}>
        <EnemyArt kind="zombie" />
        <Crown y={-24} />
      </g>
    )
  if (kind === 'wispMother')
    return (
      <g transform={`scale(${ENEMIES[kind].radius / ENEMIES.wisp.radius})`}>
        <EnemyArt kind="wisp" />
        <Crown y={-22} />
      </g>
    )
  if (kind === 'priest')
    return (
      <g>
        <path d="M-18 28Q-14 4 0 4Q14 4 18 28Z" fill="#7a4a8c" {...stroke} />
        <circle cy={-4} r={18} fill="#f1dcb4" {...stroke} />
        <path d="M-20 -14H20L10 -30H-10Z" fill="#3b2418" {...stroke} />
        <rect x={14} y={2} width={10} height={20} fill="#ffd96a" {...stroke} strokeWidth={2} />
        <path d="M-10 -4H-4M4 -4H10M-4 8Q0 5 4 8" fill="none" {...stroke} />
      </g>
    )
  if (kind === 'wisp')
    return (
      <g>
        <path d="M0 -26Q4 -12 14 -6Q20 16 0 16Q-20 16 -14 -4Q-6 -6 0 -26Z" fill="#7fd0e8" {...stroke} />
        <circle cx={-6} cy={2} r={3} fill={INK} />
        <circle cx={6} cy={2} r={3} fill={INK} />
      </g>
    )
  if (kind === 'ox')
    return (
      <g>
        <path d="M-20 -14Q-38 -20 -32 -34Q-24 -24 -12 -24ZM20 -14Q38 -20 32 -34Q24 -24 12 -24Z" fill="#f6e5bd" {...stroke} />
        <rect x={-20} y={12} width={40} height={20} rx={8} fill="#5a3826" {...stroke} />
        <circle cy={-4} r={25} fill="#a8603c" {...stroke} />
        <ellipse cy={8} rx={15} ry={9} fill="#e8b48c" {...stroke} />
        <path d="M-15 -14L-5 -9M15 -14L5 -9" {...stroke} />
        <circle cx={-5} cy={8} r={2.5} fill={INK} />
        <circle cx={5} cy={8} r={2.5} fill={INK} />
      </g>
    )
  return (
    <g>
      <rect x={-13} y={8} width={26} height={18} rx={7} fill={kind === 'hopper' ? '#c8453a' : '#4a5f7a'} {...stroke} />
      <circle cy={-4} r={18} fill="#b7d7b0" {...stroke} />
      <path d="M-19 -12Q0 -34 19 -12Z" fill="#35465c" {...stroke} />
      <rect x={-6} y={-14} width={12} height={26} fill="#ffd96a" {...stroke} strokeWidth={2} />
      <path d="M0 -10V8M-3 -5H3M-3 2H3" stroke="#c8453a" strokeWidth={2} />
      <circle cx={-11} cy={2} r={3} fill={INK} />
      <circle cx={11} cy={2} r={3} fill={INK} />
    </g>
  )
}
