import { auxTotal, equipped, initialOpen, newShop, stock, unlocksAfter } from '../bag/bag'
import type { Item, Shop } from '../bag/bag'
import { CHAPTER, CITY_HP, ENEMIES, FIELD, RANGE, WAVE_COUNT, waveQueue } from './data'
import type { EnemyKind, WeaponDef } from './data'
import { TRAIT_REROLLS, boosted, coinBonus, critChance, critMultiplier, leavesFire, levelUp, reach, reloadTime, shotCount } from './traits'
import type { Trait } from './traits'
import { shiftCity } from './city'
import { sfx } from '../audio'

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
  fadeIn: number
  faded: number
  vuln: number
  slow: number
  stun: number
  burn: number
  burnDamage: number
  burnTick: number
  lunge: number
  pushed: number
}

export type Pop = { id: number; x: number; y: number; value: number; crit: boolean; age: number }

export type Corpse = { id: number; kind: EnemyKind; x: number; y: number; age: number }

export type Hex = { id: number; x: number; y: number; age: number; damage: number }

export type Shot = { id: number; slot: number; weapon: WeaponDef; x: number; y: number; targetId: number; tx: number; ty: number; delay: number }

// 直線穿透箭與迴旋飛刃；struck 記錄各敵人可再次受擊的時間
export type Flyer = { id: number; weapon: WeaponDef; x: number; y: number; vx: number; vy: number; age: number; struck: Map<number, number> }

export type Flame = { id: number; weapon: WeaponDef; targetId: number; x: number; y: number; age: number; tick: number }

export type Beam = { id: number; x: number; y: number; age: number }

export type Blast = { id: number; x: number; y: number; radius: number; age: number }

export type Fire = { id: number; x: number; y: number; radius: number; damage: number; age: number; tick: number }

const FIRE_LIFE = 3
const FIRE_TICK = 0.5
const FLAME_LIFE = 2
const FLAME_TICK = 0.25
export const BEAM_LIFE = 0.3
const BLADE_LIFE = 3
const BLADE_SPEED = 280
const BLADE_REHIT = 0.5
const VULN_BONUS = 1.25
const SLOW_FACTOR = 0.55
const BURN_RATE = 0.15
const RAMP_MAX = 0.5
const DAZE_FACTOR = 0.5
const REPAIR_EVERY = 30
// 首領被擊退的距離比例
const BOSS_KNOCK = 0.5
export const HEX_LIFE = 0.6
export const SWORD_LIFE = 0.6
export const POP_LIFE = 0.7
export const CORPSE_LIFE = 0.5
export const LUNGE_TIME = 0.3
export const PUSH_TIME = 0.25
export const SWING_TIME = 0.25
export const SHAKE_TIME = 0.3
const POP_MAX = 40
export const RAGE_MAX = 60
const ULT_DAMAGE = 60

// ended：玩家主動結束並結算
export type Phase = 'ready' | 'fighting' | 'won' | 'lost' | 'ended'

export type Game = {
  phase: Phase
  wave: number
  cityHp: number
  cityMax: number
  level: number
  exp: number
  coin: number
  coinPart: number
  expPart: number
  traits: Trait[]
  offer: Trait[] | null
  traitRerolls: number
  queue: EnemyKind[]
  spawnIn: number
  items: Item[]
  shop: Shop
  open: Set<number>
  unlocks: number
  cityDebt: number
  auxCity: number
  repairIn: number
  weapons: WeaponDef[]
  reloads: number[]
  volleys: number[]
  hits: number[]
  flyers: Flyer[]
  flames: Flame[]
  beams: Beam[]
  enemies: Enemy[]
  shots: Shot[]
  blasts: Blast[]
  fires: Fire[]
  nextId: number
  bossSet: number
  rage: number
  stun: number
  daze: number
  hexes: Hex[]
  swords: { id: number; x: number; y: number; age: number }[]
  time: number
  swing: number
  shake: number
  pops: Pop[]
  corpses: Corpse[]
}

const ORIGIN = { x: FIELD.width / 2, y: FIELD.wallY + 60 }
const SHOT_SPEED = 520
const ATTACK_INTERVAL = 1.2

