import { memo } from 'react'
import { ENEMIES, FIELD } from './data'
import type { EnemyKind } from './data'

const INK = '#2a1a12'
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
  const thin = { ...stroke, strokeWidth: 1 }
  return (
    <g transform={`translate(${FIELD.width / 2} ${FIELD.wallY + 20})`}>
      <ellipse cy={96} rx={30} ry={4} fill={INK} opacity={0.2} />
      {/* 束口長褲、綁腿與快靴 */}
      <path d="M-14 42C-18 56 -23 68 -24 82L-14 84C-13 74 -8 64 0 56C8 64 11 74 12 84L22 82C21 68 18 56 14 42Z" fill={fill('ink')} {...stroke} />
      <path d="M-24.2 77.5L-13.8 79L-14 86L-24.6 85ZM12 79L22.3 77.5L22.6 85L12.4 86Z" fill={fill('silk')} {...thin} />
      <path d="M-24.2 79.5L-14 83.5M-24.5 82.8L-17 86M12.3 83.5L22.4 79.5M15 86L22.5 82.8" stroke="#3f6480" strokeWidth={1.1} />
      <path d="M-24.6 84.5C-25 89 -26.5 92.5 -29 96.5H-12.5C-13.5 92.5 -13.8 89 -14 86ZM22.6 84.5C23 89 24.5 92.5 27 96.5H10.5C11.5 92.5 12 89 12.4 86Z" fill={fill('hide')} {...stroke} />
      <path d="M-27 93.5H-13M25 93.5H11" stroke={GOLD} strokeWidth={1.1} />
      {/* 開衩下襬：迎風翻飛，藍緣描金 */}
      <path d="M-12 42C-14 52 -16 62 -18 73Q0 76 18 72C16 62 14 52 12 42Z" fill={fill('silk')} {...stroke} />
      <path d="M-12.5 45C-19 55 -28 63 -38 67Q-28 72 -18 72.5Z" fill={fill('silk')} {...stroke} />
      <path d="M-37 66.5Q-28 71.5 -18 72.3Q0 75.3 17.6 71.4" fill="none" stroke="#3f6480" strokeWidth={2.6} />
      <path d="M-35 65Q-27 69.6 -18.2 70.2Q0 73 17.3 69.2" fill="none" stroke={GOLD} strokeWidth={0.8} />
      <path d="M-7 47Q-9 60 -10 71M7 47Q9 60 10 70M-17 54Q-25 62 -32 66" fill="none" stroke="#b9a888" strokeWidth={0.8} />
      {/* 白衣上身 */}
      <path d="M-5 1Q-15 2 -19 7Q-21 11 -17 20Q-13 31 -12.5 43H12.5Q13 31 17 20Q21 11 19 7Q15 2 5 1Z" fill={fill('silk')} {...stroke} />
      <path d="M0 26V42M-9 30Q-10 36 -10 42M9 30Q10 36 10 42" fill="none" stroke="#b9a888" strokeWidth={0.8} />
      {/* 雙臂：收袖、護腕、空手 */}
      {[-1, 1].map((k) => (
        <g key={k} transform={`scale(${k} 1)`}>
          <path d="M15 4.5Q24.5 6 26.5 15Q29 23 31.5 31L22 33.5Q21 24 17 17Z" fill={fill('silk')} {...stroke} />
          <path d="M20 12Q23 20 24 28" fill="none" stroke="#b9a888" strokeWidth={0.8} />
          <path d="M31.5 30L22 33.2L24.6 46L33.2 43.2Z" fill={fill('azure')} {...stroke} strokeWidth={1.2} />
          <path d="M23 36.8L32.3 33.6M24 41.8L32.9 38.8" stroke={GOLD} strokeWidth={1} />
          <path d="M32.8 43.1Q34.8 49.5 31.6 52.6Q27.4 53.4 24.7 46Z" fill={fill('skin')} {...stroke} strokeWidth={1.1} />
          <path d="M31 47.5Q32 50 30.5 52.5" fill="none" stroke="#ab8a68" strokeWidth={0.7} />
        </g>
      ))}
      {/* 紅腰封、飄帶與酒葫蘆 */}
      <path d="M-12.8 37.5Q0 40.5 12.8 37.5L12.5 45Q0 48 -12.5 45Z" fill={fill('lac')} {...stroke} strokeWidth={1.2} />
      <path d="M-12.6 41.3Q0 44.3 12.6 41.3" fill="none" stroke={GOLD} strokeWidth={0.9} />
      <path d="M-8 42C-16 46 -25 48 -36 46.5L-34.5 50C-24 52 -15 50 -7 45.5ZM-6.5 44.5C-12 53 -21 59 -32 59.5L-29.5 62.5C-18 62 -10 55 -4 46Z" fill={fill('lac')} {...stroke} strokeWidth={1} />
      <path d="M11 45.5L14.5 49" stroke={RED} strokeWidth={1.2} />
      <circle cx={15} cy={51.5} r={2.6} fill={fill('gold')} {...thin} />
      <path d="M15 54C9.5 54.5 10 63 15 63.6C20 63 20.5 54.5 15 54Z" fill={fill('gold')} {...thin} />
      <path d="M12.6 54.2H17.4" stroke={RED} strokeWidth={1.4} />
      {/* 藍短披風：繫於雙肩，向左翻飛，描金滾邊、雲紋 */}
      <path d="M-18 5.5Q0 -0.5 18 5.5Q19.5 14 15.5 22Q6 27.5 -4 26Q-14 30 -24 39.5Q-34 47.5 -51 45.5Q-42.5 41 -41.5 35Q-48.5 34 -53 28Q-41 26 -33.5 18Q-27 9.5 -18 5.5Z" fill={fill('azure')} {...stroke} />
      <path d="M15 21Q6 26 -4 24.6Q-14 28.4 -24 37.8Q-33 45 -47.5 44.6" fill="none" stroke={GOLD} strokeWidth={1.3} />
      <path d="M-41.5 35Q-36 33 -31 28" fill="none" stroke={GOLD} strokeWidth={1.1} />
      <path d="M9 7.5Q4 16 -3 25M-5 7Q-14 18 -23 38M-20 10Q-29 22 -40 34.5" fill="none" stroke="#203549" strokeWidth={0.9} opacity={0.6} />
      <path d="M-9 19c-2.5 -3 1 -6 3.5 -3.6c1 -3 5.5 -2 4.4 1.2c2.6 0.4 2.2 4 -0.6 3.8M-31 33c-2 -2.4 0.8 -4.8 2.8 -2.9c0.8 -2.4 4.4 -1.6 3.5 1" fill="none" stroke="#bfe0ee" strokeWidth={1} strokeLinecap="round" />
      <path d="M-8.5 3.5Q0 8.5 8.5 3.5" fill="none" stroke="#3f6480" strokeWidth={3.2} strokeLinecap="round" />
      <path d="M-8.5 3.5Q0 8.5 8.5 3.5" fill="none" stroke={GOLD} strokeWidth={0.8} />
      {/* 斜背長劍：黑漆鞘、金飾、紅纏柄、劍穗 */}
      <path d="M22 -11.5Q19 -5 21.5 1" fill="none" stroke={RED} strokeWidth={1.2} />
      <path d="M21.5 0.5L19.8 7.5H23.6Z" fill={fill('lac')} {...thin} strokeWidth={0.8} />
      <g transform="translate(13 2) rotate(33)">
        <path d="M-2.7 0L-2.2 50Q0 54.5 2.2 50L2.7 0Z" fill={fill('ink')} {...thin} />
        <path d="M-1.6 2V48" stroke="#8d8a92" strokeWidth={0.6} />
        <path d="M-2.9 0H2.9L2.8 5H-2.8ZM-2.6 22H2.6V25.5H-2.6ZM-2.3 44H2.3L2.2 50Q0 54.5 -2.2 50Z" fill={fill('gold')} {...thin} strokeWidth={0.8} />
        <path d="M-6.5 -0.5Q0 -4.5 6.5 -0.5Q0 2 -6.5 -0.5Z" fill={fill('gold')} {...thin} strokeWidth={0.8} />
        <rect x={-1.8} y={-15} width={3.6} height={13} rx={1} fill={fill('lac')} {...thin} strokeWidth={0.8} />
        <path d="M-1.8 -13L1.8 -10.5M-1.8 -10L1.8 -7.5M-1.8 -7L1.8 -4.5" stroke={GOLD} strokeWidth={0.6} />
        <circle cy={-16.6} r={2.3} fill={fill('gold')} {...thin} strokeWidth={0.8} />
      </g>
      {/* 頸、耳、後腦與高束馬尾 */}
      <path d="M-3.6 -5L-3.9 4Q0 6 3.9 4L3.6 -5Z" fill={fill('skin')} {...thin} />
      <path d="M-8.3 -14Q-11.2 -13.5 -10.7 -10.2Q-10.3 -7.6 -8.1 -7.6M8.3 -14Q11.2 -13.5 10.7 -10.2Q10.3 -7.6 8.1 -7.6" fill={fill('skin')} {...thin} />
      <path d="M0 -22.5C-8 -22.5 -9.4 -15.5 -8.8 -10C-8.3 -5 -5 -2 0 -2C5 -2 8.3 -5 8.8 -10C9.4 -15.5 8 -22.5 0 -22.5Z" fill="#241c1d" {...thin} />
      <path d="M-6.2 -5.5Q-8.2 -14 -2.2 -21.5M-2.4 -3.4Q-3.6 -13 -0.6 -21.8M2.6 -3.4Q3.8 -13 0.8 -21.8M6.4 -5.8Q7.8 -14 2.4 -21.4" fill="none" stroke="#6d6870" strokeWidth={0.6} opacity={0.85} />
      <path d="M2 -25C0 -32 -8 -34 -14 -30C-20 -26 -22 -18 -27 -10C-31 -4 -36 0 -42 2C-36 -1 -33 -3 -31 -6C-33 0 -36 5 -41 9C-34 8 -29 2 -26 -4C-26 2 -28 7 -31 12C-24 8 -22 -2 -20 -10C-18 -17 -15 -24 -9 -26C-6 -27 -3 -25 -2 -23Z" fill="#241c1d" {...thin} />
      <path d="M-1 -28C-7 -31 -13 -28 -17 -22C-21 -15 -24 -6 -33 2M-5 -26.5C-11 -26 -15 -20 -18 -12C-20 -5 -23 2 -27 7" fill="none" stroke="#7a7680" strokeWidth={0.7} strokeLinecap="round" opacity={0.85} />
      <ellipse cy={-23.5} rx={3.8} ry={3.2} fill="#241c1d" {...thin} />
      <path d="M-3.8 -22.6Q0 -20.4 3.8 -22.6" fill="none" stroke={RED} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M-2.5 -21.6C-8 -20 -10 -15 -16.5 -15.5M-1.5 -21.2C-5 -17 -6.5 -12 -12 -10" fill="none" stroke={RED} strokeWidth={1.4} strokeLinecap="round" />
    </g>
  )
})

