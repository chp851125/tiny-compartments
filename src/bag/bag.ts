import type { WeaponDef } from '../battle/data'

export const SIZE = 9
export const TIERS = ['凡', '良', '珍', '神']
export const TIER_ATTACK = [1, 1.6, 2.4, 3.5]

type Skills = Partial<Omit<WeaponDef, 'id' | 'name' | 'tag'>>
type ItemDef = Omit<WeaponDef, 'id'> & { shape: string; rare?: Skills; divine?: Skills }
// 輔助物數值依品階：凡、良、珍、神
type AuxStat = 'damage' | 'crit' | 'critDamage' | 'city' | 'repair' | 'reflect' | 'coin' | 'exp'
type AuxDef = { name: string; tag: '輔助'; shape: string; aux: Partial<Record<AuxStat, number[]>> }

// rare 於珍階、divine 於神階追加
const WEAPONS = {
  sleeve: { name: '袖箭匣', tag: '普通', shape: '##/#.', attack: 22, reload: 3.5, range: '中', count: 2, hit: 0.6, rare: { vuln: 4 } },
  crossbow: { name: '連弩', tag: '普通', shape: '###/.#.', attack: 18, reload: 5, range: '中', count: 3, hit: 0.45, rare: { critEvery: 4 } },
  shotgun: { name: '鐵骨扇', tag: '普通', shape: '###/#..', attack: 14, reload: 4, range: '近', count: 3, hit: 0.7, fan: true, knock: 16, rare: { blast: 30 } },
  repeater: { name: '機關匣弩', tag: '普通', shape: '####/.##.', attack: 20, reload: 6, range: '中', count: 5, hit: 0.35, rare: { ramp: 0.02 } },
  cannon: { name: '霹靂車', tag: '範圍', shape: '###/##.', attack: 18, reload: 5, range: '近', blast: 60, rare: { vuln: 4 }, divine: { cluster: 3 } },
  drum: { name: '震山鼓', tag: '範圍', shape: '#.#/###', attack: 16, reload: 5, range: '中', blast: 55, knock: 40, rare: { slow: 2 }, divine: { stun: 0.8 } },
  flamer: { name: '猛火油櫃', tag: '範圍', shape: '#/#/##', attack: 6, reload: 6, range: '近', mode: 'flame', blast: 45, rare: { ground: true } },
  bomb: { name: '震天雷', tag: '範圍', shape: '##/##', attack: 20, reload: 4, range: '中', blast: 55, rare: { slow: 2.5 }, divine: { stun: 1 } },
  skybow: { name: '穿雲弩', tag: '穿透', shape: '###/.#./.#.', attack: 18, reload: 6, range: '遠', mode: 'line', rare: { ricochet: true }, divine: { count: 3 } },
  longgun: { name: '破陣長矛', tag: '穿透', shape: '#####', attack: 28, reload: 8, range: '遠', mode: 'line', rare: { vuln: 4 }, divine: { burn: 3 } },
  thunder: { name: '引雷幡', tag: '穿透', shape: '####/#...', attack: 28, reload: 7, range: '遠', mode: 'beam', rare: { knock: 40 }, divine: { stun: 0.8 } },
  crow: { name: '火鴉箱', tag: '召喚', shape: '###/###', attack: 25, reload: 7, range: '遠', random: true, blast: 45, rare: { cluster: 2 } },
  puppet: { name: '機關雙弩偶', tag: '召喚', shape: '##./.##', attack: 10, reload: 4, range: '近', count: 4, hit: 0.7, rare: { blast: 30 }, divine: { vuln: 4 } },
  blade: { name: '迴旋飛刃', tag: '召喚', shape: '.#./###/.#.', attack: 8, reload: 4, range: '中', mode: 'blade', rare: { slow: 2 } },
} satisfies Record<string, ItemDef>

const AUX = {
  whetstone: { name: '磨刀石', tag: '輔助', shape: '#/#', aux: { crit: [0.1, 0.15, 0.2, 0.25] } },
  furnace: { name: '赤陽丹爐', tag: '輔助', shape: '#/#', aux: { damage: [0.1, 0.2, 0.3, 0.4], city: [-0.04, -0.08, -0.12, -0.16] } },
  scope: { name: '千里鏡', tag: '輔助', shape: '##', aux: { critDamage: [0.12, 0.18, 0.24, 0.3] } },
  bracer: { name: '護腕機括', tag: '輔助', shape: '##/#.', aux: { damage: [0.05, 0.1, 0.15, 0.2] } },
  toolbox: { name: '工匠箱', tag: '輔助', shape: '##/##', aux: { repair: [50, 75, 100, 125] } },
  barricade: { name: '拒馬', tag: '輔助', shape: '###', aux: { city: [0.2, 0.25, 0.3, 0.35], reflect: [0, 0, 0, 0.5] } },
  jade: { name: '翡翠', tag: '輔助', shape: '#', aux: { coin: [0.05, 0.1, 0.15, 0.2] } },
  scroll: { name: '兵法殘卷', tag: '輔助', shape: '#', aux: { exp: [0.1, 0.2, 0.3, 0.4] } },
} satisfies Record<string, AuxDef>

