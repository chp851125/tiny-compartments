import { EnemyArt, Hero } from './art'
import { ENEMIES, FIELD } from './data'
import { CORPSE_LIFE, LUNGE_TIME, POP_LIFE, PUSH_TIME, SWING_TIME } from './sim'
import type { Corpse, Enemy, Game, Pop } from './sim'

const INK = '#23211e'
const RED = '#9c3b2e'
const GOLD = '#d9bd7a'
const BLUE = '#4c6272'

// 走路、飄動、撲擊與受擊的姿勢；暈眩時定住
function pose(e: Enemy, time: number) {
  const t = e.stun > 0 ? 0 : time * (e.slow > 0 ? 0.55 : 1) + e.id
  let dy: number
  let angle: number
  if (e.kind === 'wisp' || e.kind === 'wispMother' || e.kind === 'phantom' || e.kind === 'banshee') {
    dy = Math.sin(t * 5) * 4
    angle = Math.sin(t * 3) * 7
  } else if (e.kind === 'ox' || e.kind === 'oxGeneral' || e.kind === 'oxKing') {
    dy = -Math.abs(Math.sin(t * 4)) * 3
    angle = Math.sin(t * 4) * (e.dashing > 0 ? 9 : 5)
  } else {
    dy = -Math.abs(Math.sin(t * 5)) * (e.dashing > 0 ? 18 : 5)
    angle = Math.sin(t * 5) * 4
  }
  dy += Math.sin((e.lunge / LUNGE_TIME) * Math.PI) * 14
  angle -= (e.pushed / PUSH_TIME) * 16
  const dx = e.hit > 0 ? Math.sin(e.hit * 160) * 3 : 0
  return `translate(${dx} ${dy}) rotate(${angle})`
}

function Status({ e, time }: { e: Enemy; time: number }) {
  const r = ENEMIES[e.kind].radius
  return (
    <g>
      {e.slow > 0 && <ellipse cy={r + 6} rx={r + 4} ry={7} fill={BLUE} fillOpacity={0.3} stroke={BLUE} strokeWidth={2.5} strokeDasharray="7 5" strokeDashoffset={time * 20} />}
      {e.pushed > 0 && (
        <g fill="#8d8a82" opacity={e.pushed / PUSH_TIME}>
          <circle cx={-r * 0.6} cy={r + 12} r={6} />
          <circle cx={r * 0.5} cy={r + 16} r={8} />
          <circle cy={r + 8} r={4} />
        </g>
      )}
      {e.burn > 0 &&
        [-1, 1].map((side) => (
          <path key={side} d="M0 -14Q9 -3 6 3Q0 9 -6 3Q-8 -2 -2 -6Q-1 -2 1 -2Q3 -7 0 -14Z" fill={RED} stroke={GOLD} strokeWidth={2}
            transform={`translate(${side * r * 0.8} ${r * 0.5}) scale(${1 + 0.25 * Math.sin(time * 18 + side)})`} />
        ))}
      {e.vuln > 0 && <path d={`M${r - 2} ${-r + 4}l6 6l6 -6M${r - 2} ${-r + 13}l6 6l6 -6`} fill="none" stroke={RED} strokeWidth={3} strokeLinecap="round" />}
      {e.stun > 0 &&
        [0, 1, 2].map((i) => {
          const a = time * 6 + (i * Math.PI * 2) / 3
          return (
            <path key={i} d="M0 -6L1.8 -1.8L6 0L1.8 1.8L0 6L-1.8 1.8L-6 0L-1.8 -1.8Z" fill={GOLD} stroke={INK} strokeWidth={1.2}
              transform={`translate(${Math.cos(a) * r * 0.7} ${-r * 2 - 20 + Math.sin(a) * 5})`} />
          )
        })}
    </g>
  )
}

export function EnemySprite({ e, time }: { e: Enemy; time: number }) {
  const { radius: r, boss } = ENEMIES[e.kind]
  return (
    <g transform={`translate(${e.x} ${e.y})`} opacity={Math.min(1, (e.y + r) / 60)}>
      <Status e={e} time={time} />
      <g transform={pose(e, time)} opacity={e.faded > 0 ? 0.2 : e.hit > 0 ? 0.6 : 1}>
        <EnemyArt kind={e.kind} />
      </g>
      {boss && (
        <text y={-r * 2 - 14} textAnchor="middle" fontSize={15} fontWeight={700} fill="#ece6d8" stroke={INK} strokeWidth={4} paintOrder="stroke">{boss}</text>
      )}
      {(boss || e.hp < e.maxHp) && (
        <g>
          <rect x={-r} y={-r * 2 - 9} width={r * 2} height={6} rx={3} fill={INK} />
          <rect x={-r} y={-r * 2 - 9} width={Math.max(0, (r * 2 * e.hp) / e.maxHp)} height={6} rx={3} fill={RED} />
        </g>
      )}
    </g>
  )
}

// 倒下時化墨消散
export function Dissolve({ c }: { c: Corpse }) {
  const t = c.age / CORPSE_LIFE
  const r = ENEMIES[c.kind].radius
  return (
    <g transform={`translate(${c.x} ${c.y})`} opacity={Math.max(0, 1 - t)}>
      <g transform={`translate(0 ${t * 10}) scale(${1 + t * 0.2} ${1 - t * 0.5})`} opacity={0.7}>
        <EnemyArt kind={c.kind} />
      </g>
      {Array.from({ length: 7 }, (_, i) => {
        const a = i * 0.9 + c.id
        const d = r * (0.3 + t * 1.3)
        return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d - t * 12} r={(r / 5) * (1 - t) * (i % 2 ? 1 : 0.6) + 1} fill={INK} />
      })}
    </g>
  )
}

export function DamageNumber({ p }: { p: Pop }) {
  const t = p.age / POP_LIFE
  return (
    <text x={p.x} y={p.y - t * 34} textAnchor="middle" fontWeight={700} fontSize={p.crit ? 24 * (1 + Math.max(0, 0.2 - t) * 2) : 14}
      fill={p.crit ? RED : '#ece6d8'} stroke={p.crit ? '#ece6d8' : INK} strokeWidth={p.crit ? 5 : 3.5} paintOrder="stroke" opacity={Math.min(1, 2 - t * 2)}>
      {p.value}
      {p.crit ? '！' : ''}
    </text>
  )
}

export function Defender({ g }: { g: Game }) {
  const p = g.swing / SWING_TIME
  return (
    <g>
      <g transform={`translate(0 ${-Math.sin(p * Math.PI) * 7 + Math.sin(g.time * 2.4) * 1.2})`}>
        <Hero />
      </g>
      {p > 0 && (
        <path d={`M${FIELD.width / 2 - 44} ${FIELD.wallY + 8}Q${FIELD.width / 2} ${FIELD.wallY - 38 - (1 - p) * 18} ${FIELD.width / 2 + 44} ${FIELD.wallY + 8}`}
          fill="none" stroke="#c9a24e" strokeWidth={6 * p} strokeLinecap="round" opacity={p} />
      )}
    </g>
  )
}
