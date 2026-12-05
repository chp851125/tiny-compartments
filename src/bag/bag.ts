import type { WeaponDef } from '../battle/data'

export const SIZE = 9
export const TIERS = ['凡', '良', '珍', '神']
const TIER_ATTACK = [1, 1.6, 2.4, 3.5]

type ItemDef = Omit<WeaponDef, 'id'> & { shape: string }

export const ITEMS = {
  sleeve: { name: '袖箭匣', tag: '普通', shape: '##/#.', attack: 22, reload: 3.5, range: '中' },
  crossbow: { name: '連弩', tag: '普通', shape: '###/.#.', attack: 18, reload: 5, range: '中' },
  cannon: { name: '轟天炮', tag: '範圍', shape: '###/##.', attack: 18, reload: 5, range: '近', blast: 60 },
} satisfies Record<string, ItemDef>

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

export const canMerge = (a: Item, b: Item) =>
  a.uid !== b.uid && a.kind === b.kind && a.tier === b.tier && a.tier < TIERS.length - 1

export const merge = (items: Item[], from: Item, into: Item) =>
  items.filter((i) => i.uid !== from.uid).map((i) => (i.uid === into.uid ? { ...i, tier: i.tier + 1 } : i))

// 藥匣內旋轉後若放不下，試鄰近一格；都不行則維持原狀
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
  items
    .filter((i) => i.pos)
    .map((i) => {
      const { shape: _, ...def }: ItemDef = ITEMS[i.kind]
      return { ...def, id: String(i.uid), name: `${TIERS[i.tier]}・${def.name}`, attack: Math.round(def.attack * TIER_ATTACK[i.tier]) }
    })

const UNLOCK_WAVES = [2, 4, 6, 8]
const UNLOCK_POINTS = 4

export const unlocksAfter = (wave: number) => (UNLOCK_WAVES.includes(wave) ? UNLOCK_POINTS : 0)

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
export const MAX_REROLLS = 10
export const EXPELS = 2

// endless 為暢玩：換一批貨免費且不限次數
export type Shop = { rerolls: number; expelled: ItemKind[]; endless: boolean }
type Store = { items: Item[]; coin: number; shop: Shop; nextId: number }

export const newShop = (): Shop => ({ rerolls: 0, expelled: [], endless: false })

export const rerollCost = (shop: Shop) =>
  shop.endless || shop.rerolls < FREE_REROLLS ? 0 : 10 + (shop.rerolls - FREE_REROLLS) * 5

export const canReroll = (coin: number, shop: Shop) =>
  shop.endless || (shop.rerolls < MAX_REROLLS && coin >= rerollCost(shop))

export function stock(s: Store) {
  const pool = (Object.keys(ITEMS) as ItemKind[]).filter((k) => !s.shop.expelled.includes(k))
  const goods = Array.from({ length: 3 }, (): Item => ({ uid: s.nextId++, kind: pool[Math.floor(Math.random() * pool.length)], tier: 0, rot: 0, pos: null }))
  s.items = [...s.items.filter((i) => i.pos), ...goods]
}

export function reroll(s: Store) {
  if (!canReroll(s.coin, s.shop)) return
  s.coin -= rerollCost(s.shop)
  if (!s.shop.endless) s.shop.rerolls++
  stock(s)
}

export const canExpel = (shop: Shop, item: Item) => shop.expelled.length < EXPELS && !shop.expelled.includes(item.kind)

// 移除選取的物品與貨架上的同名物品
export function expel(s: Store, uid: number) {
  const item = s.items.find((i) => i.uid === uid)
  if (!item || !canExpel(s.shop, item)) return
  s.shop.expelled.push(item.kind)
  s.items = s.items.filter((i) => i.uid !== uid && (i.pos || i.kind !== item.kind))
}