export function newGame(bossSet = 0, endless = false): Game {
  // 開局行囊內附一件袖箭匣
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
    expPart: 0,
    traits: [],
    offer: null,
    traitRerolls: TRAIT_REROLLS,
    queue: [],
    spawnIn: 0,
    items: [starter],
    shop: newShop(endless),
    open: initialOpen(),
    unlocks: 0,
    cityDebt: 0,
    auxCity: 0,
    repairIn: REPAIR_EVERY,
    weapons: [],
    reloads: [],
    volleys: [],
    hits: [],
    flyers: [],
    flames: [],
    beams: [],
    enemies: [],
    shots: [],
    blasts: [],
    fires: [],
    nextId: 2,
    bossSet,
    rage: 0,
    stun: 0,
    daze: 0,
    hexes: [],
    swords: [],
    time: 0,
    swing: 0,
    shake: 0,
    pops: [],
    corpses: [],
  }
  stock(game)
  return game
}

export function endGame(g: Game) {
  if (g.phase === 'won' || g.phase === 'lost' || g.phase === 'ended') return
  g.phase = 'ended'
  g.offer = null
  sfx('clear')
}

export function startWave(g: Game) {
  if (g.phase !== 'ready' || g.unlocks > 0) return
  g.phase = 'fighting'
  sfx('drum')
  g.queue = waveQueue(g.wave, g.bossSet, g.shop.endless)
  g.stun = 0
  g.daze = 0
  g.spawnIn = 0
  g.items = g.items.filter((i) => i.pos)
  g.weapons = equipped(g.items)
  g.reloads = g.weapons.map(() => 0)
  g.volleys = g.weapons.map(() => 0)
  g.hits = g.weapons.map(() => 0)
  const auxCity = Math.round(Math.max(-0.5, auxTotal(g.items, 'city')) * CITY_HP)
  shiftCity(g, auxCity - g.auxCity)
  g.auxCity = auxCity
}

// 第 10 波後：無限模式逐波指數遞增；尋常模式依 100 波曲線
const GROWTH = { linear: 0.2, rate: 1.04 }
// 首領血量另乘（每波 +3%），讓首領無法單靠數值壓過，得靠擊退與控場拖住
const bossScale = (wave: number) => 1 + wave * 0.03
const hpScale = (wave: number, endless: boolean) => {
  const base = 1 + (Math.min(wave, CHAPTER) - 1) * 0.12
  const over = Math.max(0, wave - CHAPTER)
  return endless ? (1 + (wave - 1) * 0.12) * 1.12 ** over : base * (1 + over * GROWTH.linear) * GROWTH.rate ** over
}

function addEnemy(g: Game, kind: EnemyKind, x: number, y: number) {
  const def = ENEMIES[kind]
  const hp = Math.round(def.hp * hpScale(g.wave, g.shop.endless) * (def.boss ? bossScale(g.wave) : 1))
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
    fadeIn: def.fade?.every ?? 0,
    faded: 0,
    vuln: 0,
    slow: 0,
    stun: 0,
    burn: 0,
    burnDamage: 0,
    burnTick: 0,
    lunge: 0,
    pushed: 0,
  })
}

function spawn(g: Game) {
  const kind = g.queue.shift()!
  const def = ENEMIES[kind]
  addEnemy(g, kind, def.boss ? FIELD.width / 2 : 70 + Math.random() * (FIELD.width - 140), -def.radius)
}

function hurtCity(g: Game, amount: number) {
  g.cityHp = Math.max(0, g.cityHp - amount)
  g.shake = SHAKE_TIME
  sfx('hurt')
}

