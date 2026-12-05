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
      {/* 靴 */}
      <path d="M-17 86L-19 97H-6L-7 88ZM7 88L6 97H19L17 86Z" fill="#33352f" {...stroke} />
      {/* 衣身與下襬 */}
      <path d="M-8 8Q-22 11 -25 22L-18 50Q-26 70 -33 90Q-20 95 -9 91Q0 97 10 92Q22 96 33 89Q26 70 18 50L25 22Q22 11 8 8Z" fill="#f4f1e8" {...stroke} />
      <path d="M-30 86Q-20 90 -9 86Q0 92 10 87Q21 91 30 85" fill="none" stroke="#4c6272" strokeWidth={3} />
      <path d="M-13 59Q-17 74 -21 85M-3 60Q-1 76 -6 87M8 59Q15 73 16 86M-14 23Q-11 34 -13 45M13 22Q8 33 11 45" fill="none" stroke="#8d8a82" strokeWidth={0.9} strokeLinecap="round" />
      {/* 垂袖與手 */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <circle cx={29} cy={62} r={3.4} fill="#d8c8aa" {...stroke} strokeWidth={1} />
          <path d="M15 13Q27 16 30 29L38 59Q31 66 22 60Q21 44 18 30Z" fill="#f4f1e8" {...stroke} />
          <path d="M23 56Q30 61 37 55" fill="none" stroke="#4c6272" strokeWidth={3} />
          <path d="M24 28Q27 41 30 50M20 31L25 37" fill="none" stroke="#8d8a82" strokeWidth={0.9} strokeLinecap="round" />
        </g>
      ))}
      {/* 肩背雲紋與衣領 */}
      <path d="M-17 18Q-10 15 -8 20Q-9 25 -13 23M17 18Q10 15 8 20Q9 25 13 23M-8 9Q0 17 8 9" fill="none" stroke="#4c6272" strokeWidth={1.6} strokeLinecap="round" />
      {/* 腰帶、結繩與玉佩 */}
      <path d="M-19 47Q0 53 19 47L19 56Q0 62 -19 56Z" fill="#4c6272" {...stroke} strokeWidth={1.2} />
      <path d="M-18 51.5Q0 57.5 18 51.5" fill="none" stroke={GOLD} strokeWidth={0.9} />
      <path d="M-10 57Q-13 68 -17 75M-8 58Q-8 69 -9 78" fill="none" stroke="#4c6272" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M13 58V66" stroke={RED} strokeWidth={1} />
      <circle cx={13} cy={69} r={3} fill="#9bab8c" {...stroke} strokeWidth={0.9} />
      <path d="M13 72L11 81M13 72V82M13 72L15 81" stroke={RED} strokeWidth={0.9} strokeLinecap="round" />
      {/* 頸、耳、披髮與髮髻 */}
      <path d="M-4 3V10Q0 12 4 10V3Z" fill="#d8c8aa" {...stroke} strokeWidth={1} />
      <path d="M-9 -8q-4 1 -2 6M9 -8q4 1 2 6" fill="#d8c8aa" {...stroke} strokeWidth={1} />
      <path d="M0 -19Q-11 -18 -10 -6Q-9 5 -6 9L-9 27Q-4 22 -3 18L0 33Q3 22 4 18L8 25Q6 14 6 9Q9 5 10 -6Q11 -18 0 -19Z" fill={INK} />
      <path d="M-6 -12Q-8 0 -3 12M0 -14Q-1 4 0 24M6 -12Q8 0 3 12" fill="none" stroke="#8d8a82" strokeWidth={0.7} strokeLinecap="round" opacity={0.8} />
      <ellipse cy={-22} rx={5.5} ry={5} fill={INK} />
      <path d="M-3 -25Q0 -26.5 3 -24.5" fill="none" stroke="#8d8a82" strokeWidth={0.7} />
      <path d="M-11 -24L11 -21" stroke={GOLD} strokeWidth={1.4} strokeLinecap="round" />
      <path d="M-5.5 -18Q0 -16 5.5 -18M5 -18Q19 -12 15 2Q13 8 18 13M5 -17Q11 -8 8 0" fill="none" stroke={RED} strokeWidth={2} strokeLinecap="round" />
      {/* 斜背長劍 */}
      <path d="M-3 22L16 40" stroke="#7a5f45" strokeWidth={2.6} />
      <path d="M31 15L-32 93" stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
      <path d="M31 15L-32 93" stroke="#5d554a" strokeWidth={3.5} strokeLinecap="round" />
      <path d="M13 37L9 42M-26 86L-31 92" stroke={GOLD} strokeWidth={4.5} />
      <path d="M26 10L37 20" stroke={GOLD} strokeWidth={3.5} strokeLinecap="round" />
      <path d="M32 14L43 1" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d="M35 11L36.5 12.5M38 7.5L39.5 9M41 4L42.5 5.5" stroke={GOLD} strokeWidth={1} />
      <circle cx={44} cy={0} r={2.4} fill={GOLD} {...stroke} strokeWidth={1} />
      <path d="M44 1Q51 6 48 17" fill="none" stroke={RED} strokeWidth={1.6} strokeLinecap="round" />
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
  if (kind === 'phantom')
    return (
      <g>
        <path d="M0 -29Q13 -28 13 -13Q14 -2 23 6Q15 7 12 4Q16 17 13 28Q8 20 4 27Q0 19 -5 29Q-8 20 -14 25Q-11 14 -12 4Q-15 7 -23 6Q-14 -2 -13 -13Q-13 -28 0 -29Z" fill="#cfd8d6" {...stroke} />
        <path d="M-6 -17q2 4 4 0M2 -17q2 4 4 0" fill={INK} {...stroke} strokeWidth={1.2} />
        <ellipse cy={-8} rx={2.5} ry={3.5} fill={INK} />
        <path d="M-7 2Q-4 12 -8 18M6 3Q4 11 7 17" fill="none" stroke="#6f97a0" strokeWidth={1.4} strokeLinecap="round" />
      </g>
    )
  if (kind === 'banshee')
    return (
      <g>
        <Shadow />
        <path d="M-8 -7Q-14 6 -20 25Q-12 21 -8 27Q-3 21 1 28Q6 21 10 27Q14 21 20 24Q14 6 8 -7Z" fill="#e8e4da" {...stroke} />
        <path d="M-7 -4L-23 9L-19 15L-8 6M7 -4L23 9L19 15L8 6" fill="#e8e4da" {...stroke} />
        <path d="M-8 3H8M-2 4L-5 20" fill="none" stroke={RED} strokeWidth={2.2} strokeLinecap="round" />
        <ellipse cy={-15} rx={7} ry={9} fill="#d9dcd2" {...stroke} />
        <path d="M0 -29Q-13 -28 -12 -12Q-12 2 -18 12Q-7 8 -7 -4Q-8 -17 -1 -23Q8 -17 7 -4Q7 8 18 12Q12 2 12 -12Q13 -28 0 -29Z" fill={INK} />
        <path d="M-4 -17L-2 -16M4 -17L2 -16" {...stroke} />
        <ellipse cy={-10} rx={2.2} ry={3.2} fill={RED} />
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
