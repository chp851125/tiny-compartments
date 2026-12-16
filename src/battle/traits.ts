import { ITEMS, auxTotal, equipped } from '../bag/bag'
import { sfx } from '../audio'
import { CITY_HP } from './data'
import type { Tag, WeaponDef } from './data'
import type { Game } from './sim'

export const ROMAN = ['I', 'II', 'III']
export const TRAIT_REROLLS = 5
export const CRIT_MULTIPLIER = 1.5
// 尋常模式修為上限；滿級後經驗化為銅錢
export const LEVEL_CAP = 40
const TIER_ODDS = [0.65, 0.27, 0.08]
// 每個選項抽到專屬特性的機率
const SPECIAL_ODDS = 0.08

// 滿級後經驗化為銅錢的比例
const EXP_COIN = 0.25
// 擊退距離加成上限
const KNOCK_CAP = 0.5

// tag：持有該類兵器才會出現；weight：出現權重（預設 1）
type General = { name: string; values: number[]; text: (v: number) => string; tag?: Tag; weight?: number }
type Special = { name: string; tag: Tag; text: string }

export const GENERAL = {
  damage: { name: '勁力', values: [5, 8, 12], text: (v) => `全兵器傷害 +${v}%`, weight: 0.4 },
  dmgNormal: { name: '精鍛', values: [8, 14, 22], text: (v) => `普通兵器傷害 +${v}%`, tag: '普通' },
  dmgBlast: { name: '轟裂', values: [8, 14, 22], text: (v) => `範圍兵器傷害 +${v}%`, tag: '範圍' },
  dmgLine: { name: '破空', values: [8, 14, 22], text: (v) => `穿透兵器傷害 +${v}%`, tag: '穿透' },
  dmgSummon: { name: '御械', values: [8, 14, 22], text: (v) => `召喚兵器傷害 +${v}%`, tag: '召喚' },
  reload: { name: '快手', values: [6, 10, 15], text: (v) => `裝填時間 −${v}%` },
  crit: { name: '鷹眼', values: [5, 8, 12], text: (v) => `暴擊率 +${v}%` },
  city: { name: '固城', values: [8, 12, 18], text: (v) => `城防上限與回復 +${v}%` },
  coin: { name: '聚寶', values: [10, 15, 25], text: (v) => `銅錢 +${v}%` },
  range: { name: '遠目', values: [8, 12, 18], text: (v) => `射程 +${v}%` },
  knock: { name: '沉勁', values: [4, 7, 10], text: (v) => `擊退距離 +${v}%` },
} satisfies Record<string, General>

export const SPECIAL = {
  volley: { name: '連珠', tag: '普通', text: '普通兵器多射 1 發' },
  pierce: { name: '破甲', tag: '普通', text: '普通兵器傷害 +30%' },
  wide: { name: '擴爆', tag: '範圍', text: '爆炸半徑 +35%' },
  ember: { name: '餘燼', tag: '範圍', text: '爆炸後留下火地' },
  lance: { name: '貫日', tag: '穿透', text: '穿透兵器傷害 +30%' },
  twin: { name: '雙矢', tag: '穿透', text: '穿透兵器多射 1 發' },
  spirit: { name: '增靈', tag: '召喚', text: '召喚兵器多出擊 1 次' },
  rally: { name: '催陣', tag: '召喚', text: '召喚兵器裝填時間 −20%' },
} satisfies Record<string, Special>

type GeneralId = keyof typeof GENERAL
export type SpecialId = keyof typeof SPECIAL
export type Trait = { id: GeneralId; tier: number } | { id: SpecialId }

export const isGeneral = (t: Trait): t is { id: GeneralId; tier: number } => t.id in GENERAL

export const expNeeded = (level: number) => 15 + level * 8

const has = (g: Game, id: SpecialId) => g.traits.some((t) => t.id === id)

const values = (g: Pick<Game, 'traits'>, id: GeneralId) =>
  g.traits.flatMap((t) => (isGeneral(t) && t.id === id ? [GENERAL[id].values[t.tier] / 100] : []))

const total = (g: Game, id: GeneralId) => values(g, id).reduce((a, b) => a + b, 0)

const TAG_DAMAGE: Record<Tag, GeneralId> = { 普通: 'dmgNormal', 範圍: 'dmgBlast', 穿透: 'dmgLine', 召喚: 'dmgSummon' }
const knockBonus = (g: Game) => Math.min(KNOCK_CAP, total(g, 'knock'))

const hasFor = (g: Game, w: WeaponDef, ids: Partial<Record<Tag, SpecialId>>) => {
  const id = ids[w.tag]
  return !!id && has(g, id)
}

