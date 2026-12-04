import { equipped, initialOpen, stock } from '../bag/bag'
import type { Item } from '../bag/bag'
import { CITY_HP, ENEMIES, FIELD, RANGE, WAVE_COUNT, waveQueue } from './data'
import type { EnemyKind, WeaponDef } from './data'

export type Enemy = {
  id: number
  kind: EnemyKind
  x: number
  y: number
  hp: number
  maxHp: number
  cooldown: number
  hit: number
}

export type Shot = { id: number; weapon: WeaponDef; x: number; y: number; targetId: number; tx: number; ty: number }

export type Blast = { id: number; x: number; y: number; radius: number; age: number }

export type Phase = 'ready' | 'fighting' | 'won' | 'lost'

export type Game = {
  phase: Phase
  wave: number
  cityHp: number
  exp: number
  coin: number
  queue: EnemyKind[]
  spawnIn: number
  items: Item[]
  open: Set<number>
  weapons: WeaponDef[]
  reloads: number[]
  enemies: Enemy[]
  shots: Shot[]
  blasts: Blast[]
  nextId: number
}

const ORIGIN = { x: FIELD.width / 2, y: FIELD.wallY + 60 }
const SHOT_SPEED = 520
const ATTACK_INTERVAL = 1.2

export function newGame(): Game {
  let uid = 1
  const nextId = () => uid++
  // 開局藥匣內附一件袖箭匣
  const starter: Item = { uid: nextId(), kind: 'sleeve', tier: 0, rot: 0, pos: { x: 3, y: 2 } }
  const items = [starter, ...stock(nextId)]
  return {
    phase: 'ready',
    wave: 1,
    cityHp: CITY_HP,
    exp: 0,
    coin: 0,
    queue: [],
    spawnIn: 0,
    items,
    open: initialOpen(),
    weapons: [],
    reloads: [],
    enemies: [],
    shots: [],
    blasts: [],
    nextId: uid,
  }
}

export function startWave(g: Game) {
  if (g.phase !== 'ready') return
  g.phase = 'fighting'
  g.queue = waveQueue(g.wave)
  g.spawnIn = 0
  g.items = g.items.filter((i) => i.pos)
  g.weapons = equipped(g.items)
  g.reloads = g.weapons.map(() => 0)
}

function spawn(g: Game) {
  const kind = g.queue.shift()!
  const def = ENEMIES[kind]
  const hp = Math.round(def.hp * (1 + (g.wave - 1) * 0.12))
  g.enemies.push({
    id: g.nextId++,
    kind,
    x: 70 + Math.random() * (FIELD.width - 140),
    y: -def.radius,
    hp,
    maxHp: hp,
    cooldown: 0,
    hit: 0,
  })
}

// 射程內最靠近城牆者
function pickTarget(g: Game, weapon: WeaponDef) {
  let best: Enemy | undefined
  for (const e of g.enemies) {
    if (e.y < 0 || FIELD.wallY - e.y > RANGE[weapon.range]) continue
    if (!best || e.y > best.y) best = e
  }
  return best
}

function damage(g: Game, e: Enemy, amount: number) {
  if (e.hp <= 0) return
  e.hp -= amount
  e.hit = 0.12
  if (e.hp <= 0) {
    g.exp += ENEMIES[e.kind].exp
    g.coin += ENEMIES[e.kind].coin
  }
}

function land(g: Game, s: Shot) {
  const { blast, attack } = s.weapon
  if (blast) {
    g.blasts.push({ id: g.nextId++, x: s.tx, y: s.ty, radius: blast, age: 0 })
    for (const e of g.enemies) {
      if (Math.hypot(e.x - s.tx, e.y - s.ty) <= blast + ENEMIES[e.kind].radius) damage(g, e, attack)
    }
    return
  }
  const target = g.enemies.find((e) => e.id === s.targetId)
  if (target) damage(g, target, attack)
}

export function step(g: Game, dt: number) {
  if (g.phase !== 'fighting') return

  g.spawnIn -= dt
  if (g.queue.length && g.spawnIn <= 0) {
    spawn(g)
    g.spawnIn = Math.max(1, 2.2 - g.wave * 0.1)
  }

  for (const e of g.enemies) {
    const def = ENEMIES[e.kind]
    const stopY = FIELD.wallY - def.radius
    e.hit = Math.max(0, e.hit - dt)
    if (e.y < stopY) {
      e.y = Math.min(stopY, e.y + def.speed * dt)
    } else {
      e.cooldown -= dt
      if (e.cooldown <= 0) {
        g.cityHp = Math.max(0, g.cityHp - def.damage)
        e.cooldown = ATTACK_INTERVAL
      }
    }
  }

  g.weapons.forEach((weapon, i) => {
    g.reloads[i] = Math.max(0, g.reloads[i] - dt)
    if (g.reloads[i] > 0) return
    const target = pickTarget(g, weapon)
    if (!target) return
    g.shots.push({ id: g.nextId++, weapon, ...ORIGIN, targetId: target.id, tx: target.x, ty: target.y })
    g.reloads[i] = weapon.reload
  })

  g.shots = g.shots.filter((s) => {
    const target = g.enemies.find((e) => e.id === s.targetId && e.hp > 0)
    if (target) {
      s.tx = target.x
      s.ty = target.y
    }
    const dist = Math.hypot(s.tx - s.x, s.ty - s.y)
    const move = SHOT_SPEED * dt
    if (dist <= move) {
      land(g, s)
      return false
    }
    s.x += ((s.tx - s.x) / dist) * move
    s.y += ((s.ty - s.y) / dist) * move
    return true
  })

  g.enemies = g.enemies.filter((e) => e.hp > 0)
  g.blasts = g.blasts.filter((b) => (b.age += dt) < 0.35)

  if (g.cityHp <= 0) {
    g.phase = 'lost'
  } else if (!g.queue.length && !g.enemies.length) {
    g.shots = []
    g.blasts = []
    if (g.wave >= WAVE_COUNT) g.phase = 'won'
    else {
      g.wave++
      g.phase = 'ready'
      g.items.push(...stock(() => g.nextId++))
    }
  }
}