export const ITEMS = { ...WEAPONS, ...AUX }

export type ItemKind = keyof typeof ITEMS
export type Cell = { x: number; y: number }
// pos 為 null 表示在貨架上
export type Item = { uid: number; kind: ItemKind; tier: number; rot: number; pos: Cell | null }

// 開局啟封中央 3 寬 × 4 高
export const initialOpen = () =>
  new Set(Array.from({ length: 12 }, (_, i) => cellKey(3 + (i % 3), 2 + Math.floor(i / 3))))

export const cellKey = (x: number, y: number) => y * SIZE + x

export function shapeCells(kind: ItemKind, rot: number): Cell[] {
  let cells = ITEMS[kind].shape.split('/').flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [{ x, y }] : [])))
  for (let i = 0; i < rot % 4; i++) {
    const bottom = Math.max(...cells.map((c) => c.y))
    cells = cells.map((c) => ({ x: bottom - c.y, y: c.x }))
  }
  return cells
}

export const occupied = (item: Item) =>
  item.pos ? shapeCells(item.kind, item.rot).map((c) => ({ x: c.x + item.pos!.x, y: c.y + item.pos!.y })) : []

export const itemAt = (items: Item[], x: number, y: number) =>
  items.find((i) => occupied(i).some((c) => c.x === x && c.y === y))

export function canPlace(items: Item[], open: Set<number>, item: Item) {
  return occupied(item).every((c) => {
    if (c.x < 0 || c.x >= SIZE || c.y < 0 || c.y >= SIZE || !open.has(cellKey(c.x, c.y))) return false
    const other = itemAt(items, c.x, c.y)
    return !other || other.uid === item.uid
  })
}

// 拖放落點：超出啟封範圍回傳 null；壓到的其他物品移回貨架
export function place(items: Item[], open: Set<number>, item: Item) {
  const cells = occupied(item)
  if (!canPlace([], open, item)) return null
  const displaced = items.filter((i) => i.uid !== item.uid && occupied(i).some((o) => cells.some((c) => c.x === o.x && c.y === o.y))).map((i) => i.uid)
  return { items: items.map((i) => (i.uid === item.uid ? item : displaced.includes(i.uid) ? { ...i, pos: null } : i)), displaced }
}

export const canMerge = (a: Item, b: Item) =>
  a.uid !== b.uid && a.kind === b.kind && a.tier === b.tier && a.tier < TIERS.length - 1

// 落點壓到任一格可合成的物品即合成；游標所指者優先，其次重疊最多者
export function mergeTarget(items: Item[], item: Item, cells: Cell[], at: Cell) {
  const overlap = (i: Item) =>
    occupied(i).reduce((n, o) => n + (o.x === at.x && o.y === at.y ? SIZE * SIZE : cells.some((c) => c.x === o.x && c.y === o.y) ? 1 : 0), 0)
  return items.filter((i) => i.pos && canMerge(item, i) && overlap(i) > 0).sort((a, b) => overlap(b) - overlap(a))[0]
}

export const merge = (items: Item[], from: Item, into: Item) =>
  items.filter((i) => i.uid !== from.uid).map((i) => (i.uid === into.uid ? { ...i, tier: i.tier + 1 } : i))

// 行囊內旋轉後若放不下，試鄰近一格；都不行則維持原狀
export function rotate(items: Item[], open: Set<number>, uid: number) {
  const item = items.find((i) => i.uid === uid)
  if (!item) return items
  const turned = { ...item, rot: (item.rot + 1) % 4 }
  const offsets = [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1]]
  const next = !item.pos
    ? turned
    : offsets
        .map(([dx, dy]) => ({ ...turned, pos: { x: item.pos!.x + dx, y: item.pos!.y + dy } }))
        .find((i) => canPlace(items, open, i))
  return next ? items.map((i) => (i.uid === uid ? next : i)) : items
}

export const equipped = (items: Item[]): WeaponDef[] =>
  items.flatMap((i) => {
    if (!i.pos || !(i.kind in WEAPONS)) return []
    const { shape: _, rare, divine, ...def }: ItemDef = WEAPONS[i.kind as keyof typeof WEAPONS]
    const w = { ...def, ...(i.tier >= 2 ? rare : {}), ...(i.tier >= 3 ? divine : {}) }
    return [{ ...w, id: String(i.uid), name: `${TIERS[i.tier]}・${w.name}`, attack: Math.round(w.attack * TIER_ATTACK[i.tier]) }]
  })