function act(g: Game, e: Enemy, dt: number) {
  const def = ENEMIES[e.kind]
  const wallStop = FIELD.wallY - def.radius
  const casting = def.caster && e.casts > 0
  const stopY = casting ? FIELD.wallY - def.caster!.distance : wallStop
  e.hit = Math.max(0, e.hit - dt)
  e.lunge = Math.max(0, e.lunge - dt)
  e.pushed = Math.max(0, e.pushed - dt)
  e.vuln = Math.max(0, e.vuln - dt)
  const slowed = e.slow > 0 ? SLOW_FACTOR : 1
  e.slow = Math.max(0, e.slow - dt)

  if (e.burn > 0) {
    e.burn -= dt
    if ((e.burnTick -= dt) <= 0) {
      e.burnTick += FIRE_TICK
      damage(g, e, e.burnDamage)
      if (e.hp <= 0) return
    }
  }
  if (def.fade && e.y >= 0) {
    if (e.faded > 0) e.faded -= dt
    else if ((e.fadeIn -= dt) <= 0) {
      e.faded = def.fade.time
      e.fadeIn = def.fade.every
    }
  }
  if (e.stun > 0) {
    e.stun -= dt
    return
  }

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
    e.y = Math.min(stopY, e.y + speed * slowed * dt)
    return
  }

  e.dashing = 0
  if (def.explode) {
    hurtCity(g, def.damage)
    g.blasts.push({ id: g.nextId++, x: e.x, y: e.y, radius: 36, age: 0 })
    e.hp = 0
    return
  }
  e.cooldown -= dt
  if (e.cooldown > 0) return
  e.lunge = LUNGE_TIME
  if (casting) {
    const daze = def.caster!.daze
    if (daze) {
      g.daze = daze
      g.blasts.push({ id: g.nextId++, x: e.x, y: e.y, radius: 60, age: 0 })
    } else g.hexes.push({ id: g.nextId++, x: e.x, y: e.y, age: 0, damage: def.damage })
    e.casts--
    e.cooldown = def.caster!.every
  } else {
    hurtCity(g, def.damage)
    e.cooldown = ATTACK_INTERVAL
    const reflect = auxTotal(g.items, 'reflect')
    if (reflect) damage(g, e, def.damage * reflect)
  }
}

export const canUltimate = (g: Game) =>
  g.phase === 'fighting' && !g.offer && g.rage >= RAGE_MAX && g.enemies.some((e) => e.y >= 0 && e.hp > 0 && e.faded <= 0)

// 萬劍齊發：打擊場上所有敵人，絕招擊殺不蓄氣
export function ultimate(g: Game) {
  if (!canUltimate(g)) return
  g.rage = 0
  sfx('ult')
  for (const e of g.enemies) {
    if (e.y < 0 || e.hp <= 0 || e.faded > 0) continue
    g.swords.push({ id: g.nextId++, x: e.x, y: e.y, age: 0 })
    damage(g, e, Math.round(ULT_DAMAGE * hpScale(g.wave, g.shop.endless)), false)
  }
}

const inRange = (g: Game, weapon: WeaponDef) =>
  g.enemies.filter((e) => e.hp > 0 && e.faded <= 0 && e.y >= 0 && FIELD.wallY - e.y <= RANGE[weapon.range] * reach(g))

// 射程內最靠近城牆者；火鴉等隨機索敵
function pickTarget(g: Game, weapon: WeaponDef, skip?: Enemy) {
  const list = inRange(g, weapon).filter((e) => e !== skip)
  if (weapon.random) return list[Math.floor(Math.random() * list.length)]
  return list.sort((a, b) => b.y - a.y)[0]
}

function damage(g: Game, e: Enemy, amount: number, charge = true, crit = false) {
  if (e.hp <= 0 || e.faded > 0) return
  const dealt = e.vuln > 0 ? amount * VULN_BONUS : amount
  e.hp -= dealt
  g.pops.push({ id: g.nextId++, x: e.x + (Math.random() - 0.5) * 24, y: e.y - ENEMIES[e.kind].radius, value: Math.max(1, Math.round(dealt)), crit, age: 0 })
  if (g.pops.length > POP_MAX) g.pops.shift()
  e.hit = 0.12
  if (e.hp <= 0) {
    sfx('kill')
    g.expPart += ENEMIES[e.kind].exp * (1 + auxTotal(g.items, 'exp'))
    const gained = Math.floor(g.expPart + 1e-6)
    g.exp += gained
    g.expPart -= gained
    if (charge) g.rage = Math.min(RAGE_MAX, g.rage + ENEMIES[e.kind].exp)
    g.coinPart += ENEMIES[e.kind].coin * (1 + coinBonus(g))
    const whole = Math.floor(g.coinPart + 1e-6)
    g.coin += whole
    g.coinPart -= whole
  }
}

