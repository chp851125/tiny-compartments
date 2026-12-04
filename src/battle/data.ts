export const FIELD = { width: 390, height: 520, wallY: 400 }

export const RANGE = { 遠: 440, 中: 290, 近: 180 }

export const CITY_HP = 1000
export const WAVE_COUNT = 10

export type WeaponDef = {
  id: string
  name: string
  attack: number
  reload: number
  range: keyof typeof RANGE
  blast?: number
}

// 藥匣完成前的固定配備
export const LOADOUT: WeaponDef[] = [
  { id: 'sleeve', name: '袖箭匣', attack: 22, reload: 3.5, range: '中' },
  { id: 'crossbow', name: '連弩', attack: 18, reload: 5, range: '中' },
  { id: 'cannon', name: '轟天炮', attack: 18, reload: 5, range: '近', blast: 60 },
]

export type EnemyKind = 'zombie' | 'wisp' | 'ox'

export const ENEMIES: Record<
  EnemyKind,
  { hp: number; speed: number; damage: number; radius: number; exp: number; coin: number }
> = {
  zombie: { hp: 20, speed: 26, damage: 20, radius: 20, exp: 3, coin: 2 },
  wisp: { hp: 12, speed: 42, damage: 12, radius: 16, exp: 2, coin: 2 },
  ox: { hp: 60, speed: 18, damage: 45, radius: 28, exp: 8, coin: 6 },
}

export function waveQueue(wave: number): EnemyKind[] {
  return Array.from({ length: 6 + wave * 2 }, (_, i): EnemyKind => {
    if (wave >= 3 && i % 7 === 6) return 'ox'
    if (wave >= 2 && i % 3 === 2) return 'wisp'
    return 'zombie'
  })
}
