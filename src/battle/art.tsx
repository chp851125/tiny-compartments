import { ENEMIES, FIELD } from './data'
import type { EnemyKind } from './data'

const INK = '#2a1a12'
const PAPER = '#ece6d8'
const RED = '#9c3b2e'
const GOLD = '#c9a24e'
const fill = (name: string) => `url(#g-${name})`
const stroke = { stroke: INK, strokeWidth: 1.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

function Bamboo({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0Q-6 -44 5 -80" fill="none" stroke="#3f6b4c" strokeWidth={4.5} strokeLinecap="round" />
      <path d="M-1 -6Q-6 -44 4 -76" fill="none" stroke="#b7d3a4" strokeWidth={1} />
      <path d="M-6 -22h7M-6 -44h7M-3 -63h7" stroke={GOLD} strokeWidth={1.4} />
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} cx={i % 2 ? 14 : -12} cy={-78 + i * 13} rx={17} ry={4.5} fill={i % 2 ? '#3f7a5c' : '#5b9a6e'} stroke="#1f4634" strokeWidth={0.8} opacity={0.65 + i * 0.08} transform={`rotate(${i % 2 ? 22 : -22} 0 ${-78 + i * 13})`} />
      ))}
    </g>
  )
}

export function Road() {
  return (
    <g>
      <rect y={-400} width={FIELD.width} height={FIELD.height + 400} fill={PAPER} />
      <circle cx={348} cy={26} r={17} fill="#c4452f" opacity={0.8} />
      <path d="M0 120L22 74L40 50L52 76L60 90L70 52L78 30L82 70L84 110L0 210Z" fill={fill('peak')} />
      <path d="M390 170L368 112L350 80L338 116L326 140L318 90L312 50L308 100L306 150L390 260Z" fill={fill('peak')} />
      <path d="M0 120L22 74L40 50L52 76L60 90L70 52L78 30L82 70M390 170L368 112L350 80L338 116L326 140L318 90L312 50L308 100" fill="none" stroke="#c9a24e" strokeWidth={1.2} />
      <path d="M2 140q10 -10 20 0q10 -10 20 0q9 -9 18 0M330 196q10 -10 20 0q10 -10 20 0q9 -9 18 0" fill="none" stroke="#fffdf6" strokeWidth={3} strokeLinecap="round" />
      <path d={`M68 -400H322L326 ${FIELD.wallY}H64Z`} fill="#e4d3ac" />
      <path d={`M68 -400L64 ${FIELD.wallY}M322 -400L326 ${FIELD.wallY}`} fill="none" stroke="#8a6a3c" strokeWidth={3.5} strokeDasharray="60 8 18 6" opacity={0.8} />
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
      <rect x={-4} y={y} width={FIELD.width + 8} height={44} fill={fill('stone')} {...stroke} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${6 + i * 46} ${y}v-14h28v14`} fill={fill('stone')} {...stroke} />
      ))}
      <path d={`M0 ${y + 22}H390${Array.from({ length: 8 }, (_, i) => `M${24 + i * 48} ${y}v22M${48 + i * 48} ${y + 22}v22`).join('')}`} stroke={INK} strokeWidth={0.8} opacity={0.6} />
      <rect x={-4} y={y + 44} width={FIELD.width + 8} height={80} fill={fill('wood')} {...stroke} />
      <rect x={-4} y={y + 44} width={FIELD.width + 8} height={6} fill={fill('lac')} {...stroke} strokeWidth={1} />
      <path d={`M-4 ${y + 51}H${FIELD.width + 4}`} stroke={GOLD} strokeWidth={1.6} />
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={14 + i * 28} cy={y + 60} r={2.6} fill={fill('gold')} {...stroke} strokeWidth={0.8} />)}
      {[40, 350].map((x) => (
        <g key={x} transform={`translate(${x} ${y + 48})`}>
          <path d="M0 -6V4M0 32V46" {...stroke} />
          <circle cy={18} r={30} fill="url(#g-glow)" />
          <ellipse cy={18} rx={12} ry={15} fill={fill('lac')} {...stroke} />
          <path d="M-5 6Q-10 18 -5 30M0 3V33M5 6Q10 18 5 30" fill="none" stroke="#f0a58c" strokeWidth={0.8} />
          <path d="M-7 4H7M-7 32H7" stroke={GOLD} strokeWidth={3} />
        </g>
      ))}
    </g>
  )
}

export function Hero() {
  return (
    <g transform={`translate(${FIELD.width / 2} ${FIELD.wallY + 20})`}>
      {/* 跨步長褲與綁腿快靴 */}
      <path d="M-14 48L-25 74L-29 84L-18 87L-12 74L0 59L12 74L18 87L29 84L25 74L14 48Z" fill={fill('ink')} {...stroke} />
      <path d="M-29 82L-33 94L-36 97H-21L-17 86ZM29 82L33 94L36 97H21L17 86Z" fill={fill('wood')} {...stroke} />
      <path d="M-29 86L-18 91M-31 91L-19 94M29 86L18 91M31 91L19 94" stroke={GOLD} strokeWidth={1.2} />
      {/* 短衫與開衩下襬 */}
      <path d="M-8 7Q-22 9 -23 18L-14 46H14L23 18Q22 9 8 7Z" fill={fill('silk')} {...stroke} />
      <path d="M-14 48L-23 70L-10 66L-3 73L0 55L5 72L13 66L25 69L14 48Z" fill={fill('silk')} {...stroke} />
      <path d="M-21 67L-10 63L-4 69M6 68L13 63L22 65" fill="none" stroke="#3f6480" strokeWidth={3} />
      <path d="M-20 64.5L-10 60.5L-4 66M6 65L13 60.5L21 62.5" fill="none" stroke={GOLD} strokeWidth={0.9} />
      {/* 收袖、護腕與拳；右手提劍 */}
      <path d="M-18 12Q-30 16 -32 30L-37 44L-27 48L-22 34L-16 25Z" fill={fill('silk')} {...stroke} />
      <path d="M18 12Q30 15 35 26L46 38L38 46L28 34L17 25Z" fill={fill('silk')} {...stroke} />
      <path d="M-34 35L-24 39L-27 48L-37 44ZM36 28L46 38L38 46L30 36Z" fill={fill('azure')} {...stroke} strokeWidth={1.2} />
      <path d="M-33.5 39.5L-25.5 43M38.5 31L33 39M42.5 35L36.5 43" stroke={GOLD} strokeWidth={1} />
      <path d="M46 49L51 45L76 88L77 97L70 91Z" fill={fill('iron')} {...stroke} strokeWidth={1.2} />
      <path d="M49 49L74 92" stroke="#fff" strokeWidth={0.9} />
      <path d="M41 51L55 42" stroke={GOLD} strokeWidth={4} strokeLinecap="round" />
      <path d="M45 45L36 31" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      <path d="M36 31Q26 36 28 48M36 31Q31 40 35 52" fill="none" stroke={RED} strokeWidth={1.8} strokeLinecap="round" />
      <circle cx={-33} cy={49} r={3.8} fill={fill('skin')} {...stroke} strokeWidth={1} />
      <circle cx={44} cy={44} r={3.8} fill={fill('skin')} {...stroke} strokeWidth={1} />
      {/* 迎風短披風 */}
      <path d="M-17 11Q0 19 15 11L10 27Q-3 37 -12 55Q-23 73 -50 69L-40 63L-47 53L-34 53Q-36 31 -17 11Z" fill={fill('azure')} {...stroke} />
      <path d="M-15 14Q-33 32 -31 55L-43 55L-37 62L-46 66Q-24 68 -13 52Q-5 36 7 28" fill="none" stroke={GOLD} strokeWidth={1.2} />
      <path d="M-22 40q5 -6 9 0q-2 5 -6 2M-31 63q4 -5 8 0" fill="none" stroke="#bfe0ee" strokeWidth={1.1} strokeLinecap="round" />
      <path d="M-10 21Q-23 39 -25 57M1 24Q-14 39 -17 58M-30 54L-39 61" fill="none" stroke={INK} strokeWidth={0.9} strokeLinecap="round" opacity={0.7} />
      {/* 寬腰封、紅腰帶與酒葫蘆 */}
      <path d="M-15 43Q0 47 15 43L15 52Q0 56 -15 52Z" fill={fill('lac')} {...stroke} strokeWidth={1.2} />
      <path d="M-14 48Q0 52 14 48" fill="none" stroke={RED} strokeWidth={2.4} />
      <path d="M-9 51Q-17 60 -28 61M-7 52Q-11 64 -20 69" fill="none" stroke={RED} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M13 52V57" stroke={RED} strokeWidth={1} />
      <circle cx={13} cy={59.5} r={3.2} fill={fill('gold')} {...stroke} strokeWidth={1} />
      <circle cx={13} cy={66} r={5} fill={fill('wood')} {...stroke} strokeWidth={1} />
      {/* 斜背劍鞘 */}
      <path d="M22 4L-20 52" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d="M22 4L-20 52" stroke="#a5352a" strokeWidth={4} strokeLinecap="round" />
      <path d="M18 8.5L14 13M-15 46L-20 52" stroke={GOLD} strokeWidth={5} />
      {/* 頸、耳、高束馬尾 */}
      <path d="M-4 1V9Q0 11 4 9V1Z" fill={fill('skin')} {...stroke} strokeWidth={1} />
      <path d="M-8.5 -9q-4 1 -2 6M8.5 -9q4 1 2 6" fill={fill('skin')} {...stroke} strokeWidth={1} />
      <path d="M0 -19Q-11 -18 -9.5 -7Q-8 3 0 5Q8 3 9.5 -7Q11 -18 0 -19Z" fill={INK} />
      <path d="M2 -23Q-14 -34 -24 -18Q-30 -8 -45 -10Q-36 -2 -27 -5Q-31 4 -42 8Q-22 12 -15 -3Q-11 -14 -1 -14Z" fill={INK} />
      <path d="M-5 -22Q-19 -23 -23 -8Q-26 0 -33 4M-5 -18Q-15 -15 -17 -4" fill="none" stroke="#8d8a82" strokeWidth={0.7} strokeLinecap="round" opacity={0.8} />
      <ellipse cy={-20} rx={5} ry={4.5} fill={INK} />
      <path d="M-5 -19Q0 -15 5 -19" fill="none" stroke={RED} strokeWidth={2.6} strokeLinecap="round" />
      <path d="M4 -19Q17 -27 25 -19Q31 -14 39 -19M4 -18Q15 -17 19 -10Q23 -4 31 -6" fill="none" stroke={RED} strokeWidth={2} strokeLinecap="round" />
    </g>
  )
}

function Shadow() {
  return <ellipse cy={27} rx={19} ry={5} fill={INK} opacity={0.22} />
}

function Crown({ y }: { y: number }) {
  return <path d={`M-8 ${y}L-10 ${y - 10}L-4 ${y - 5}L0 ${y - 13}L4 ${y - 5}L10 ${y - 10}L8 ${y}Z`} fill={fill('gold')} {...stroke} strokeWidth={1} />
}

function Zombie({ robe }: { robe: string }) {
  return (
    <g>
      <Shadow />
      <path d="M-8 -6L-24 3L-24 9L-9 5L-15 28H-4L0 14L4 28H15L9 5L24 9L24 3L8 -6Z" fill={fill(robe)} {...stroke} />
      <path d="M-14 25H-5M5 25H14M-21 4V8M21 4V8" stroke={GOLD} strokeWidth={2} />
      <path d="M-24 6h-4M24 6h4M-6 5H6" {...stroke} />
      <ellipse cy={-13} rx={6.5} ry={8} fill={fill('corpse')} {...stroke} />
      <path d="M-13 -17Q-9 -30 0 -31Q9 -30 13 -17Z" fill={fill('ink')} />
      <path d="M-12 -18H12" stroke={GOLD} strokeWidth={1.6} />
      <circle cy={-32} r={2.8} fill={fill('lac')} {...stroke} strokeWidth={0.8} />
      <path d="M-3.5 -18H3.5L4.5 8H-4.5Z" fill={fill('gold')} {...stroke} strokeWidth={1} />
      <path d="M0 -14V3M-2 -9H2M-2 -2H2" stroke={RED} strokeWidth={1.3} />
    </g>
  )
}

export function EnemyArt({ kind }: { kind: EnemyKind }) {
  if (kind === 'oxGeneral' || kind === 'oxKing')
    return (
      <g transform={`scale(${ENEMIES[kind].radius / ENEMIES.ox.radius})`}>
        <EnemyArt kind="ox" />
        {kind === 'oxKing' ? <Crown y={-29} /> : <path d="M-13 -9L-22 30L-12 26M13 -9L22 30L12 26" fill={fill('lac')} {...stroke} />}
      </g>
    )
  if (kind === 'zombieKing')
    return (
      <g transform={`scale(${ENEMIES[kind].radius / ENEMIES.zombie.radius})`}>
        <Zombie robe="plum" />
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
        <path d="M-9 -6Q-18 6 -19 28H19Q18 6 9 -6Z" fill={fill('plum')} {...stroke} />
        <path d="M-6 -4L0 6L6 -4M0 6V28" fill="none" stroke={GOLD} strokeWidth={1.8} />
        <ellipse cy={-13} rx={6.5} ry={8} fill={fill('skin')} {...stroke} />
        <path d="M-8 -18L-5 -34H5L8 -18Z" fill={INK} />
        <path d="M-3 -9Q0 4 3 -9" fill={INK} />
        <path d="M10 0L22 -6" {...stroke} />
        <rect x={19} y={-18} width={8} height={18} fill={fill('gold')} {...stroke} strokeWidth={1} />
        <path d="M23 -15V-4" stroke={RED} strokeWidth={1.3} />
      </g>
    )
  if (kind === 'phantom')
    return (
      <g>
        <path d="M0 -29Q13 -28 13 -13Q14 -2 23 6Q15 7 12 4Q16 17 13 28Q8 20 4 27Q0 19 -5 29Q-8 20 -14 25Q-11 14 -12 4Q-15 7 -23 6Q-14 -2 -13 -13Q-13 -28 0 -29Z" fill={fill('spirit')} {...stroke} />
        <path d="M-6 -17q2 4 4 0M2 -17q2 4 4 0" fill={INK} {...stroke} strokeWidth={1.2} />
        <ellipse cy={-8} rx={2.5} ry={3.5} fill={INK} />
        <path d="M-7 2Q-4 12 -8 18M6 3Q4 11 7 17" fill="none" stroke="#6f97a0" strokeWidth={1.4} strokeLinecap="round" />
      </g>
    )
  if (kind === 'banshee')
    return (
      <g>
        <Shadow />
        <path d="M-8 -7Q-14 6 -20 25Q-12 21 -8 27Q-3 21 1 28Q6 21 10 27Q14 21 20 24Q14 6 8 -7Z" fill={fill('silk')} {...stroke} />
        <path d="M-7 -4L-23 9L-19 15L-8 6M7 -4L23 9L19 15L8 6" fill={fill('silk')} {...stroke} />
        <path d="M-8 3H8M-2 4L-5 20" fill="none" stroke={RED} strokeWidth={2.2} strokeLinecap="round" />
        <ellipse cy={-15} rx={7} ry={9} fill={fill('spirit')} {...stroke} />
        <path d="M0 -29Q-13 -28 -12 -12Q-12 2 -18 12Q-7 8 -7 -4Q-8 -17 -1 -23Q8 -17 7 -4Q7 8 18 12Q12 2 12 -12Q13 -28 0 -29Z" fill={fill('ink')} />
        <path d="M-4 -17L-2 -16M4 -17L2 -16" {...stroke} />
        <ellipse cy={-10} rx={2.2} ry={3.2} fill={RED} />
      </g>
    )
  if (kind === 'wisp')
    return (
      <g>
        <path d="M2 -30Q-1 -15 10 -9Q22 3 12 13Q0 21 -12 12Q-21 0 -9 -11Q-10 -3 -4 -2Q-8 -18 2 -30Z" fill={fill('ghost')} {...stroke} />
        <path d="M0 -10Q8 2 5 9Q0 15 -6 8Q-9 1 0 -10Z" fill={fill('spirit')} />
        <path d="M-5 3L-2 5M5 3L2 5" {...stroke} strokeWidth={2} />
        <path d="M-12 17q4 6 -1 11M10 18q-3 5 2 9" fill="none" stroke="#6f97a0" strokeWidth={2} strokeLinecap="round" />
      </g>
    )
  if (kind === 'ox')
    return (
      <g>
        <Shadow />
        <path d="M-17 -10L-28 12L-22 16L-15 4L-18 30H-5L0 19L5 30H18L15 4L22 16L28 12L17 -10Q0 -18 -17 -10Z" fill={fill('hide')} {...stroke} />
        <path d="M-15 6H15M-8 -8L0 4L8 -8" fill="none" stroke={GOLD} strokeWidth={2.4} />
        <circle cy={6} r={3.4} fill={fill('jade')} {...stroke} strokeWidth={0.8} />
        <path d="M-8 -22Q-26 -20 -25 -36Q-18 -27 -7 -28ZM8 -22Q26 -20 25 -36Q18 -27 7 -28Z" fill={fill('silk')} {...stroke} />
        <path d="M-10 -26Q0 -32 10 -26L7 -10Q0 -5 -7 -10Z" fill={fill('hide')} {...stroke} />
        <path d="M-6 -21L-2 -19M6 -21L2 -19" stroke="#d9734f" strokeWidth={2} strokeLinecap="round" />
        <path d="M-3 -12h.5M3 -12h.5" stroke={PAPER} strokeWidth={2} strokeLinecap="round" />
        <path d="M24 -14L28 30" {...stroke} strokeWidth={3} />
        <path d="M24 -14Q36 -16 34 -2L26 -6Z" fill={fill('iron')} {...stroke} />
      </g>
    )
  return <Zombie robe={kind === 'hopper' ? 'lac' : 'azure'} />
}
