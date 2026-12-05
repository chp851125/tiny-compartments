import { ITEMS } from '../bag/bag'
import { CITY_HP } from './data'
import type { Tag, WeaponDef } from './data'
import type { Game } from './sim'
import { upgradeBonus } from './upgrades'

export const ROMAN = ['I', 'II', 'III']
export const TRAIT_REROLLS = 3
export const CRIT_MULTIPLIER = 1.5
const TIER_ODDS = [0.65, 0.27, 0.08]

type General = { name: string; values: number[]; text: (v: number) => string }
type Special = { name: string; tag: Tag; text: string }

export const GENERAL = {
  damage: { name: '勁力', values: [8, 14, 22], text: (v) => `傷害 +${v}%` },
  reload: { name: '快手', values: [6, 10, 15], text: (v) => `裝填時間 −${v}%` },
  crit: { name: '鷹眼', values: [5, 8, 12], text: (v) => `暴擊率 +${v}%` },
  city: { name: '固城', values: [8, 12, 18], text: (v) => `城防上限與回復 +${v}%` },
  coin: { name: '聚寶', values: [10, 15, 25], text: (v) => `銅錢 +${v}%` },
} satisfies Record<string, General>

export const SPECIAL = {
  volley: { name: '連珠', tag: '普通', text: '普通兵器多射 1 發' },
  pierce: { name: '破甲', tag: '普通', text: '普通兵器傷害 +30%' },
  wide: { name: '擴爆', tag: '範圍', text: '爆炸半徑 +35%' },
  ember: { name: '餘燼', tag: '範圍', text: '爆炸後留下火地' },
} satisfies Record<string, Special>

type GeneralId = keyof typeof GENERAL
export type SpecialId = keyof typeof SPECIAL
export type Trait = { id: GeneralId; tier: number } | { id: SpecialId }

export const isGeneral = (t: Trait): t is { id: GeneralId; tier: number } => t.id in GENERAL

export const expNeeded = (level: number) => 15 + level * 8

const has = (g: Game, id: SpecialId) => g.traits.some((t) => t.id === id)

const values = (g: Game, id: GeneralId) =>
  g.traits.flatMap((t) => (isGeneral(t) && t.id === id ? [GENERAL[id].values[t.tier] / 100] : []))

const total = (g: Game, id: GeneralId) => values(g, id).reduce((a, b) => a + b, 0)

export const coinBonus = (g: Game) => total(g, 'coin') + upgradeBonus(g, 'coin')
export const critChance = (g: Game) => total(g, 'crit')
export const reloadTime = (g: Game, w: WeaponDef) =>
  values(g, 'reload').reduce((r, v) => r * (1 - v), w.reload * (1 - upgradeBonus(g, 'reload')))
export const shotCount = (g: Game, w: WeaponDef) => (w.tag === '普通' && has(g, 'volley') ? 2 : 1)
export const leavesFire = (g: Game, w: WeaponDef) => w.tag === '範圍' && has(g, 'ember')

export function boosted(g: Game, w: WeaponDef): WeaponDef {
  const bonus = 1 + total(g, 'damage') + upgradeBonus(g, 'damage') + (w.tag === '普通' && has(g, 'pierce') ? 0.3 : 0)
  return { ...w, attack: w.attack * bonus, blast: w.blast && w.blast * (has(g, 'wide') ? 1.35 : 1) }
}

function roll(g: Game): Trait[] {
  const tags = new Set(g.items.filter((i) => i.pos).map((i) => ITEMS[i.kind].tag))
  const pool: (GeneralId | SpecialId)[] = [
    ...(Object.keys(GENERAL) as GeneralId[]),
    ...(Object.keys(SPECIAL) as SpecialId[]).filter((id) => tags.has(SPECIAL[id].tag) && !has(g, id)),
  ]
  return Array.from({ length: 3 }, (): Trait => {
    const [id] = pool.splice(Math.floor(Math.random() * pool.length), 1)
    if (!(id in GENERAL)) return { id: id as SpecialId }
    let r = Math.random()
    const tier = TIER_ODDS.findIndex((odds) => (r -= odds) < 0)
    return { id: id as GeneralId, tier: Math.max(0, tier) }
  })
}

export function levelUp(g: Game) {
  if (g.offer || g.phase === 'won' || g.phase === 'lost' || g.exp < expNeeded(g.level)) return
  g.exp -= expNeeded(g.level)
  g.level++
  g.offer = roll(g)
}

export function pickTrait(g: Game, index: number) {
  const trait = g.offer?.[index]
  if (!trait) return
  g.traits.push(trait)
  if (isGeneral(trait) && trait.id === 'city') {
    const gain = Math.round((CITY_HP * GENERAL.city.values[trait.tier]) / 100)
    g.cityMax += gain
    g.cityHp += gain
  }
  g.offer = null
  levelUp(g)
}

export function rerollTraits(g: Game) {
  if (!g.offer || g.traitRerolls <= 0) return
  g.traitRerolls--
  g.offer = roll(g)
}
