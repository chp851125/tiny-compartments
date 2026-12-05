import { MAX_UPGRADE, UPGRADES, spentOnUpgrades, upgradeCost } from '../battle/upgrades'
import type { UpgradeId, Upgrades } from '../battle/upgrades'

type Props = {
  coin: number
  upgrades: Upgrades
  onBuy: (id: UpgradeId) => void
  onReset: () => void
  onClose: () => void
}

export default function UpgradePanel({ coin, upgrades, onBuy, onReset, onClose }: Props) {
  const spent = spentOnUpgrades(upgrades)
  return (
    <div className="overlay traits">
      <h2>強化　銅錢 {coin}</h2>
      {(Object.keys(UPGRADES) as UpgradeId[]).map((id) => {
        const { name, value, text } = UPGRADES[id]
        const level = upgrades[id]
        const full = level >= MAX_UPGRADE
        return (
          <button key={id} className="trait" onClick={() => onBuy(id)} disabled={full || coin < upgradeCost(level)}>
            <b>{name}　{level}/{MAX_UPGRADE} 級</b>
            <span>每級{text(value)}（現 {text(level * value).split(' ').pop()}）</span>
            <span>{full ? '已滿級' : `銅錢 ${upgradeCost(level)}`}</span>
          </button>
        )
      })}
      <div className="upgrade-actions">
        <button className="reroll" onClick={onReset} disabled={!spent}>重置（退 {spent}）</button>
        <button className="reroll" onClick={onClose}>關閉</button>
      </div>
    </div>
  )
}