function Shadow() {
  return <ellipse cy={27} rx={19} ry={5} fill={INK} opacity={0.22} />
}

// 束髮紫金冠：火焰冠頂、捲雲翅、紅寶
function Crown({ y }: { y: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <path d="M-8 -4Q-15 -7 -13 -14Q-9 -9 -4 -7ZM8 -4Q15 -7 13 -14Q9 -9 4 -7Z" fill={fill('gold')} {...stroke} strokeWidth={1} />
      <path d="M0 -4Q-7 -10 0 -19Q7 -10 0 -4Z" fill={fill('gold')} {...stroke} strokeWidth={1} />
      <path d="M0 -8Q-2.5 -11 0 -14Q2.5 -11 0 -8Z" fill={fill('lac')} />
      <path d="M-9 0L-8 -5H8L9 0Z" fill={fill('gold')} {...stroke} strokeWidth={1} />
      <circle cy={-2.5} r={1.8} fill={fill('lac')} {...stroke} strokeWidth={0.6} />
      <circle cx={-5} cy={-2.5} r={1} fill={fill('jade')} />
      <circle cx={5} cy={-2.5} r={1} fill={fill('jade')} />
    </g>
  )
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
        <Crown y={-29} />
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
        {/* 遊魂：連帽壽衣、長袖垂地、紙錢飄飛 */}
        <ellipse cy={-2} rx={22} ry={29} fill={fill('ghost')} opacity={0.18} />
        <path d="M0 -30Q14 -30 15 -14Q16 0 13 10Q12 20 16 30Q8 25 5 30Q2 22 -2 30Q-6 23 -11 28Q-10 18 -13 8Q-16 -2 -15 -14Q-14 -30 0 -30Z" fill={fill('spirit')} {...stroke} />
        <path d="M-6 -2Q-4 12 -6 24M5 -2Q6 12 4 24M0 4V20" fill="none" stroke="#7fa8ac" strokeWidth={1} strokeLinecap="round" />
        <path d="M-13 -4Q-24 2 -26 14Q-22 16 -18 13Q-17 6 -11 4ZM13 -4Q24 2 26 14Q22 16 18 13Q17 6 11 4Z" fill={fill('spirit')} {...stroke} />
        <path d="M-26 14q-3 6 1 11M26 14q3 6 -1 11" fill="none" stroke="#6f97a0" strokeWidth={1.4} strokeLinecap="round" />
        <path d="M0 -25Q9 -24 9 -14Q9 -6 0 -4Q-9 -6 -9 -14Q-9 -24 0 -25Z" fill={fill('ink')} {...stroke} strokeWidth={1} />
        <ellipse cx={-3.5} cy={-14} rx={1.7} ry={2.5} fill="#c8f6f0" />
        <ellipse cx={3.5} cy={-14} rx={1.7} ry={2.5} fill="#c8f6f0" />
        {[[-22, -22, 20], [21, -10, -15]].map(([x, y, a]) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
            <rect x={-4} y={-4} width={8} height={8} fill="#f2e6c4" stroke={INK} strokeWidth={0.8} />
            <circle r={1.8} fill="none" stroke={INK} strokeWidth={0.8} />
          </g>
        ))}
      </g>
    )
  if (kind === 'banshee')
    return (
      <g>
        {/* 女鬼：白衣襦裙、紅披帛、長髮遮面 */}
        <Shadow />
        <path d="M0 -26Q-12 -26 -13 -13Q-13 2 -15 18Q-9 14 -6 6Q-8 -6 -7 -12L7 -12Q8 -6 6 6Q9 14 15 18Q13 2 13 -13Q12 -26 0 -26Z" fill={INK} />
        <path d="M-8 -4Q-14 8 -19 26Q-13 22 -9 28Q-4 22 0 29Q4 22 9 28Q13 22 19 25Q14 8 8 -4Z" fill={fill('silk')} {...stroke} />
        <path d="M-5 6Q-8 16 -12 24M5 6Q8 16 11 23" fill="none" stroke="#b9ad96" strokeWidth={1} />
        <path d="M-7 -4Q-18 -2 -24 10L-17 16Q-15 6 -8 4ZM7 -4Q18 -2 24 10L17 16Q15 6 8 4Z" fill={fill('silk')} {...stroke} />
        <path d="M-23 11L-17 15M23 11L17 15" stroke={RED} strokeWidth={1.6} />
        <g fill="none" strokeLinecap="round">
          <path d="M-8 -2Q-26 2 -26 14Q-27 22 -34 24M8 -2Q26 0 27 12Q28 20 35 21" stroke={INK} strokeWidth={4.4} />
          <path d="M-8 -2Q-26 2 -26 14Q-27 22 -34 24M8 -2Q26 0 27 12Q28 20 35 21" stroke="#b8301f" strokeWidth={2.6} />
        </g>
        <path d="M-8 2Q0 5 8 2" fill="none" stroke={RED} strokeWidth={3} />
        <path d="M-8 0.5Q0 3.5 8 0.5" fill="none" stroke={GOLD} strokeWidth={0.8} />
        <path d="M-1 4Q-3 14 -6 20M1 4Q3 13 2 19" fill="none" stroke={RED} strokeWidth={1.4} strokeLinecap="round" />
        <ellipse cy={-14} rx={6.5} ry={8.5} fill={fill('spirit')} {...stroke} />
        <path d="M-7.8 -14Q-8 -25 0 -25Q7.5 -25 7.8 -15Q4 -20 1 -19Q-1 -12 -4 -5Q-7 -9 -7.8 -14Z" fill={INK} />
        <path d="M2 -14.5l3.5 1" stroke={INK} strokeWidth={1.3} strokeLinecap="round" />
        <ellipse cx={1} cy={-8} rx={1.7} ry={1.3} fill={RED} />
      </g>
    )
  if (kind === 'wisp')
    return (
      <g>
        {/* 鬼火：青磷焰層層上竄 */}
        <path d="M0 -32Q4 -20 10 -22Q8 -14 16 -10Q24 -2 18 10Q12 22 0 22Q-12 22 -18 10Q-24 -2 -16 -12Q-14 -6 -10 -6Q-12 -18 -4 -24Q-4 -16 0 -14Q-4 -24 0 -32Z" fill={fill('ghost')} stroke="#1e3b52" strokeWidth={1.2} strokeLinejoin="round" />
        <path d="M0 -16Q6 -8 10 -2Q14 8 8 14Q2 18 -4 16Q-12 12 -10 2Q-8 -4 -4 -6Q-4 0 -1 0Q-4 -8 0 -16Z" fill={fill('spirit')} />
        <ellipse cy={9} rx={5} ry={6} fill="#fffdf6" opacity={0.85} />
        <path d="M-7.5 1Q-5 0 -2.5 3.5Q-5.5 5 -7.5 1ZM7.5 1Q5 0 2.5 3.5Q5.5 5 7.5 1Z" fill="#1e3b52" />
        <ellipse cy={10.5} rx={2} ry={3} fill="#1e3b52" />
        {[[-16, -22, 2.2], [18, -18, 1.8], [-21, 15, 1.6], [16, 20, 1.4]].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} fill="#bfe8ee" stroke="#294f6b" strokeWidth={0.6} />
        ))}
      </g>
    )
  if (kind === 'ox')
    return (
      <g>
        {/* 牛魔：鱗甲護肩、紅甲裙、開山斧、金鼻環 */}
        <ellipse cy={30} rx={26} ry={6} fill={INK} opacity={0.22} />
        <path d="M26 -30L31 30" stroke={INK} strokeWidth={4.6} strokeLinecap="round" />
        <path d="M26 -30L31 30" stroke="#8a603a" strokeWidth={2.6} strokeLinecap="round" />
        <path d="M27 -27Q44 -32 42 -8Q37 -15 28.5 -12Z" fill={fill('iron')} {...stroke} />
        <path d="M30 -24Q39 -25 39 -13" fill="none" stroke="#5b676b" strokeWidth={0.9} />
        <path d="M25 -13h7v4h-7Z" fill={fill('gold')} {...stroke} strokeWidth={0.9} />
        <path d="M-15 14L-17 29H-5L-3 18ZM15 14L17 29H5L3 18Z" fill={fill('ink')} {...stroke} />
        <path d="M-18 27h14v4h-15ZM4 27h14l1 4h-15Z" fill={fill('wood')} {...stroke} strokeWidth={1} />
        <path d="M-17 -8L-28 6L-24 16L-14 4ZM17 -8L29 0L31 8L20 4Z" fill={fill('hide')} {...stroke} />
        <circle cx={-26} cy={16} r={4} fill={fill('hide')} {...stroke} strokeWidth={1} />
        <circle cx={30} cy={7} r={4} fill={fill('hide')} {...stroke} strokeWidth={1} />
        <path d="M-17 -10Q-21 0 -18 14H18Q21 0 17 -10Q0 -17 -17 -10Z" fill={fill('azure')} {...stroke} />
        <path d={[-6, -1, 4, 9].map((y, r) => Array.from({ length: 8 }, (_, i) => `M${-16 + (r % 2) * 2 + i * 4} ${y}q2 3 4 0`).join('')).join('')} fill="none" stroke="#bfd3df" strokeWidth={0.8} />
        <path d="M-17 -10Q0 -17 17 -10" fill="none" stroke={GOLD} strokeWidth={1.6} />
        <path d="M-18 11L-21 24L-10 22L0 26L10 22L21 24L18 11Z" fill={fill('lac')} {...stroke} />
        <path d="M-10 13V22M0 13V25M10 13V22" stroke={GOLD} strokeWidth={1} />
        <rect x={-17} y={9} width={34} height={5} fill={fill('ink')} {...stroke} strokeWidth={1} />
        <circle cy={11.5} r={3.4} fill={fill('jade')} {...stroke} strokeWidth={0.8} />
        <path d="M-24 -11Q-14 -19 -9 -9Q-14 -3 -25 -4ZM24 -11Q14 -19 9 -9Q14 -3 25 -4Z" fill={fill('gold')} {...stroke} />
        <circle cx={-17} cy={-8} r={1.6} fill={INK} />
        <circle cx={17} cy={-8} r={1.6} fill={INK} />
        <path d="M-9 -25Q-24 -26 -29 -41Q-21 -33 -11 -31ZM9 -25Q24 -26 29 -41Q21 -33 11 -31Z" fill={fill('silk')} {...stroke} />
        <path d="M-14 -29l1 3.6M14 -29l-1 3.6" stroke={INK} strokeWidth={1} />
        <path d="M-10 -22L-16 -19L-10 -17ZM10 -22L16 -19L10 -17Z" fill={fill('hide')} {...stroke} strokeWidth={1} />
        <path d="M-10 -26Q0 -32 10 -26L8 -13Q4 -7 0 -7Q-4 -7 -8 -13Z" fill={fill('hide')} {...stroke} />
        <path d="M-6 -15Q0 -12 6 -15Q6 -9 0 -7Q-6 -9 -6 -15Z" fill="#c79a78" {...stroke} strokeWidth={1} />
        <path d="M-2.5 -12h.5M2.5 -12h.5" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
        <circle cy={-8} r={2.8} fill="none" stroke={fill('gold')} strokeWidth={1.6} />
        <path d="M-7.5 -22L-3 -19.5M7.5 -22L3 -19.5" stroke="#e2553a" strokeWidth={2.2} strokeLinecap="round" />
        <path d="M-8 -24L-3 -22M8 -24L3 -22" stroke={INK} strokeWidth={1.2} />
        <path d="M-6 -28q3 -5 6 -1q3 -4 6 1Q0 -26 -6 -28Z" fill={INK} />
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