export const reach = (g: Game) => 1 + total(g, 'range')
export const coinBonus = (g: Game) => total(g, 'coin') + auxTotal(g.items, 'coin')
export const critChance = (g: Game) => total(g, 'crit') + auxTotal(g.items, 'crit')
export const critMultiplier = (g: Game) => CRIT_MULTIPLIER + auxTotal(g.items, 'critDamage')
export const reloadTime = (g: Game, w: WeaponDef) =>
  values(g, 'reload').reduce((r, v) => r * (1 - v), w.reload * (hasFor(g, w, { 召喚: 'rally' }) ? 0.8 : 1))
export const shotCount = (g: Game, w: WeaponDef) => (hasFor(g, w, { 普通: 'volley', 穿透: 'twin', 召喚: 'spirit' }) ? 2 : 1)
export const leavesFire = (g: Game, w: WeaponDef) => w.tag === '範圍' && has(g, 'ember')

export function boosted(g: Game, w: WeaponDef): WeaponDef {
  const special = hasFor(g, w, { 普通: 'pierce', 穿透: 'lance' }) ? 0.3 : 0
  const bonus = 1 + total(g, 'damage') + total(g, TAG_DAMAGE[w.tag]) + auxTotal(g.items, 'damage') + special
  return {
    ...w,
    attack: w.attack * bonus,
    blast: w.blast && w.blast * (has(g, 'wide') ? 1.35 : 1),
    knock: w.knock && w.knock * (1 + knockBonus(g)),
    reach: reach(g),
  }
}

function roll(g: Game): Trait[] {
  const tags = new Set(g.items.filter((i) => i.pos).map((i) => ITEMS[i.kind].tag))
  const weapons = equipped(g.items)
  // 射程與擊退特性只在有用得上的兵器時出現
  const useless: Partial<Record<GeneralId, boolean>> = {
    range: weapons.every((w) => w.range === '遠'),
    knock: !weapons.some((w) => w.knock) || total(g, 'knock') >= KNOCK_CAP,
  }
  const meta = (id: GeneralId): General => GENERAL[id]
  const generals = (Object.keys(GENERAL) as GeneralId[]).filter((id) => !useless[id] && (!meta(id).tag || tags.has(meta(id).tag!)))
  const specials = (Object.keys(SPECIAL) as SpecialId[]).filter((id) => tags.has(SPECIAL[id].tag as Tag) && !has(g, id))
  const draw = <T,>(pool: T[]) => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
  const drawGeneral = () => {
    let r = Math.random() * generals.reduce((sum, id) => sum + (meta(id).weight ?? 1), 0)
    const i = generals.findIndex((id) => (r -= meta(id).weight ?? 1) < 0)
    return generals.splice(Math.max(0, i), 1)[0]
  }
  return Array.from({ length: 3 }, (): Trait => {
    if (specials.length && Math.random() < SPECIAL_ODDS) return { id: draw(specials) }
    const id = drawGeneral()
    let r = Math.random()
    const tier = TIER_ODDS.findIndex((odds) => (r -= odds) < 0)
    return { id, tier: Math.max(0, tier) }
  })
}

// 已選特性加總；裝填時間為連乘
export function traitTotals(g: Pick<Game, 'traits'>) {
  return (Object.keys(GENERAL) as GeneralId[]).flatMap((id) => {
    const list = values(g, id)
    if (!list.length) return []
    const plain = list.reduce((a, b) => a + b, 0)
    const sum = id === 'reload' ? 1 - list.reduce((r, v) => r * (1 - v), 1) : id === 'knock' ? Math.min(KNOCK_CAP, plain) : plain
    return [GENERAL[id].text(Math.round(sum * 100))]
  })
}

export const maxed = (g: Game) => !g.shop.endless && g.level >= LEVEL_CAP

export function levelUp(g: Game) {
  if (maxed(g)) {
    g.coinPart += g.exp * EXP_COIN
    const whole = Math.floor(g.coinPart + 1e-6)
    g.coin += whole
    g.coinPart -= whole
    g.exp = 0
  }
  if (g.offer || g.phase === 'won' || g.phase === 'lost' || g.phase === 'ended' || maxed(g) || g.exp < expNeeded(g.level)) return
  g.exp -= expNeeded(g.level)
  g.level++
  g.offer = roll(g)
  sfx('level')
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
  if (!g.offer || (!g.shop.endless && g.traitRerolls <= 0)) return
  if (!g.shop.endless) g.traitRerolls--
  g.offer = roll(g)
}
