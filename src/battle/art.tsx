import { memo } from 'react'
import { ENEMIES, FIELD } from './data'
import type { EnemyKind } from './data'

const INK = '#2a1a12'
const PAPER = '#ece6d8'
const RED = '#9c3b2e'
const GOLD = '#c9a24e'
const fill = (name: string) => `url(#g-${name})`
const stroke = { stroke: INK, strokeWidth: 1.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

const LEAF = 'M0 0C7 -3.2 17 -3 28 0C17 2.6 7 2.6 0 0Z'

// 墨竹：分節竹竿、節環、細枝與成簇竹葉
function Bamboo({ x, y, h = 110, lean = 6, s = 1 }: { x: number; y: number; h?: number; lean?: number; s?: number }) {
  const nodes = [1, 2, 3, 4, 5].map((i) => [(lean * i) / 5, (-h * i) / 5])
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M0 0L${lean} ${-h}`} stroke="#1f3a2c" strokeWidth={6.5} strokeLinecap="round" />
      <path d={`M0 0L${lean} ${-h}`} stroke="#4f8a5e" strokeWidth={4.4} strokeLinecap="round" />
      <path d={`M-1 -2L${lean - 1} ${-h + 2}`} stroke="#b7d3a4" strokeWidth={1} opacity={0.8} />
      {nodes.map(([nx, ny], i) => {
        const side = i % 2 ? 1 : -1
        const tx = nx + side * 16
        const ty = ny - 9
        const angles = side > 0 ? [8, 34, 62, -14] : [172, 146, 118, 194]
        return (
          <g key={i}>
            <path d={`M${nx - 4} ${ny}H${nx + 4}`} stroke="#1f3a2c" strokeWidth={1.6} />
            {i > 0 && (
              <>
                <path d={`M${nx} ${ny}Q${nx + side * 9} ${ny - 2} ${tx} ${ty}`} fill="none" stroke="#2f5e45" strokeWidth={1.1} />
                {angles.slice(0, i > 2 ? 4 : 3).map((a, j) => (
                  <path key={j} d={LEAF} transform={`translate(${tx} ${ty}) rotate(${a + 18})`} fill={j % 2 ? '#5b9a6e' : '#2f5e45'} stroke="#1a3426" strokeWidth={0.6} />
                ))}
              </>
            )}
          </g>
        )
      })}
    </g>
  )
}

// 祥雲：捲雲頭描金
function Cloud({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-34 6Q-40 -4 -27 -5Q-24 -15 -11 -12Q-4 -23 9 -16Q22 -20 24 -7Q37 -8 36 6Z" fill="#fffdf6" stroke={GOLD} strokeWidth={1.1} strokeLinejoin="round" />
      <path d="M-24 1q4 -7 10 -2q-3 4 -6 1M-2 -8q6 -7 12 -1q-3 4 -7 1M17 1q5 -6 11 -1" fill="none" stroke={GOLD} strokeWidth={1} strokeLinecap="round" />
    </g>
  )
}

// 青綠山峰：石青頂、石綠腰、赭石腳，描金輪廓與皴筆
function Peaks({ d, rim, cun }: { d: string; rim: string; cun: string }) {
  return (
    <g>
      <path d={d} fill={fill('peak')} />
      <path d={cun} fill="none" stroke="#2c4a5c" strokeWidth={1} strokeLinecap="round" opacity={0.55} />
      <path d={rim} fill="none" stroke={GOLD} strokeWidth={1.3} strokeLinejoin="round" />
    </g>
  )
}

function Pine({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0Q-2 -10 2 -22" fill="none" stroke="#4e3220" strokeWidth={2.2} strokeLinecap="round" />
      {[[-6, -10, 9], [5, -16, 8], [-2, -23, 7]].map(([cx, cy, r]) => (
        <ellipse key={cy} cx={cx} cy={cy} rx={r} ry={r * 0.38} fill="#2f5e45" stroke="#1a3426" strokeWidth={0.7} />
      ))}
    </g>
  )
}

// 官道石板：固定亂數排出錯縫石塊
const SLABS = (() => {
  let seed = 11
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const tints = ['#e4d6b1', '#ded0a8', '#e8dbb9', '#dacaa2']
  const out: { x: number; y: number; w: number; h: number; c: string; crack: boolean }[] = []
  let row = 0
  for (let y = -400; y < FIELD.wallY; y += 32, row++) {
    let x = 58 - (row % 2) * 22 - rand() * 10
    while (x < 334) {
      const w = 46 + rand() * 30
      out.push({ x: x + 1, y: y + 1, w: w - 2, h: 30, c: tints[Math.floor(rand() * tints.length)], crack: rand() < 0.06 })
      x += w
    }
  }
  return out
})()

const ROAD = `M68 -400H322L326 ${FIELD.wallY}H64Z`

export const Road = memo(function Road() {
  return (
    <g>
      <rect y={-400} width={FIELD.width} height={FIELD.height + 400} fill="#efe4c6" />
      <rect y={-400} width={FIELD.width} height={FIELD.height + 400} fill="url(#p-silk)" />
      {/* 遠山淡染 */}
      <path d="M0 -40L18 -70L30 -58L46 -96L62 -60L70 -40Z" fill={fill('far')} opacity={0.8} />
      <path d="M390 -10L372 -50L360 -36L344 -84L326 -46L320 -10Z" fill={fill('far')} opacity={0.8} />
      <circle cx={350} cy={20} r={30} fill="url(#g-sun)" />
      <Cloud x={352} y={44} s={0.7} flip />
      {/* 近山：左右兩岸 */}
      <Peaks
        d="M0 250L0 96L12 70L24 40L36 66L44 54L56 22L66 50L72 96L78 140L72 210L40 250Z"
        rim="M0 96L12 70L24 40L36 66L44 54L56 22L66 50L72 96"
        cun="M22 52q-4 14 -12 22M26 60q2 12 -6 20M54 34q-2 14 -10 24M58 44q4 14 -2 26M34 80q-6 10 -2 22M60 80q-6 12 0 24M14 100q4 10 -2 20"
      />
      <Peaks
        d="M390 330L390 150L378 124L364 96L352 116L342 104L332 70L322 108L316 150L314 220L330 300Z"
        rim="M390 150L378 124L364 96L352 116L342 104L332 70L322 108L316 150"
        cun="M364 106q4 14 12 22M360 116q-2 12 6 20M334 84q2 14 10 24M330 96q-4 14 2 26M352 136q6 10 2 22M328 140q6 12 0 24M374 154q-4 10 2 20"
      />
      <Pine x={56} y={26} s={0.9} />
      <Pine x={333} y={74} s={0.8} />
      <Cloud x={30} y={126} s={0.8} />
      <Cloud x={366} y={208} s={0.75} flip />
      <Cloud x={24} y={300} s={0.6} flip />

      {/* 石板官道 */}
      <clipPath id="c-road"><path d={ROAD} /></clipPath>
      <path d={ROAD} fill="#b9a67e" />
      <g clipPath="url(#c-road)">
        {SLABS.map((s, i) => (
          <g key={i}>
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={3} fill={s.c} stroke="#ab9670" strokeWidth={0.7} />
            <path d={`M${s.x + 3} ${s.y + 2.5}H${s.x + s.w - 4}`} stroke="#fff8e6" strokeWidth={1} opacity={0.35} />
            {s.crack && <path d={`M${s.x + s.w * 0.3} ${s.y + 1}l4 8l-3 6l5 8`} fill="none" stroke="#ab9670" strokeWidth={0.7} />}
          </g>
        ))}
      </g>
      <path d={`M68 -400L64 ${FIELD.wallY}M322 -400L326 ${FIELD.wallY}`} fill="none" stroke={INK} strokeWidth={4} />
      <path d={`M71 -400L67 ${FIELD.wallY}M319 -400L323 ${FIELD.wallY}`} fill="none" stroke="#c9b48a" strokeWidth={1.4} />
      {Array.from({ length: 16 }, (_, i) => {
        const y = -380 + i * 50 + (i % 3) * 7
        return <path key={i} d={`M${62 + (i % 2) * 3} ${y}q2 -7 4 0q1 -9 3 0q2 -6 4 0M${318 - (i % 2) * 2} ${y + 24}q2 -7 4 0q1 -9 3 0q2 -6 4 0`} fill="none" stroke="#3f6b4c" strokeWidth={1.3} strokeLinecap="round" />
      })}

      {/* 鬼門牌坊：妖物由此而出 */}
      <g transform="translate(0 40)">
        {[86, 304].map((x) => (
          <g key={x}>
            <rect x={x - 7} y={-118} width={14} height={116} fill={fill('stone')} stroke={INK} strokeWidth={1.4} />
            <path d={`M${x - 11} -2h22v-8h-22Z`} fill={fill('stone')} stroke={INK} strokeWidth={1.2} />
            <path d={`M${x - 3} -110V-16`} stroke="#e8e2d2" strokeWidth={1} opacity={0.6} />
          </g>
        ))}
        <rect x={72} y={-112} width={246} height={10} fill={fill('lac')} stroke={INK} strokeWidth={1.3} />
        <rect x={76} y={-86} width={238} height={8} fill={fill('lac')} stroke={INK} strokeWidth={1.2} />
        <path d="M76 -107H314M80 -82H310" stroke={GOLD} strokeWidth={1.2} />
        <rect x={166} y={-104} width={58} height={22} fill={fill('ink')} stroke={GOLD} strokeWidth={1.6} />
        <text x={195} y={-87.5} textAnchor="middle" fontSize={15} fill={GOLD} fontFamily="var(--kai)" letterSpacing={6}>鬼門</text>
        <path d="M46 -114Q120 -124 195 -124Q270 -124 344 -114L350 -122Q340 -118 330 -126Q262 -136 195 -136Q128 -136 60 -126Q50 -118 40 -122Z" fill={fill('ink')} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
        <path d="M60 -121Q128 -130 195 -130Q262 -130 330 -121" fill="none" stroke="#8a8590" strokeWidth={1} />
        <path d="M190 -136h10v-6h-10Z" fill={fill('gold')} stroke={INK} strokeWidth={1} />
      </g>

      <Bamboo x={30} y={250} h={120} lean={8} />
      <Bamboo x={44} y={262} h={90} lean={-4} s={0.85} />
      <Bamboo x={364} y={352} h={118} lean={-8} />
      <Bamboo x={22} y={392} h={100} lean={6} s={0.9} />
      <Bamboo x={372} y={398} h={80} lean={-5} s={0.8} />
    </g>
  )
})

// 城牆旌旗
function Banner({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M0 0V-92" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
      <path d="M0 0V-92" stroke="#7a4a34" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M0 -96l-3 -8h6Z" fill={fill('gold')} stroke={INK} strokeWidth={1} />
      <path d="M1 -88H24L20 -82L26 -76L20 -70L26 -64L20 -58L26 -52L20 -46H1Z" fill={fill('lac')} stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M4 -85V-49" stroke={GOLD} strokeWidth={1.2} />
      <text x={11} y={-61} textAnchor="middle" fontSize={13} fill="#fbe8a6" fontFamily="var(--kai)" transform={flip ? 'translate(22 0) scale(-1 1)' : undefined}>守</text>
    </g>
  )
}

export const Wall = memo(function Wall() {
  const y = FIELD.wallY
  return (
    <g>
      {/* 城磚與垛口 */}
      <rect x={-4} y={y} width={FIELD.width + 8} height={44} fill={fill('brick')} {...stroke} />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <path d={`M${6 + i * 46} ${y}v-16h30v16`} fill={fill('brick')} {...stroke} />
          <path d={`M${7.5 + i * 46} ${y - 14}h27`} stroke="#c9c7bd" strokeWidth={1.4} />
          <path d={`M${13 + i * 46} ${y - 9}v5`} stroke={INK} strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
        </g>
      ))}
      <path d={`M-4 ${y + 1.5}H${FIELD.width + 4}`} stroke="#c9c7bd" strokeWidth={1.6} />
      <path d={`M0 ${y + 15}H390M0 ${y + 30}H390${Array.from({ length: 13 }, (_, i) => `M${12 + i * 32} ${y}v15M${28 + i * 32} ${y + 15}v15M${12 + i * 32} ${y + 30}v14`).join('')}`} stroke={INK} strokeWidth={0.8} opacity={0.5} />
      <Banner x={20} y={y - 2} />
      <Banner x={370} y={y - 2} flip />
      {/* 城上走道：紅漆樑、描金回紋、木板 */}
      <rect x={-4} y={y + 44} width={FIELD.width + 8} height={80} fill={fill('wood')} {...stroke} />
      <path d={Array.from({ length: 6 }, (_, i) => `M-4 ${y + 70 + i * 10}H394`).join('')} stroke="#4e3220" strokeWidth={0.9} opacity={0.55} />
      <rect x={-4} y={y + 44} width={FIELD.width + 8} height={18} fill={fill('lac')} {...stroke} strokeWidth={1} />
      <path d={`M-4 ${y + 47}H394M-4 ${y + 59}H394`} stroke={GOLD} strokeWidth={1.2} />
      <path d={Array.from({ length: 33 }, (_, i) => `M${i * 12} ${y + 56}v-6h8v4h-4`).join('')} fill="none" stroke={GOLD} strokeWidth={1.1} />
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={14 + i * 28} cy={y + 67} r={2.4} fill={fill('gold')} {...stroke} strokeWidth={0.8} />)}
      {[40, 350].map((x) => (
        <g key={x} transform={`translate(${x} ${y + 50})`}>
          <path d="M0 -8V0" {...stroke} />
          <circle cy={18} r={32} fill="url(#g-glow)" />
          <rect x={-6} y={-1} width={12} height={4} fill={fill('gold')} {...stroke} strokeWidth={1} />
          <ellipse cy={18} rx={13} ry={15} fill={fill('lac')} {...stroke} />
          <path d="M-6 5Q-11 18 -6 31M0 3V33M6 5Q11 18 6 31" fill="none" stroke="#f0a58c" strokeWidth={0.8} opacity={0.7} />
          <text y={23} textAnchor="middle" fontSize={11} fill="#fbe8a6" fontFamily="var(--kai)" stroke="#601b15" strokeWidth={2} paintOrder="stroke">城</text>
          <rect x={-6} y={32} width={12} height={4} fill={fill('gold')} {...stroke} strokeWidth={1} />
          <path d="M-3 36v10M0 36v12M3 36v10" stroke="#a5352a" strokeWidth={1.2} strokeLinecap="round" />
        </g>
      ))}
    </g>
  )
})

export const Hero = memo(function Hero() {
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
      {/* 收袖、護腕與拳 */}
      <path d="M-18 12Q-30 16 -32 30L-37 44L-27 48L-22 34L-16 25Z" fill={fill('silk')} {...stroke} />
      <path d="M18 12Q30 15 35 26L46 38L38 46L28 34L17 25Z" fill={fill('silk')} {...stroke} />
      <path d="M-34 35L-24 39L-27 48L-37 44ZM36 28L46 38L38 46L30 36Z" fill={fill('azure')} {...stroke} strokeWidth={1.2} />
      <path d="M-33.5 39.5L-25.5 43M38.5 31L33 39M42.5 35L36.5 43" stroke={GOLD} strokeWidth={1} />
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
})

function Shadow() {
  return <ellipse cy={27} rx={19} ry={5} fill={INK} opacity={0.22} />
}

function Crown({ y }: { y: number }) {
  return <path d={`M-8 ${y}L-10 ${y - 10}L-4 ${y - 5}L0 ${y - 13}L4 ${y - 5}L10 ${y - 10}L8 ${y}Z`} fill={fill('gold')} {...stroke} strokeWidth={1} />
}

// 殭屍：清代官服、補子朝珠、馬蹄袖、海水江崖下襬、額貼黃符
function Zombie({ robe }: { robe: string }) {
  return (
    <g>
      <Shadow />
      <path d="M-14 25h10v4h-11ZM4 25h10l1 4h-11Z" fill={INK} />
      <path d="M-9 -6Q-14 -4 -15 4L-17 26H-3L0 16L3 26H17L15 4Q14 -4 9 -6Z" fill={fill(robe)} {...stroke} />
      <path d="M-16.4 19.5Q-13.5 16.5 -10.5 19.5Q-7.5 16.5 -4 19.5M4 19.5Q7.5 16.5 10.5 19.5Q13.5 16.5 16.4 19.5" fill="none" stroke={GOLD} strokeWidth={1.2} />
      <path d="M-16.7 23H-3.4M3.4 23H16.7" stroke="#e8e2d2" strokeWidth={1.2} />
      <path d="M-11 2Q-12.5 12 -13 18M9 3Q10.5 12 11 18" fill="none" stroke={INK} strokeWidth={0.8} opacity={0.5} />
      <path d="M-8 -5L-25 1L-25 9L-10 6ZM8 -5L25 1L25 9L10 6Z" fill={fill(robe)} {...stroke} />
      <path d="M-25 1L-29 2V9H-25ZM25 1L29 2V9H25Z" fill={fill('ink')} {...stroke} strokeWidth={1} />
      <path d="M-29 3L-34 3.6V8.4L-29 8ZM29 3L34 3.6V8.4L29 8Z" fill={fill('corpse')} {...stroke} strokeWidth={0.9} />
      <path d="M-34 4.6h-3M-34 7.4h-3M34 4.6h3M34 7.4h3" stroke={INK} strokeWidth={0.8} strokeLinecap="round" />
      <rect x={-6} y={0} width={12} height={11} fill={fill('ink')} stroke={GOLD} strokeWidth={1} />
      <path d="M-3 8Q0 2 3 8M0 3V6" fill="none" stroke={GOLD} strokeWidth={0.9} />
      <path d="M-7 -5Q0 14 7 -5" fill="none" stroke="#7a3a24" strokeWidth={2} strokeDasharray="0.1 2.6" strokeLinecap="round" />
      <ellipse cy={-11} rx={6.5} ry={7.5} fill={fill('corpse')} {...stroke} />
      <path d="M-13 -17Q0 -21 13 -17L10 -20.5Q0 -23 -10 -20.5Z" fill={fill('ink')} {...stroke} strokeWidth={1} />
      <path d="M-9 -20Q-8 -30 0 -30Q8 -30 9 -20Z" fill={fill('ink')} {...stroke} strokeWidth={1} />
      <path d="M0 -29L-7 -21M0 -29L-3.5 -20.5M0 -29L3.5 -20.5M0 -29L7 -21" stroke="#a5352a" strokeWidth={1.3} strokeLinecap="round" />
      <circle cy={-31.5} r={2.6} fill={fill('gold')} {...stroke} strokeWidth={0.8} />
      <path d="M-3.5 -18H3.5L4 -1.5H-4Z" fill={fill('gold')} {...stroke} strokeWidth={1} />
      <path d="M0 -15V-4M-2 -12H2M-2 -7.5H2" stroke={RED} strokeWidth={1.2} />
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
        <path d="M-6 -4L0 6L6 -4M0 6V28M-17.5 24H17.5" fill="none" stroke={GOLD} strokeWidth={1.8} />
        <path d="M-12 8Q-14 18 -15 26M12 8Q14 18 15 26" fill="none" stroke={INK} strokeWidth={0.8} opacity={0.5} />
        <circle cy={14} r={5} fill="#f8f0da" {...stroke} strokeWidth={1} />
        <path d="M0 9A2.5 2.5 0 0 1 0 14A2.5 2.5 0 0 0 0 19A5 5 0 0 1 0 9Z" fill={INK} />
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

// 開始畫面：青綠山水長卷，俠客立於崖上
export const TitleScene = memo(function TitleScene() {
  const s = 0.62
  return (
    <svg className="scene" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width={390} height={844} fill="url(#p-silk)" />
      <circle cx={312} cy={120} r={44} fill="url(#g-sun)" opacity={0.9} />
      <Cloud x={290} y={150} s={1.1} flip />
      <Cloud x={70} y={96} s={0.8} />
      <path d="M96 190q6 -5 12 0q6 -5 12 0M128 172q5 -4 10 0q5 -4 10 0M112 214q4 -3 8 0q4 -3 8 0" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
      <path d="M0 700L30 640L58 662L96 590L130 650L170 610L214 668L262 600L300 640L340 588L390 630V844H0Z" fill={fill('far')} opacity={0.85} />
      <Peaks
        d="M0 844V690L24 650L48 610L70 646L96 628L120 560L146 620L168 680L200 700L228 844Z"
        rim="M0 690L24 650L48 610L70 646L96 628L120 560L146 620L168 680"
        cun="M44 624q-4 16 -12 26M52 630q4 14 -4 24M116 580q-4 16 -12 28M122 594q6 16 0 30M86 650q-6 12 -2 24M150 640q-6 12 0 26"
      />
      <Peaks
        d="M170 844V760L210 720L246 684L272 700L300 650L330 610L356 640L374 620L390 640V844Z"
        rim="M170 760L210 720L246 684L272 700L300 650L330 610L356 640L374 620L390 640"
        cun="M326 624q-4 16 -12 26M334 630q4 14 -4 24M268 704q-6 12 -2 24M244 700q-4 14 4 24M368 636q-4 12 2 22"
      />
      <Pine x={118} y={566} />
      <Pine x={328} y={616} s={1.1} />
      <Cloud x={176} y={712} s={1.2} />
      <Cloud x={60} y={760} s={0.9} flip />
      <Cloud x={356} y={736} s={0.9} />
      <Cloud x={196} y={818} s={1.4} flip />
      <path d="M232 844L248 790L290 770L340 776L390 760V844Z" fill={fill('stone')} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M258 792q14 -6 30 -8M300 784q20 -2 40 -6" fill="none" stroke="#e8e2d2" strokeWidth={1.2} />
      <g transform={`translate(${312 - 195 * s} ${776 - 517 * s}) scale(${s})`}>
        <Hero />
      </g>
      <Bamboo x={24} y={844} h={170} lean={10} s={1.1} />
      <Bamboo x={50} y={844} h={130} lean={-6} />
    </svg>
  )
})
