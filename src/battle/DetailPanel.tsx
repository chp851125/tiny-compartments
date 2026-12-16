import { useState } from 'react'
import type { CSSProperties } from 'react'
import { ITEMS, SIZE } from '../bag/bag'
import type { Item, ItemKind } from '../bag/bag'
import ItemIcon from '../bag/ItemIcon'
import ItemInfo, { TagTable } from '../bag/ItemInfo'
import Shape from '../bag/Shape'
import { describe } from './TraitPicker'
import { isGeneral, traitTotals } from './traits'
import type { Trait } from './traits'

type Props = { items?: Item[]; open?: Set<number>; traits?: Trait[]; onClose: () => void; onEnd?: () => void }

const TABS = ['持有兵器', '已選特性', '兵器分類', '兵器庫'] as const

// 未傳入 items（主畫面）時只顯示兵器分類與兵器庫
export default function DetailPanel({ items, open, traits = [], onClose, onEnd }: Props) {
  const [tab, setTab] = useState<(typeof TABS)[number]>(items ? '持有兵器' : '兵器庫')
  const [confirm, setConfirm] = useState(false)
  const held = items?.filter((i) => i.pos) ?? []
  const entry = (kind: ItemKind, key: string | number, tier?: number) => (
    <li key={key} className={tier === undefined ? '' : `tier${tier}`}>
      <ItemIcon kind={kind} />
      <ItemInfo kind={kind} tier={tier} />
    </li>
  )
  const specials = traits.filter((t) => !isGeneral(t)).map((t) => describe(t).name)
  return (
    <div className="battle panel">
      <nav>
        {TABS.slice(items ? 0 : 2).map((t) => <button key={t} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}
        <button onClick={onClose}>關閉</button>
      </nav>
      {tab === '持有兵器' && (
        <>
          <div className="box bag">
            {Array.from({ length: SIZE * SIZE }, (_, i) => <b key={i} className={open?.has(i) ? 'open' : ''} />)}
            {held.map((i) => <Shape key={i.uid} item={i} style={{ '--px': i.pos!.x, '--py': i.pos!.y } as CSSProperties} />)}
          </div>
          <ul>{held.map((i) => entry(i.kind, i.uid, i.tier))}</ul>
        </>
      )}
      {tab === '已選特性' && (
        <ul>
          {traits.length === 0 && <li>尚未習得特性</li>}
          {traits.length > 0 && (
            <li className="total">
              <b>特性總和</b>
              {traitTotals({ traits }).map((t) => <span key={t}>{t}</span>)}
              {specials.length > 0 && <span>專屬：{specials.join('、')}</span>}
            </li>
          )}
          {traits.map((t, i) => {
            const { name, text, badge } = describe(t)
            return <li key={i}><b>{name}　{badge}</b><span>{text}</span></li>
          })}
        </ul>
      )}
      {tab === '兵器分類' && <article><TagTable /></article>}
      {tab === '兵器庫' &&<ul>{(Object.keys(ITEMS) as ItemKind[]).map((k) => entry(k, k))}</ul>}
      {onEnd && (
        <footer>
          {confirm ? (
            <>
              <button className="primary" onClick={onEnd}>確定結算</button>
              <button onClick={() => setConfirm(false)}>取消</button>
            </>
          ) : (
            <button onClick={() => setConfirm(true)}>結束本局並結算</button>
          )}
        </footer>
      )}
    </div>
  )
}