function hitArea(g: Game, x: number, y: number, radius: number, amount: number) {
  for (const e of g.enemies) {
    if (e.y >= 0 && Math.hypot(e.x - x, e.y - y) <= radius + ENEMIES[e.kind].radius) damage(g, e, amount)
  }
}

// 兵器命中：傷害加上附帶效果；首領擊退距離減半、暈眩減半
function strike(g: Game, e: Enemy, w: WeaponDef, amount = w.attack) {
  if (e.hp <= 0 || e.faded > 0) return
  damage(g, e, amount, true, w.crit)
  const boss = !!ENEMIES[e.kind].boss
  if (w.vuln) e.vuln = w.vuln
  if (w.slow) e.slow = w.slow
  if (w.stun) e.stun = Math.max(e.stun, boss ? w.stun / 2 : w.stun)
  if (w.burn) {
    if (e.burn <= 0) e.burnTick = FIRE_TICK
    e.burn = w.burn
    e.burnDamage = amount * BURN_RATE
  }
  if (w.knock) {
    e.y = Math.max(Math.min(0, e.y), e.y - w.knock * (boss ? BOSS_KNOCK : 1))
    e.pushed = PUSH_TIME
  }
}

function explode(g: Game, w: WeaponDef, x: number, y: number, radius: number, amount: number) {
  sfx('boom')
  g.blasts.push({ id: g.nextId++, x, y, radius, age: 0 })
  for (const e of g.enemies) {
    if (e.y >= 0 && Math.hypot(e.x - x, e.y - y) <= radius + ENEMIES[e.kind].radius) strike(g, e, w, amount)
  }
}

const addFire = (g: Game, x: number, y: number, radius: number, amount: number) =>
  g.fires.push({ id: g.nextId++, x, y, radius, damage: amount, age: 0, tick: 0 })

function addShot(g: Game, slot: number, weapon: WeaponDef, target: Enemy, x: number, y: number, delay = 0) {
  g.shots.push({ id: g.nextId++, slot, weapon, x, y, targetId: target.id, tx: target.x, ty: target.y, delay })
}

function addFlyer(g: Game, weapon: WeaponDef, target: Enemy, offset: number, turn: number) {
  const x = ORIGIN.x + offset
  const angle = Math.atan2(target.y - ORIGIN.y, target.x - x) + turn
  const speed = weapon.mode === 'blade' ? BLADE_SPEED : SHOT_SPEED
  g.flyers.push({ id: g.nextId++, weapon, x, y: ORIGIN.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, struck: new Map() })
}

function beam(g: Game, w: WeaponDef, target: Enemy, offset: number) {
  const x = ORIGIN.x + offset
  const angle = Math.atan2(target.y - ORIGIN.y, target.x - x)
  const length = (ORIGIN.y - FIELD.wallY + RANGE[w.range] * (w.reach ?? 1)) / -Math.sin(angle)
  const dx = Math.cos(angle)
  const dy = Math.sin(angle)
  g.beams.push({ id: g.nextId++, x: x + dx * length, y: ORIGIN.y + dy * length, age: 0 })
  for (const e of g.enemies) {
    if (e.y < 0) continue
    const along = Math.max(0, Math.min(length, (e.x - x) * dx + (e.y - ORIGIN.y) * dy))
    if (Math.hypot(e.x - x - dx * along, e.y - ORIGIN.y - dy * along) <= ENEMIES[e.kind].radius + 12) strike(g, e, w)
  }
}

