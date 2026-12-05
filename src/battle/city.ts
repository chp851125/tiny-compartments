import type { Game } from './sim'

// 增減城防上限；扣減時城防至少留 1，不足的部分記帳，避免卸下再裝回變成回血
export function shiftCity(g: Game, amount: number) {
  if (amount >= 0) {
    const repaid = Math.min(amount, g.cityDebt)
    g.cityDebt -= repaid
    g.cityMax += amount
    g.cityHp += amount - repaid
    return
  }
  const hp = g.cityHp + amount
  g.cityMax += amount
  g.cityHp = Math.max(1, hp)
  g.cityDebt += g.cityHp - hp
}
