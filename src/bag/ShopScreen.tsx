import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { FREE_REROLLS, ITEMS, SIZE, canExpel, canMerge, canReroll, canUnlock, cellKey, expelsLeft, merge, mergeTarget, occupied, place, rerollCost, rotate, shapeCells } from './bag'
import type { Cell, Item, Shop } from './bag'
import ItemIcon from './ItemIcon'
import ItemInfo from './ItemInfo'
import Shape from './Shape'
import { sfx } from '../audio'
import SoundToggle from '../SoundToggle'
import './shop.css'

const MERGE_REACH = 24

type Drag = { uid: number; rot: number; grab: Cell; startX: number; startY: number; x: number; y: number; moved: boolean }

type Props = {
  wave: number
  waves: number
  coin: number
  shop: Shop
  items: Item[]
  open: Set<number>
  unlocks: number
  onUnlock: (x: number, y: number) => void
  onChange: (items: Item[]) => void
  onReroll: () => void
  onExpel: (uid: number) => void
  locked: boolean
  onDetail: () => void
  onStart: () => void
}

export default function ShopScreen({ wave, waves, coin, shop, items, open, unlocks, onUnlock, onChange, onReroll, onExpel, locked, onDetail, onStart }: Props) {
  const grid = useRef<HTMLDivElement>(null)
  const shelf = useRef<HTMLDivElement>(null)
  const pointer = useRef('mouse')
  const [selected, setSelected] = useState<number | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [merged, setMerged] = useState<number | null>(null)
  const [unsealed, setUnsealed] = useState<number | null>(null)
  const [restock, setRestock] = useState(0)
  const [expelling, setExpelling] = useState(false)
  const [listing, setListing] = useState(false)
  const dragRef = useRef(drag)
  const latest = useRef({ items, selected })
  latest.current = { items, selected }

  const update = (d: Drag | null) => {
    dragRef.current = d
    setDrag(d)
  }

  // 拖曳中的物品落點；回傳 null 表示放開後不變
  const resolve = (d: Drag) => {
    const list = latest.current.items
    const item = list.find((i) => i.uid === d.uid)!
    const g = grid.current!.getBoundingClientRect()
    const s = shelf.current!.getBoundingClientRect()
    const inside = (r: DOMRect) => d.x >= r.left && d.x < r.right && d.y >= r.top && d.y < r.bottom
    if (inside(g)) {
      const x = Math.floor(((d.x - g.left) / g.width) * SIZE)
      const y = Math.floor(((d.y - g.top) / g.height) * SIZE)
      const moved: Item = { ...item, rot: d.rot, pos: { x: x - d.grab.x, y: y - d.grab.y } }
      const target = mergeTarget(list, item, occupied(moved), { x, y })
      if (target) return { items: merge(list, item, target), cells: occupied(target), ok: true, uid: target.uid, merged: true }
      const placed = place(list, open, moved)
      return { items: placed?.items ?? null, cells: occupied(moved), ok: !!placed, uid: d.uid, displaced: placed?.displaced }
    }
    if (inside(s)) {
      // 游標離可合成的貨架物品夠近即合成
      const near = (uid: number) =>
        [...shelf.current!.querySelectorAll(`i[data-uid="${uid}"]`)].some((el) => {
          const r = el.getBoundingClientRect()
          return Math.hypot(Math.max(r.left - d.x, 0, d.x - r.right), Math.max(r.top - d.y, 0, d.y - r.bottom)) <= MERGE_REACH
        })
      const target = list.find((i) => !i.pos && canMerge(item, i) && near(i.uid))
      if (target) return { items: merge(list, item, target), cells: [], ok: true, uid: target.uid, merged: true }
      const moved: Item = { ...item, rot: d.rot, pos: null }
      return { items: list.map((i) => (i.uid === d.uid ? moved : i)), cells: [], ok: true, uid: d.uid }
    }
    return null
  }

  const turn = () => {
    const d = dragRef.current
    if (d) {
      const item = latest.current.items.find((i) => i.uid === d.uid)!
      const bottom = Math.max(...shapeCells(item.kind, d.rot).map((c) => c.y))
      sfx('rotate')
      update({ ...d, moved: true, rot: (d.rot + 1) % 4, grab: { x: bottom - d.grab.y, y: d.grab.x } })
    } else if (latest.current.selected !== null) {
      sfx('rotate')
      onChange(rotate(latest.current.items, open, latest.current.selected))
    }
  }

  const press = (e: ReactPointerEvent<HTMLElement>) => {
    pointer.current = e.pointerType
    if (e.button !== 0 || dragRef.current) return
    setMerged(null)
    setListing(false)
    const { uid, dx, dy } = e.currentTarget.dataset
    const item = items.find((i) => i.uid === Number(uid))!
    if (expelling) {
      if (!canExpel(shop, item)) return
      setExpelling(false)
      setSelected(null)
      sfx('expel')
      onExpel(item.uid)
      return
    }
    update({ uid: item.uid, rot: item.rot, grab: { x: Number(dx), y: Number(dy) }, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, moved: false })
  }

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = dragRef.current
      if (d) update({ ...d, x: e.clientX, y: e.clientY, moved: d.moved || Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 8 })
    }
    const up = (e: PointerEvent) => {
      const d = dragRef.current
      if (!d || e.button !== 0) return
      update(null)
      if (d.moved) {
        const result = resolve(d)
        if (result?.items) {
          onChange(result.items)
          setSelected(result.uid)
          sfx('merged' in result ? 'merge' : 'place')
          if ('merged' in result) setMerged(result.uid)
        }
      } else if (latest.current.selected === d.uid) {
        sfx('rotate')
        onChange(rotate(latest.current.items, open, d.uid))
      } else {
        setSelected(d.uid)
      }
    }
    const cancel = () => update(null)
    const key = (e: KeyboardEvent) => {
      if (locked) return
      if (e.code === 'KeyR' && !e.repeat) turn()
      else if (e.key === 'Enter') onStart()
      else return
      e.preventDefault()
    }
    const menu = (e: MouseEvent) => {
      e.preventDefault()
      if (locked || expelling || pointer.current !== 'mouse') return
      if (dragRef.current) return turn()
      const uid = Number((e.target as HTMLElement).dataset.uid)
      if (!uid) return
      setSelected(uid)
      sfx('rotate')
      onChange(rotate(latest.current.items, open, uid))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', key)
    window.addEventListener('contextmenu', menu)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('keydown', key)
      window.removeEventListener('contextmenu', menu)
    }
  })

  const dragging = drag?.moved ? drag : null
  const preview = dragging && grid.current ? resolve(dragging) : null
  const cell = grid.current ? grid.current.clientWidth / SIZE : 0
  const displaced = preview && 'displaced' in preview ? preview.displaced : undefined
  const picked = items.find((i) => i.uid === selected)
  // 目前拖曳或選取的物品可合成的對象
  const focus = dragging ? items.find((i) => i.uid === dragging.uid) : picked
  const partners = focus && !expelling ? items.filter((i) => canMerge(focus, i)).map((i) => i.uid) : []
  const fusion = (item: Item) => (!partners.length || item.uid === focus!.uid ? '' : partners.includes(item.uid) ? 'partner' : 'dimmed')
  const className = (item: Item) =>
    `${fusion(item)} ${dragging?.uid === item.uid ? 'lifted' : selected === item.uid ? 'selected' : ''} ${merged === item.uid ? 'merged' : ''} ${displaced?.includes(item.uid) ? 'displaced' : ''} ${expelling && canExpel(shop, item) ? 'target' : ''}`

  const rerollNote = shop.endless
    ? '不限次數'
    : shop.rerolls < FREE_REROLLS
      ? `免費 ${FREE_REROLLS - shop.rerolls}`
      : `銅錢 ${rerollCost(shop, wave)}`

  return (
    <main className="app battle shop">
      <header className="stats">
        <span>波次 {wave}{!shop.endless && `/${waves}`}</span>
        <h1>兵器鋪</h1>
        <span>銅錢 {coin}</span>
      </header>

      <div className="box" ref={grid}>
        {Array.from({ length: SIZE * SIZE }, (_, i) => {
          const target = preview?.cells.some((c) => c.x >= 0 && c.x < SIZE && cellKey(c.x, c.y) === i)
          const state = target ? (preview!.ok ? 'ok' : 'bad') : ''
          const x = i % SIZE
          const y = Math.floor(i / SIZE)
          const next = unlocks > 0 && canUnlock(open, x, y)
          return (
            <b
              key={i}
              className={`${open.has(i) ? 'open' : ''} ${next ? 'next' : ''} ${unsealed === i ? 'unsealed' : ''} ${state}`}
              onClick={next ? () => {
                setUnsealed(i)
                sfx('unlock')
                onUnlock(x, y)
              } : undefined}
            >
              {open.has(i) ? '' : '＋'}
            </b>
          )
        })}
        {items.filter((i) => i.pos).map((item) => (
          <Shape key={`${item.uid}-${item.tier}`} item={item} className={className(item)} onPointerDown={press} style={{ '--px': item.pos!.x, '--py': item.pos!.y } as CSSProperties} />
        ))}
      </div>

      <div className="title">
        <h2>今日貨架</h2>
        <button className={listing ? 'on' : ''} onClick={() => setListing(!listing)}>已逐出 {shop.expelled.length}</button>
        <button onClick={onDetail}>查看詳情</button>
        <SoundToggle />
      </div>
      <div key={restock} className="shelf" ref={shelf}>
        {items.filter((i) => !i.pos).map((item) => (
          <Shape key={`${item.uid}-${item.tier}`} item={item} className={className(item)} onPointerDown={press} />
        ))}
      </div>

      <div className="detail">
        {listing ? (
          shop.expelled.length ? (
            <ul className="expelled">
              {shop.expelled.map((k) => <li key={k}><ItemIcon kind={k} />{ITEMS[k].name}</li>)}
            </ul>
          ) : <p>尚未逐出任何物品</p>
        ) : expelling ? <p>點選要逐出的物品，本局不再出現（行囊內已有的保留）</p> : picked ? <ItemInfo kind={picked.kind} tier={picked.tier} /> : <p>點選兵器查看說明</p>}
      </div>

      <div className="actions">
        <button
          className={expelling ? 'on' : ''}
          onClick={() => {
            setSelected(null)
            setListing(false)
            setExpelling(!expelling)
          }}
          disabled={expelsLeft(shop) <= 0}
        >
          {expelling ? '取消逐出' : '逐出兵器'}<small>餘 {expelsLeft(shop)}</small>
        </button>
        <button
          onClick={() => {
            setRestock((n) => n + 1)
            sfx('coin')
            onReroll()
          }}
          disabled={!canReroll(coin, shop, wave)}
        >
          換一批貨<small>{rerollNote}</small>
        </button>
      </div>

      <button className="primary" onClick={onStart} disabled={unlocks > 0}>
        {unlocks > 0 ? `尚需啟封 ${unlocks} 格` : '擊鼓迎敵'}
      </button>

      {dragging && (
        <Shape
          item={{ ...items.find((i) => i.uid === dragging.uid)!, rot: dragging.rot }}
          className="ghost"
          style={{ '--cell': `${cell}px`, left: dragging.x - (dragging.grab.x + 0.5) * cell, top: dragging.y - (dragging.grab.y + 0.5) * cell } as CSSProperties}
        />
      )}
    </main>
  )
}
