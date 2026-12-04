import type { WeaponDef } from '../battle/data'

export const SIZE = 9
export const TIERS = ['凡', '良', '珍', '神']
const TIER_ATTACK = [1, 1.6, 2.4, 3.5]

type ItemDef = Omit<WeaponDef, 'id'> & { shape: string }

export const ITEMS = {
  sleeve: { name: '袖箭匣', shape: '##/#.', attack: 22, reload: 3.5, range: '中' },
  crossbow: { name: '連弩', shape: '###/.#.', attack: 18, reload: 5, range: '中' },
  cannon: { name: '轟天炮', shape: '###/##.', attack: 18, reload: 5, range: '近', blast: 60 },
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

// 兵器鋪完成前的固定貨色
export const stock = (nextId: () => number): Item[] =>
  (['sleeve', 'crossbow', 'cannon'] as const).map((kind) => ({ uid: nextId(), kind, tier: 0, rot: 0, pos: null }))