function attack(g: Game, slot: number, weapon: WeaponDef, target: Enemy, offset: number) {
  const boost = boosted(g, weapon)
  const volley = ++g.volleys[slot]
  const sure = !!boost.critEvery && volley % boost.critEvery === 0
  const rolled = (): WeaponDef => {
    const crit = sure || Math.random() < critChance(g)
    return { ...boost, crit, attack: boost.attack * (boost.hit ?? 1) * (crit ? critMultiplier(g) : 1) }
  }
  g.swing = SWING_TIME
  sfx(boost.mode === 'beam' ? 'zap' : boost.mode === 'flame' ? 'flame' : boost.mode || boost.blast ? 'whoosh' : 'arrow')

  if (boost.mode === 'beam') return beam(g, rolled(), target, offset)
  if (boost.mode === 'flame') {
    g.flames.push({ id: g.nextId++, weapon: rolled(), targetId: target.id, x: target.x, y: target.y, age: 0, tick: 0 })
    return
  }
  const count = boost.count ?? 1
  if (boost.mode) {
    for (let i = 0; i < count; i++) addFlyer(g, rolled(), target, offset, (i - (count - 1) / 2) * 0.2)
    return
  }
  const others = boost.fan ? inRange(g, weapon).filter((e) => e !== target).sort((a, b) => b.y - a.y) : []
  const targets = [target, ...others]
  for (let i = 0; i < count; i++) addShot(g, slot, rolled(), targets[i % targets.length], ORIGIN.x + offset, ORIGIN.y, boost.fan ? 0 : i * 0.12)
}

function land(g: Game, s: Shot) {
  const w = s.weapon
  const amount = w.ramp ? w.attack * (1 + Math.min(RAMP_MAX, g.hits[s.slot] * w.ramp)) : w.attack
  if (w.blast) {
    explode(g, w, s.tx, s.ty, w.blast, amount)
    for (let i = 0; i < (w.cluster ?? 0); i++) {
      const angle = (i / w.cluster!) * Math.PI * 2
      explode(g, w, s.tx + Math.cos(angle) * w.blast, s.ty + Math.sin(angle) * w.blast, w.blast * 0.6, amount * 0.4)
    }
    if (leavesFire(g, w)) addFire(g, s.tx, s.ty, w.blast, amount * 0.15)
  } else {
    const target = g.enemies.find((e) => e.id === s.targetId)
    if (!target || target.hp <= 0) return
    strike(g, target, w, amount)
  }
  if (w.ramp) g.hits[s.slot]++
}

function fly(g: Game, f: Flyer, dt: number) {
  const w = f.weapon
  const blade = w.mode === 'blade'
  const top = FIELD.wallY - RANGE[w.range] * (w.reach ?? 1)
  f.age += dt
  f.x += f.vx * dt
  f.y += f.vy * dt
  if (blade) {
    if (f.x < 12 || f.x > FIELD.width - 12) f.vx = f.x < 12 ? Math.abs(f.vx) : -Math.abs(f.vx)
    if (f.y < top || f.y > FIELD.wallY) f.vy = f.y < top ? Math.abs(f.vy) : -Math.abs(f.vy)
  }
  for (const e of g.enemies) {
    if (e.hp <= 0 || e.faded > 0 || e.y < 0 || (f.struck.get(e.id) ?? 0) > f.age) continue
    if (Math.hypot(e.x - f.x, e.y - f.y) > ENEMIES[e.kind].radius + 10) continue
    const first = !f.struck.size
    f.struck.set(e.id, blade ? f.age + BLADE_REHIT : Infinity)
    strike(g, e, w)
    if (w.ricochet && first) {
      const next = g.enemies.find((o) => o !== e && o.hp > 0 && o.y >= 0 && Math.hypot(o.x - e.x, o.y - e.y) <= 150)
      if (next) addShot(g, 0, { ...w, mode: undefined, attack: w.attack * 0.5 }, next, e.x, e.y)
    }
  }
  return blade ? f.age < BLADE_LIFE : f.y > top - 20 && f.x > -20 && f.x < FIELD.width + 20
}

function burnArea(g: Game, f: Flame, dt: number) {
  const w = f.weapon
  const target = g.enemies.find((e) => e.id === f.targetId && e.hp > 0)
  if (target) {
    f.x = target.x
    f.y = target.y
  }
  f.age += dt
  f.tick -= dt
  if (f.tick <= 0) {
    f.tick += FLAME_TICK
    for (const e of g.enemies) {
      if (e.y >= 0 && Math.hypot(e.x - f.x, e.y - f.y) <= w.blast! + ENEMIES[e.kind].radius) strike(g, e, w)
    }
  }
  if (f.age < FLAME_LIFE) return true
  if (w.ground || leavesFire(g, w)) addFire(g, f.x, f.y, w.blast!, w.attack * 0.5)
  return false
}

