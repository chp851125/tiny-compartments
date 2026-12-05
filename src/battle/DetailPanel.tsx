import { useState } from 'react'
import { ITEMS } from '../bag/bag'
import type { Item, ItemKind } from '../bag/bag'
import ItemIcon from '../bag/ItemIcon'
import ItemInfo from '../bag/ItemInfo'
import { describe } from './TraitPicker'
import type { Trait } from './traits'

type Props = { items?: Item[]; traits?: Trait[]; onClose: () => void }

const TABS = ['持有兵器', '已選特性', '兵器庫'] as const

// 未傳入 items（主畫面）時只顯示兵器庫
export default function DetailPanel({ items, traits = [], onClose }: Props) {
  const [tab, setTab] = useState<(typeof TABS)[number]>(items ? '持有兵器' : '兵器庫')
  const held = items?.filter((i) => i.pos) ?? []
  const entry = (kind: ItemKind, key: string | number, tier?: number) => (
    <li key={key} className={tier === undefined ? '' : `tier${tier}`}>
      <ItemIcon kind={kind} />
      <ItemInfo kind={kind} tier={tier} />
    </li>
  )
  return (
    <div className="battle panel">
      <nav>
        {items && TABS.map((t) => <button key={t} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}
        <button onClick={onClose}>關閉</button>
      </nav>
      {tab === '持有兵器' && <ul>{held.map((i) => entry(i.kind, i.uid, i.tier))}</ul>}
      {tab === '已選特性' && (
        <ul>
          {traits.length === 0 && <li>尚未習得特性</li>}
          {traits.map((t, i) => {
            const { name, text, badge } = describe(t)
            return <li key={i}><b>{name}　{badge}</b><span>{text}</span></li>
          })}
        </ul>
      )}
      {tab === '兵器庫' && <ul>{(Object.keys(ITEMS) as ItemKind[]).map((k) => entry(k, k))}</ul>}
    </div>
  )
}
