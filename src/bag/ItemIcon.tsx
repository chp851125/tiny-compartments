import type { CSSProperties } from 'react'
import { art } from '../assets'
import { shapeCells } from './bag'
import type { ItemKind } from './bag'

// 不規則形狀的圖需縮小並位移，才不會畫到形狀外的空格（單位：格，x／y 為左上角、w／h 為圖寬高）
const FIT: Partial<Record<ItemKind, { x: number; y: number; w: number; h: number }>> = {
  shotgun: { x: 0.02, y: 0.04, w: 1.76, h: 1.2 },
  thunder: { x: 0.04, y: 0, w: 2.88, h: 1.52 },
  drum: { x: 0.04, y: 0.24, w: 2.94, h: 1.74 },
  blade: { x: 0.44, y: 0.42, w: 2.16, h: 2.16 },
  puppet: { x: 0.18, y: 0.02, w: 2.7, h: 1.84 },
  repeater: { x: 0.04, y: 0.04, w: 3.68, h: 1.57 },
}

// 以未旋轉的形狀擺放，一格 40 單位
export default function ItemIcon({ kind, className }: { kind: ItemKind; className?: string }) {
  const cells = shapeCells(kind, 0)
  const w = Math.max(...cells.map((c) => c.x)) + 1
  const h = Math.max(...cells.map((c) => c.y)) + 1
  const f = FIT[kind]
  return (
    <svg className={className} viewBox={`0 0 ${w * 40} ${h * 40}`} aria-hidden="true" style={{ '--uw': w, '--uh': h } as CSSProperties}>
      {f ? (
        <image href={art(`item-${kind}`)} x={f.x * 40} y={f.y * 40} width={f.w * 40} height={f.h * 40} />
      ) : (
        <image href={art(`item-${kind}`)} x={1} y={1} width={w * 40 - 2} height={h * 40 - 2} />
      )}
    </svg>
  )
}
