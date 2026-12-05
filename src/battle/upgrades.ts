import { CITY_HP } from './data'
import type { Game } from './sim'

export const UPGRADES = {
  damage: { name: '鍛兵', value: 5, text: (v: number) => `傷害 +${v}%` },
  reload: { name: '疾手', value: 3, text: (v: number) => `裝填時間 −${v}%` },
  city: { name: '固垣', value: 8, text: (v: number) => `城防上限與回復 +${v}%` },
  coin: { name: '生財', value: 5, text: (v: number) => `銅錢 +${v}%` },
}

export type UpgradeId = keyof typeof UPGRADES
export type Upgrades = Record<UpgradeId, number>

export const MAX_UPGRADE = 5

export const newUpgrades = (): Upgrades => ({ damage: 0, reload: 0, city: 0, coin: 0 })

export const upgradeCost = (level: number) => 20 + level * 10

export const upgradeBonus = (g: Game, id: UpgradeId) => (g.upgrades[id] * UPGRADES[id].value) / 100

export const spentOnUpgrades = (upgrades: Upgrades) =>
  Object.values(upgrades).reduce((sum, level) => sum + Array.from({ length: level }, (_, i) => upgradeCost(i)).reduce((a, b) => a + b, 0), 0)

const cityGain = (level: number) => (level * CITY_HP * UPGRADES.city.value) / 100

export function buyUpgrade(g: Game, id: UpgradeId) {
  const level = g.upgrades[id]
  if (g.phase !== 'ready' || level >= MAX_UPGRADE || g.coin < upgradeCost(level)) return
  g.coin -= upgradeCost(level)
  g.upgrades[id]++
  if (id === 'city') {
    const gain = cityGain(1)
    const repaid = Math.min(gain, g.cityDebt)
    g.cityDebt -= repaid
    g.cityMax += gain
    g.cityHp += gain - repaid
  }
}

export function resetUpgrades(g: Game) {
  if (g.phase !== 'ready') return
  g.coin += spentOnUpgrades(g.upgrades)
  const gain = cityGain(g.upgrades.city)
  // 退款後城防至少留 1，不足的部分記帳，避免重置再買變成回血
  const hp = g.cityHp - gain
  g.cityMax -= gain
  g.cityHp = Math.max(1, hp)
  g.cityDebt += g.cityHp - hp
  g.upgrades = newUpgrades()
}
