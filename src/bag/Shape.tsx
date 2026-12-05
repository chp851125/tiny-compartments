import type { CSSProperties } from 'react'
import { ITEMS, TIERS, shapeCells } from './bag'
import type { Item } from './bag'
import ItemIcon from './ItemIcon'
import './shop.css'

export default function Shape({ item, style, className = '', ...rest }: { item: Item; style?: CSSProperties; className?: string; [key: string]: unknown }) {
  const cells = shapeCells(item.kind, item.rot)
  const w = Math.max(...cells.map((c) => c.x)) + 1
  const h = Math.max(...cells.map((c) => c.y)) + 1
  const has = (x: number, y: number) => cells.some((c) => c.x === x && c.y === y)
  return (
    <div className={`item tier${item.tier} ${w === 1 ? 'narrow' : ''} ${className}`} style={{ '--w': w, '--h': h, '--rot': item.rot, ...style } as CSSProperties}>
      {cells.map((c) => (
        <i
          key={`${c.x},${c.y}`}
          {...rest}
          data-uid={item.uid}
          data-dx={c.x}
          data-dy={c.y}
          className={[!has(c.x, c.y - 1) && 't', !has(c.x + 1, c.y) && 'r', !has(c.x, c.y + 1) && 'b', !has(c.x - 1, c.y) && 'l'].filter(Boolean).join(' ')}
          style={{ '--x': c.x, '--y': c.y } as CSSProperties}
        />
      ))}
      <ItemIcon kind={item.kind} />
      <span>
        {ITEMS[item.kind].name}
        <small>{TIERS[item.tier]}</small>
      </span>
    </div>
  )
}