export const auxTotal = (items: Item[], stat: AuxStat) =>
  items.reduce((sum, i) => sum + (i.pos && i.kind in AUX ? ((AUX[i.kind as keyof typeof AUX] as AuxDef).aux[stat]?.[i.tier] ?? 0) : 0), 0)

const UNLOCK_SIZE = 6
const UNLOCK_LAST = 40
// 第 40 波前共啟封 12 次（第 3、7、10、13…40 波），行囊全開
const unlockCount = (wave: number) => Math.floor((Math.min(wave, UNLOCK_LAST) * 3 + 1) / 10)

// 每次 6 格；不超過行囊剩餘格數
export const unlocksAfter = (wave: number, used: number) =>
  unlockCount(wave) > unlockCount(wave - 1) ? Math.min(UNLOCK_SIZE, SIZE * SIZE - used) : 0

// 只能啟封與已啟封格上下左右相鄰的格子
export function canUnlock(open: Set<number>, x: number, y: number) {
  if (open.has(cellKey(x, y))) return false
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
    const nx = x + dx
    return nx >= 0 && nx < SIZE && open.has(cellKey(nx, y + dy))
  })
}

export function unlock(s: { open: Set<number>; unlocks: number }, x: number, y: number) {
  if (s.unlocks <= 0 || !canUnlock(s.open, x, y)) return
  s.open.add(cellKey(x, y))
  s.unlocks--
}

export const FREE_REROLLS = 3
const EXPELS = 5
const ENDLESS_EXPELS = Object.keys(WEAPONS).length - 1

// endless 為無限模式：波次無限、換一批貨免費、可逐出（兵器總數 − 1）種
export type Shop = { rerolls: number; expelled: ItemKind[]; endless: boolean }
type Store = { items: Item[]; coin: number; shop: Shop; nextId: number; wave: number }

export const newShop = (endless = false): Shop => ({ rerolls: 0, expelled: [], endless })

export const expelsLeft = (shop: Shop) => (shop.endless ? ENDLESS_EXPELS : EXPELS) - shop.expelled.length

// 每次固定加 10；章節越後面整體加價越多（每章 +50%），壓住後期銅錢暴增
export const rerollCost = (shop: Shop, wave: number) =>
  shop.endless || shop.rerolls < FREE_REROLLS
    ? 0
    : Math.round(10 * (shop.rerolls - FREE_REROLLS + 1) * (1 + 0.5 * Math.floor((wave - 1) / 10)))

export const canReroll = (coin: number, shop: Shop, wave: number) => coin >= rerollCost(shop, wave)

// 貨架出高階的機率：良、珍、神
const SHELF_ODDS = [0.08, 0.015, 0.002]
// 各高階最早出現的波次：良、珍、神
const SHELF_WAVES = [1, 21, 41]

function shelfTier(wave: number) {
  let r = Math.random()
  return SHELF_ODDS.findIndex((odds, i) => wave >= SHELF_WAVES[i] && (r -= odds) < 0) + 1
}

const AUX_ODDS = 0.25

export function stock(s: Store) {
  const pool = (Object.keys(ITEMS) as ItemKind[]).filter((k) => !s.shop.expelled.includes(k))
  const weapons = pool.filter((k) => k in WEAPONS)
  const aux = pool.filter((k) => k in AUX)
  const pick = () => {
    const list = aux.length && (!weapons.length || Math.random() < AUX_ODDS) ? aux : weapons
    return list[Math.floor(Math.random() * list.length)]
  }
  const goods = Array.from({ length: 3 }, (): Item => ({ uid: s.nextId++, kind: pick(), tier: shelfTier(s.wave), rot: 0, pos: null }))
  s.items = [...s.items.filter((i) => i.pos), ...goods]
}

export function reroll(s: Store) {
  if (!canReroll(s.coin, s.shop, s.wave)) return
  s.coin -= rerollCost(s.shop, s.wave)
  if (!s.shop.endless) s.shop.rerolls++
  stock(s)
}

export const canExpel = (shop: Shop, item: Item) => expelsLeft(shop) > 0 && !shop.expelled.includes(item.kind)

// 本局不再出貨並清掉貨架上的同名物品；行囊內已有的保留
export function expel(s: Store, uid: number) {
  const item = s.items.find((i) => i.uid === uid)
  if (!item || !canExpel(s.shop, item)) return
  s.shop.expelled.push(item.kind)
  s.items = s.items.filter((i) => i.pos || i.kind !== item.kind)
}
