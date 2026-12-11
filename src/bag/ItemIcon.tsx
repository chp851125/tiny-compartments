import type { CSSProperties } from 'react'
import { art } from '../assets'
import { shapeCells } from './bag'
import type { ItemKind } from './bag'

// 以未旋轉的形狀擺放，一格 40 單位
export default function ItemIcon({ kind, className }: { kind: ItemKind; className?: string }) {
  const cells = shapeCells(kind, 0)
  const w = Math.max(...cells.map((c) => c.x)) + 1
  const h = Math.max(...cells.map((c) => c.y)) + 1
  return (
    <svg className={className} viewBox={`0 0 ${w * 40} ${h * 40}`} aria-hidden="true" style={{ '--uw': w, '--uh': h } as CSSProperties}>
      <image href={art(`item-${kind}`)} x={1} y={1} width={w * 40 - 2} height={h * 40 - 2} />
    </svg>
  )
}
