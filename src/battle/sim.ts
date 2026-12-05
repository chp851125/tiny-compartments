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
  dashIn: number
  dashing: number
  skillIn: number
  casts: number
}

export type Hex = { id: number; x: number; y: number; age: number; damage: number }

export type Shot = { id: number; weapon: WeaponDef; x: number; y: number; targetId: number; tx: number; ty: number }

export type Blast = { id: number; x: number; y: number; radius: number; age: number }

export type Fire = { id: number; x: number; y: number; radius: number; damage: number; age: number; tick: number }

const FIRE_LIFE = 3
const FIRE_TICK = 0.5
export const HEX_LIFE = 0.6
export const SWORD_LIFE = 0.6
export const RAGE_MAX = 60
const ULT_DAMAGE = 60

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
  bossSet: number
  rage: number
  stun: number
  hexes: Hex[]
  swords: { id: number; x: number; y: number; age: number }[]
}

const ORIGIN = { x: FIELD.width / 2, y: FIELD.wallY + 60 }
const SHOT_SPEED = 520
const ATTACK_INTERVAL = 1.2

export function newGame(bossSet = 0): Game {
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
    bossSet,
    rage: 0,
    stun: 0,
    hexes: [],
    swords: [],
  }
  stock(game)
  return game
}

export function startWave(g: Game) {
  if (g.phase !== 'ready' || g.unlocks > 0) return
  g.phase = 'fighting'
  g.queue = waveQueue(g.wave, g.bossSet)
  g.stun = 0
  g.spawnIn = 0
  g.items = g.items.filter((i) => i.pos)
  g.weapons = equipped(g.items)
  g.reloads = g.weapons.map(() => 0)
}

const hpScale = (wave: number) => 1 + (wave - 1) * 0.12

function addEnemy(g: Game, kind: EnemyKind, x: number, y: number) {
  const def = ENEMIES[kind]
  const hp = Math.round(def.hp * hpScale(g.wave))
  g.enemies.push({
    id: g.nextId++,
    kind,
    x: Math.min(FIELD.width - def.radius, Math.max(def.radius, x)),
    y,
    hp,
    maxHp: hp,
    cooldown: 0,
    hit: 0,
    dashIn: def.dash?.every ?? 0,
    dashing: 0,
    skillIn: (def.summon ?? def.quake)?.every ?? 0,
    casts: def.caster?.casts ?? 0,
  })
}

function spawn(g: Game) {
  const kind = g.queue.shift()!
  const def = ENEMIES[kind]
  addEnemy(g, kind, def.boss ? FIELD.width / 2 : 70 + Math.random() * (FIELD.width - 140), -def.radius)
}

function act(g: Game, e: Enemy, dt: number) {
  const def = ENEMIES[e.kind]
  const wallStop = FIELD.wallY - def.radius
  const casting = def.caster && e.casts > 0
  const stopY = casting ? FIELD.wallY - def.caster!.distance : wallStop
  e.hit = Math.max(0, e.hit - dt)

  if (e.y >= 0 && (def.summon || def.quake)) {
    e.skillIn -= dt
    if (e.skillIn <= 0) {
      if (def.summon) {
        for (let i = 0; i < def.summon.count; i++) addEnemy(g, def.summon.kind, e.x + (i % 2 ? 60 : -60), e.y)
        e.skillIn = def.summon.every
      } else {
        g.stun = def.quake!.stun
        g.blasts.push({ id: g.nextId++, x: e.x, y: e.y, radius: 90, age: 0 })
        e.skillIn = def.quake!.every
      }
    }
  }

  if (e.y < stopY) {
    let speed = def.speed
    if (def.enrage && e.hp < e.maxHp / 2) speed *= def.enrage
    if (def.dash && e.y >= 0) {
      if (e.dashing > 0) {
        e.dashing -= dt
        speed *= def.dash.factor
      } else if ((e.dashIn -= dt) <= 0) {
        e.dashing = def.dash.time
        e.dashIn = def.dash.every
      }
    }
    e.y = Math.min(stopY, e.y + speed * dt)
    return
  }

  e.dashing = 0
  if (def.explode) {
    g.cityHp = Math.max(0, g.cityHp - def.damage)
    g.blasts.push({ id: g.nextId++, x: e.x, y: e.y, radius: 36, age: 0 })
    e.hp = 0
    return
  }
  e.cooldown -= dt
  if (e.cooldown > 0) return
  if (casting) {
    g.hexes.push({ id: g.nextId++, x: e.x, y: e.y, age: 0, damage: def.damage })
    e.casts--
    e.cooldown = def.caster!.every
  } else {
    g.cityHp = Math.max(0, g.cityHp - def.damage)
    e.cooldown = ATTACK_INTERVAL
  }
}

export const canUltimate = (g: Game) =>
  g.phase === 'fighting' && !g.offer && g.rage >= RAGE_MAX && g.enemies.some((e) => e.y >= 0 && e.hp > 0)

// 萬劍齊發：打擊場上所有敵人，絕招擊殺不蓄氣
export function ultimate(g: Game) {
  if (!canUltimate(g)) return
  g.rage = 0
  for (const e of g.enemies) {
    if (e.y < 0 || e.hp <= 0) continue
    g.swords.push({ id: g.nextId++, x: e.x, y: e.y, age: 0 })
    damage(g, e, Math.round(ULT_DAMAGE * hpScale(g.wave)), false)
  }
}

// 射程內最靠近城牆者
function pickTarget(g: Game, weapon: WeaponDef, skip?: Enemy) {
  let best: Enemy | undefined
  for (const e of g.enemies) {
    if (e === skip || e.hp <= 0 || e.y < 0 || FIELD.wallY - e.y > RANGE[weapon.range]) continue
    if (!best || e.y > best.y) best = e
  }
  return best
}

function damage(g: Game, e: Enemy, amount: number, charge = true) {
  if (e.hp <= 0) return
  e.hp -= amount
  e.hit = 0.12
  if (e.hp <= 0) {
    g.exp += ENEMIES[e.kind].exp
    if (charge) g.rage = Math.min(RAGE_MAX, g.rage + ENEMIES[e.kind].exp)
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

  for (const e of [...g.enemies]) if (e.hp > 0) act(g, e, dt)

  for (const h of g.hexes) {
    h.age += dt
    if (h.age >= HEX_LIFE) g.cityHp = Math.max(0, g.cityHp - h.damage)
  }
  g.hexes = g.hexes.filter((h) => h.age < HEX_LIFE)
  g.swords = g.swords.filter((s) => (s.age += dt) < SWORD_LIFE)

  const stunned = g.stun > 0
  g.stun = Math.max(0, g.stun - dt)
  g.weapons.forEach((weapon, i) => {
    if (stunned) return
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

  const dead = g.enemies.filter((e) => e.hp <= 0)
  g.enemies = g.enemies.filter((e) => e.hp > 0)
  for (const e of dead) {
    const split = ENEMIES[e.kind].split
    if (!split) continue
    for (let i = 0; i < split.count; i++) addEnemy(g, split.kind, e.x + (i - (split.count - 1) / 2) * 34, Math.max(0, e.y - (i % 2) * 30))
  }
  g.blasts = g.blasts.filter((b) => (b.age += dt) < 0.35)

  if (g.cityHp <= 0) {
    g.phase = 'lost'
  } else if (!g.queue.length && !g.enemies.length) {
    g.shots = []
    g.blasts = []
    g.fires = []
    g.hexes = []
    g.swords = []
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