export function step(g: Game, dt: number) {
  if (g.phase !== 'fighting' || g.offer) return

  g.time += dt
  g.swing = Math.max(0, g.swing - dt)
  g.shake = Math.max(0, g.shake - dt)
  g.pops = g.pops.filter((p) => (p.age += dt) < POP_LIFE)
  g.corpses = g.corpses.filter((c) => (c.age += dt) < CORPSE_LIFE)

  g.spawnIn -= dt
  if (g.queue.length && g.spawnIn <= 0) {
    spawn(g)
    g.spawnIn = Math.max(1, 2.2 - g.wave * 0.1)
  }

  if ((g.repairIn -= dt) <= 0) {
    g.repairIn += REPAIR_EVERY
    g.cityHp = Math.min(g.cityMax, g.cityHp + auxTotal(g.items, 'repair'))
  }

  for (const e of [...g.enemies]) if (e.hp > 0) act(g, e, dt)

  for (const h of g.hexes) {
    h.age += dt
    if (h.age >= HEX_LIFE) hurtCity(g, h.damage)
  }
  g.hexes = g.hexes.filter((h) => h.age < HEX_LIFE)
  g.swords = g.swords.filter((s) => (s.age += dt) < SWORD_LIFE)

  const stunned = g.stun > 0
  g.stun = Math.max(0, g.stun - dt)
  const reloading = g.daze > 0 ? dt * DAZE_FACTOR : dt
  g.daze = Math.max(0, g.daze - dt)
  g.weapons.forEach((weapon, i) => {
    if (stunned) return
    g.reloads[i] = Math.max(0, g.reloads[i] - reloading)
    if (g.reloads[i] > 0) return
    const target = pickTarget(g, weapon)
    if (!target) return
    const double = shotCount(g, weapon) > 1
    attack(g, i, weapon, target, double ? -14 : 0)
    if (double) attack(g, i, weapon, pickTarget(g, weapon, target) ?? target, 14)
    g.reloads[i] = reloadTime(g, weapon)
  })

  g.flyers = g.flyers.filter((f) => fly(g, f, dt))
  g.flames = g.flames.filter((f) => burnArea(g, f, dt))
  g.beams = g.beams.filter((b) => (b.age += dt) < BEAM_LIFE)

  g.shots = g.shots.filter((s) => {
    if (s.delay > 0) {
      s.delay -= dt
      return true
    }
    let target = g.enemies.find((e) => e.id === s.targetId && e.hp > 0)
    // 目標已倒下時改打射程內其他敵人
    if (!target && !s.weapon.blast && (target = pickTarget(g, s.weapon))) s.targetId = target.id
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
    g.corpses.push({ id: e.id, kind: e.kind, x: e.x, y: e.y, age: 0 })
    const split = ENEMIES[e.kind].split
    if (!split) continue
    for (let i = 0; i < split.count; i++) addEnemy(g, split.kind, e.x + (i - (split.count - 1) / 2) * 34, Math.max(0, e.y - (i % 2) * 30))
  }
  g.blasts = g.blasts.filter((b) => (b.age += dt) < 0.35)

  if (g.cityHp <= 0) {
    g.phase = 'lost'
    sfx('lose')
  } else if (!g.queue.length && !g.enemies.length) {
    g.hexes = []
    if (g.corpses.length || g.pops.length || g.swords.length) return levelUp(g)
    g.shots = []
    g.flyers = []
    g.flames = []
    g.beams = []
    g.blasts = []
    g.fires = []
    g.swords = []
    g.swing = 0
    g.shake = 0
    if (g.wave >= WAVE_COUNT && !g.shop.endless) {
      g.phase = 'won'
      sfx('win')
    } else {
      sfx('clear')
      g.unlocks += unlocksAfter(g.wave, g.open.size + g.unlocks)
      g.wave++
      g.phase = 'ready'
      stock(g)
    }
  }
  levelUp(g)
}
