import { useId } from 'react'
import type { CSSProperties } from 'react'
import { art } from '../assets'
import { shapeCells } from './bag'
import type { ItemKind } from './bag'

// 圖與形狀不合的兵器：把原圖切成幾塊（src 為原圖比例 x0,y0,x1,y1），各自拉伸到占格（dst 單位：格）
type Piece = { src: [number, number, number, number]; dst: [number, number, number, number] }
const PIECES: Partial<Record<ItemKind, Piece[]>> = {
  shotgun: [
    { src: [0, 0, 1, 0.61], dst: [0, 0, 3, 1] },
    { src: [0, 0.61, 0.35, 1], dst: [0, 1, 1, 2] },
  ],
  thunder: [
    { src: [0, 0, 1, 0.67], dst: [0, 0, 4, 1] },
    { src: [0, 0.67, 0.25, 1], dst: [0, 1, 1, 2] },
  ],
}

// 以未旋轉的形狀擺放，一格 40 單位
export default function ItemIcon({ kind, className }: { kind: ItemKind; className?: string }) {
  const cells = shapeCells(kind, 0)
  const w = Math.max(...cells.map((c) => c.x)) + 1
  const h = Math.max(...cells.map((c) => c.y)) + 1
  const pieces = PIECES[kind]
  const href = art(`item-${kind}`)
  const clip = useId()
  return (
    <svg className={className} viewBox={`0 0 ${w * 40} ${h * 40}`} aria-hidden="true" style={{ '--uw': w, '--uh': h } as CSSProperties}>
      <clipPath id={clip}>
        {cells.map((c) => (
          <rect key={`${c.x},${c.y}`} x={c.x * 40} y={c.y * 40} width={40} height={40} />
        ))}
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        {pieces ? (
          pieces.map((p, i) => {
            const [x0, y0, x1, y1] = p.src
            const [dx0, dy0, dx1, dy1] = p.dst.map((v) => v * 40)
            const sx = (dx1 - dx0) / (x1 - x0)
            const sy = (dy1 - dy0) / (y1 - y0)
            return (
              <g key={i} clipPath={`url(#${clip}-${i})`}>
                <clipPath id={`${clip}-${i}`}>
                  <rect x={dx0} y={dy0} width={dx1 - dx0} height={dy1 - dy0} />
                </clipPath>
                <image href={href} x={dx0 - x0 * sx} y={dy0 - y0 * sy} width={sx} height={sy} preserveAspectRatio="none" />
              </g>
            )
          })
        ) : (
          <image href={href} x={1} y={1} width={w * 40 - 2} height={h * 40 - 2} />
        )}
      </g>
    </svg>
  )
}
