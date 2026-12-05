import { GENERAL, ROMAN, SPECIAL, isGeneral } from './traits'
import type { Trait } from './traits'

type Props = {
  offer: Trait[]
  rerolls: number
  onPick: (index: number) => void
  onReroll: () => void
}

export function describe(t: Trait) {
  if (!isGeneral(t)) return { ...SPECIAL[t.id], badge: '專屬' }
  const def = GENERAL[t.id]
  return { name: def.name, text: def.text(def.values[t.tier]), badge: ROMAN[t.tier] }
}

export default function TraitPicker({ offer, rerolls, onPick, onReroll }: Props) {
  return (
    <div className="overlay traits">
      <h2>修為精進</h2>
      {offer.map((t, i) => {
        const { name, text, badge } = describe(t)
        return (
          <button key={`${t.id}${i}`} className={isGeneral(t) ? `trait rank${t.tier}` : 'trait special'} onClick={() => onPick(i)}>
            <b>{name}　{badge}</b>
            <span>{text}</span>
          </button>
        )
      })}
      <button className="reroll" onClick={onReroll} disabled={rerolls <= 0}>重整（{rerolls === Infinity ? '不限次' : `餘 ${rerolls}`}）</button>
    </div>
  )
}
