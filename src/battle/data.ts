export const FIELD = { width: 390, height: 520, wallY: 400 }

export const RANGE = { 遠: 440, 中: 290, 近: 180 }

export const CITY_HP = 1000
export const WAVE_COUNT = 100
// 每 10 波一章：第 5 波菁英、第 10 波首領
export const CHAPTER = 10

export type Tag = '普通' | '範圍' | '穿透' | '召喚'

export type WeaponDef = {
  id: string
  name: string
  tag: Tag
  attack: number
  reload: number
  range: keyof typeof RANGE
  // 未指定 mode 為追蹤彈
  mode?: 'line' | 'beam' | 'flame' | 'blade'
  count?: number
  hit?: number
  fan?: boolean
  random?: boolean
  blast?: number
  knock?: number
  vuln?: number
  slow?: number
  stun?: number
  burn?: number
  ground?: boolean
  cluster?: number
  ricochet?: boolean
  critEvery?: number
  ramp?: number
  crit?: boolean
  // 射程倍率
  reach?: number
}

export type EnemyKind = 'zombie' | 'hopper' | 'wisp' | 'priest' | 'phantom' | 'banshee' | 'ox' | 'oxGeneral' | 'zombieKing' | 'wispMother' | 'oxKing'

export type EnemyDef = {
  hp: number
  speed: number
  damage: number
  radius: number
  exp: number
  coin: number
  boss?: string
  dash?: { every: number; time: number; factor: number }
  summon?: { every: number; kind: EnemyKind; count: number }
  quake?: { every: number; stun: number }
  split?: { kind: EnemyKind; count: number }
  // daze：施法不傷城防，改使兵器裝填遲緩
  caster?: { distance: number; every: number; casts: number; daze?: number }
  // 週期虛化，期間無法被擊中
  fade?: { every: number; time: number }
  enrage?: number
  explode?: boolean
}

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  zombie: { hp: 20, speed: 26, damage: 20, radius: 20, exp: 3, coin: 2 },
  hopper: { hp: 20, speed: 20, damage: 20, radius: 20, exp: 3, coin: 2, dash: { every: 3, time: 0.35, factor: 7 } },
  wisp: { hp: 12, speed: 42, damage: 36, radius: 16, exp: 2, coin: 2, explode: true },
  // 施符次數用完才逼近城牆，避免短射程兵器永遠打不到
  priest: { hp: 26, speed: 24, damage: 25, radius: 20, exp: 5, coin: 4, caster: { distance: 240, every: 3, casts: 5 } },
  phantom: { hp: 22, speed: 28, damage: 28, radius: 20, exp: 4, coin: 3, fade: { every: 3.5, time: 1.5 } },
  banshee: { hp: 30, speed: 24, damage: 30, radius: 20, exp: 6, coin: 5, caster: { distance: 230, every: 4, casts: 3, daze: 3 } },
  ox: { hp: 60, speed: 18, damage: 45, radius: 28, exp: 8, coin: 6 },
  oxGeneral: { hp: 260, speed: 16, damage: 70, radius: 36, exp: 30, coin: 30, boss: '牛魔將', dash: { every: 5, time: 1.2, factor: 4 } },
  wispMother: { hp: 230, speed: 18, damage: 60, radius: 34, exp: 30, coin: 30, boss: '鬼火母', split: { kind: 'wisp', count: 5 } },
  zombieKing: { hp: 700, speed: 12, damage: 110, radius: 44, exp: 60, coin: 60, boss: '屍王', summon: { every: 6, kind: 'zombie', count: 2 }, enrage: 1.8 },
  oxKing: { hp: 750, speed: 12, damage: 120, radius: 46, exp: 60, coin: 60, boss: '牛魔王', dash: { every: 7, time: 1, factor: 4 }, quake: { every: 8, stun: 2 } },
}

// 兩組菁英／首領逐局輪替
export const BOSS_SETS: Record<number, EnemyKind>[] = [
  { 5: 'oxGeneral', 10: 'zombieKing' },
  { 5: 'wispMother', 10: 'oxKing' },
]

// 尋常模式限制每波數量，後期改以精銳比例與血量加壓
const MAX_QUEUE = 40

export function waveQueue(wave: number, bossSet: number, endless = false): EnemyKind[] {
  const chapter = endless ? 0 : Math.floor((wave - 1) / CHAPTER)
  const length = endless ? 6 + wave * 2 : Math.min(MAX_QUEUE, 6 + wave * 2)
  const queue = Array.from({ length }, (_, i): EnemyKind => {
    if (chapter >= 6 && i % 5 === 3) return 'ox'
    if (chapter >= 3 && i % 11 === 8) return 'priest'
    if (wave >= 8 && i % 13 === 11) return 'banshee'
    if (wave >= 3 && i % 7 === 6) return 'ox'
    if (wave >= 4 && i % 9 === 4) return 'priest'
    if (wave >= 6 && i % 8 === 5) return 'phantom'
    if (wave >= 2 && i % 3 === 2) return 'wisp'
    if (wave >= 3 && i % 4 === 1) return 'hopper'
    return 'zombie'
  })
  // 無限模式每 10 波換另一組菁英／首領
  const set = (bossSet + Math.floor((wave - 1) / CHAPTER)) % BOSS_SETS.length
  const step = ((wave - 1) % CHAPTER) + 1
  const boss = BOSS_SETS[set][step]
  if (boss) queue.splice(Math.floor(queue.length / 2), 0, boss)
  // 第 5 章起首領帶菁英同行；最終波兩位首領齊至
  if (!endless && step === CHAPTER && chapter >= 4) queue.push(BOSS_SETS[set][5])
  if (!endless && wave === WAVE_COUNT) queue.push(BOSS_SETS[(set + 1) % BOSS_SETS.length][CHAPTER])
  return queue
}
