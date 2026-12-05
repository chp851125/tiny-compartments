import { equipped, initialOpen, newShop, stock, unlocksAfter } from '../bag/bag'
import type { Item, Shop } from '../bag/bag'
import { CITY_HP, ENEMIES, FIELD, RANGE, WAVE_COUNT, waveQueue } from './data'
import type { EnemyKind, WeaponDef } from './data'
import { CRIT_MULTIPLIER, TRAIT_REROLLS, boosted, coinBonus, critChance, leavesFire, levelUp, reloadTime, shotCount } from './traits'
import type { Trait } from './traits'
import { newUpgrades } from './upgrades'
import type { Upgrades } from './upgrades'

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

export type Fire = { id: number; x: number; y: number; radius: number; damage: number; age: number; tick: number }

const FIRE_LIFE = 3
const FIRE_TICK = 0.5

export type Phase = 'ready' | 'fighting' | 'won' | 'lost'

export type Game = {
  phase: Phase
  wave: number
  cityHp: number
  cityMax: number
  level: number
  exp: number
  coin: number
  coinPart: number
  traits: Trait[]
  offer: Trait[] | null
  traitRerolls: number
  queue: EnemyKind[]
  spawnIn: number
  items: Item[]
  shop: Shop
  open: Set<number>
  unlocks: number
  upgrades: Upgrades
  cityDebt: number
  weapons: WeaponDef[]
  reloads: number[]
  enemies: Enemy[]
  shots: Shot[]
  blasts: Blast[]
  fires: Fire[]
  nextId: number
}

const ORIGIN = { x: FIELD.width / 2, y: FIELD.wallY + 60 }
const SHOT_SPEED = 520
const ATTACK_INTERVAL = 1.2

export function newGame(): Game {
  // 開局藥匣內附一件袖箭匣
  const starter: Item = { uid: 1, kind: 'sleeve', tier: 0, rot: 0, pos: { x: 3, y: 2 } }
  const game: Game = {
    phase: 'ready',
    wave: 1,
    cityHp: CITY_HP,
    cityMax: CITY_HP,
    level: 0,
    exp: 0,
    coin: 0,
    coinPart: 0,
    traits: [],
    offer: null,
    traitRerolls: TRAIT_REROLLS,
    queue: [],
    spawnIn: 0,
    items: [starter],
    shop: newShop(),
    open: initialOpen(),
    unlocks: 0,
    upgrades: newUpgrades(),
    cityDebt: 0,
    weapons: [],
    reloads: [],
    enemies: [],
    shots: [],
    blasts: [],
    fires: [],
    nextId: 2,
  }
  stock(game)
  return game
}

export function startWave(g: Game) {
  if (g.phase !== 'ready' || g.unlocks > 0) return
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
function pickTarget(g: Game, weapon: WeaponDef, skip?: Enemy) {
  let best: Enemy | undefined
  for (const e of g.enemies) {
    if (e === skip || e.y < 0 || FIELD.wallY - e.y > RANGE[weapon.range]) continue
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
    g.coinPart += ENEMIES[e.kind].coin * (1 + coinBonus(g))
    const whole = Math.floor(g.coinPart + 1e-6)
    g.coin += whole
    g.coinPart -= whole
  }
}

function hitArea(g: Game, x: number, y: number, radius: number, amount: number) {
  for (const e of g.enemies) {
    if (Math.hypot(e.x - x, e.y - y) <= radius + ENEMIES[e.kind].radius) damage(g, e, amount)
  }
}

function fire(g: Game, weapon: WeaponDef, target: Enemy, offset: number) {
  const w = boosted(g, weapon)
  if (Math.random() < critChance(g)) w.attack *= CRIT_MULTIPLIER
  g.shots.push({ id: g.nextId++, weapon: w, x: ORIGIN.x + offset, y: ORIGIN.y, targetId: target.id, tx: target.x, ty: target.y })
}

function land(g: Game, s: Shot) {
  const { blast, attack } = s.weapon
  if (blast) {
    g.blasts.push({ id: g.nextId++, x: s.tx, y: s.ty, radius: blast, age: 0 })
    hitArea(g, s.tx, s.ty, blast, attack)
    if (leavesFire(g, s.weapon)) g.fires.push({ id: g.nextId++, x: s.tx, y: s.ty, radius: blast, damage: attack * 0.15, age: 0, tick: 0 })
    return
  }
  const target = g.enemies.find((e) => e.id === s.targetId)
  if (target) damage(g, target, attack)
}

export function step(g: Game, dt: number) {
  if (g.phase !== 'fighting' || g.offer) return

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
    const double = shotCount(g, weapon) > 1
    fire(g, weapon, target, double ? -14 : 0)
    if (double) fire(g, weapon, pickTarget(g, weapon, target) ?? target, 14)
    g.reloads[i] = reloadTime(g, weapon)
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

  for (const f of g.fires) {
    f.age += dt
    f.tick -= dt
    if (f.tick <= 0) {
      f.tick += FIRE_TICK
      hitArea(g, f.x, f.y, f.radius, f.damage)
    }
  }
  g.fires = g.fires.filter((f) => f.age < FIRE_LIFE)

  g.enemies = g.enemies.filter((e) => e.hp > 0)
  g.blasts = g.blasts.filter((b) => (b.age += dt) < 0.35)

  if (g.cityHp <= 0) {
    g.phase = 'lost'
  } else if (!g.queue.length && !g.enemies.length) {
    g.shots = []
    g.blasts = []
    g.fires = []
    if (g.wave >= WAVE_COUNT) g.phase = 'won'
    else {
      g.unlocks += unlocksAfter(g.wave)
      g.wave++
      g.phase = 'ready'
      stock(g)
    }
  }
  levelUp(g)
}
