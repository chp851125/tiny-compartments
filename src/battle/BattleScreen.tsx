import { useEffect, useReducer, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { expel, reroll, unlock } from '../bag/bag'
import ShopScreen from '../bag/ShopScreen'
import { EnemyArt, Hero, Road, Wall } from './art'
import { BOSS_SETS, ENEMIES, FIELD, WAVE_COUNT } from './data'
import { BEAM_LIFE, HEX_LIFE, RAGE_MAX, SWORD_LIFE, canUltimate, newGame, startWave, step, ultimate } from './sim'
import TraitPicker from './TraitPicker'
import { expNeeded, pickTrait, reloadTime, rerollTraits } from './traits'
import { buyUpgrade, resetUpgrades } from './upgrades'
import './battle.css'

export default function BattleScreen() {
  const game = useRef(newGame())
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState(1)
  const control = useRef({ paused, speed })
  control.current = { paused, speed }

  useEffect(() => {
    let last = performance.now()
    let frame = requestAnimationFrame(function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!control.current.paused && game.current.phase === 'fighting') {
        for (let i = 0; i < control.current.speed; i++) step(game.current, dt)
        redraw()
      }
      frame = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  const start = () => {
    startWave(game.current)
    setPaused(false)
    redraw()
  }
  const restart = () => {
    game.current = newGame((game.current.bossSet + 1) % BOSS_SETS.length)
    setPaused(false)
    redraw()
  }
  const togglePause = () => {
    if (game.current.phase === 'fighting' && !game.current.offer) setPaused((p) => !p)
  }
  const toggleSpeed = () => setSpeed((s) => (s === 1 ? 2 : 1))

  const unleash = () => {
    if (!control.current.paused) ultimate(game.current)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') togglePause()
      else if (e.key === 'Tab') toggleSpeed()
      else if (e.code === 'Space' && game.current.phase === 'fighting') unleash()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const g = game.current
  if (g.phase === 'ready' && !g.offer) {
    return (
      <ShopScreen
        wave={g.wave}
        waves={WAVE_COUNT}
        coin={g.coin}
        shop={g.shop}
        items={g.items}
        open={g.open}
        unlocks={g.unlocks}
        upgrades={g.upgrades}
        onUnlock={(x, y) => {
          unlock(g, x, y)
          redraw()
        }}
        onBuyUpgrade={(id) => {
          buyUpgrade(g, id)
          redraw()
        }}
        onResetUpgrades={() => {
          resetUpgrades(g)
          redraw()
        }}
        onChange={(items) => {
          g.items = items
          redraw()
        }}
        onReroll={() => {
          reroll(g)
          redraw()
        }}
        onExpel={(uid) => {
          expel(g, uid)
          redraw()
        }}
        onToggleEndless={() => {
          g.shop.endless = !g.shop.endless
          redraw()
        }}
        onStart={start}
      />
    )
  }
  return (
    <main className="app battle">
      <header className="stats">
        <span>波次 {g.wave}/{WAVE_COUNT}</span>
        <span>修為 {g.level} 級 {g.exp}/{expNeeded(g.level)}</span>
        <span>銅錢 {g.coin}</span>
        <button onClick={togglePause} disabled={g.phase !== 'fighting'}>{paused ? '續戰' : '暫停'}</button>
        <button onClick={toggleSpeed}>{speed} 倍</button>
      </header>

      <div className="field">
        <svg viewBox={`0 0 ${FIELD.width} ${FIELD.height}`} preserveAspectRatio="xMidYMax meet">
          <Road />
          {g.fires.map((f) => (
            <circle key={f.id} cx={f.x} cy={f.y} r={f.radius} fill="#e2503f" stroke="#ffd96a" strokeWidth={4} strokeDasharray="10 8" opacity={0.4} />
          ))}
          {[...g.enemies].sort((a, b) => a.y - b.y).map((e) => {
            const { radius: r, boss } = ENEMIES[e.kind]
            return (
              <g key={e.id} transform={`translate(${e.x} ${e.y})`} opacity={Math.min(1, (e.y + r) / 60) * (e.hit ? 0.6 : 1)}>
                <EnemyArt kind={e.kind} />
                {boss && (
                  <text y={-r - 20} textAnchor="middle" fontSize={15} fontWeight={700} fill="#f6e5bd" stroke="#3b2418" strokeWidth={4} paintOrder="stroke">{boss}</text>
                )}
                {(boss || e.hp < e.maxHp) && (
                  <g>
                    <rect x={-r} y={-r - 14} width={r * 2} height={6} rx={3} fill="#3b2418" />
                    <rect x={-r} y={-r - 14} width={Math.max(0, (r * 2 * e.hp) / e.maxHp)} height={6} rx={3} fill="#e2503f" />
                  </g>
                )}
              </g>
            )
          })}
          <Wall />
          <Hero />
          {g.flames.map((f) => (
            <g key={f.id}>
              <path d={`M${FIELD.width / 2} ${FIELD.wallY + 40}L${f.x} ${f.y}`} stroke="#e2503f" strokeWidth={10} strokeLinecap="round" strokeDasharray="14 12" strokeDashoffset={-f.age * 120} />
              <circle cx={f.x} cy={f.y} r={f.weapon.blast! * (0.8 + 0.2 * Math.sin(f.age * 25))} fill="#e2503f" stroke="#ffd96a" strokeWidth={6} opacity={0.6} />
            </g>
          ))}
          {g.beams.map((b) => (
            <g key={b.id} opacity={1 - b.age / BEAM_LIFE} fill="none" strokeLinecap="round">
              <path d={`M${FIELD.width / 2} ${FIELD.wallY + 60}L${b.x} ${b.y}`} stroke="#3b2418" strokeWidth={16} />
              <path d={`M${FIELD.width / 2} ${FIELD.wallY + 60}L${b.x} ${b.y}`} stroke="#ffd96a" strokeWidth={9} />
            </g>
          ))}
          {g.flyers.map((f) =>
            f.weapon.mode === 'blade' ? (
              <path key={f.id} d="M0 -15L5 -5L15 0L5 5L0 15L-5 5L-15 0L-5 -5Z" fill="#f6e5bd" stroke="#3b2418" strokeWidth={3} strokeLinejoin="round"
                transform={`translate(${f.x} ${f.y}) rotate(${f.age * 900})`} />
            ) : (
              <g key={f.id} transform={`translate(${f.x} ${f.y}) rotate(${(Math.atan2(f.vy, f.vx) * 180) / Math.PI})`}>
                <path d="M-34 0H6" stroke="#3b2418" strokeWidth={5} strokeLinecap="round" />
                <path d="M4 -8L20 0L4 8Z" fill="#e2503f" stroke="#3b2418" strokeWidth={2} />
              </g>
            ),
          )}
          {g.shots.map((s) =>
            s.delay > 0 ? null : s.weapon.random ? (
              <path key={s.id} d="M0 -8Q4 -4 16 -10Q12 4 4 6L0 12L-4 6Q-12 4 -16 -10Q-4 -4 0 -8Z" fill="#e2503f" stroke="#3b2418" strokeWidth={3} strokeLinejoin="round" transform={`translate(${s.x} ${s.y})`} />
            ) : s.weapon.blast ? (
              <circle key={s.id} cx={s.x} cy={s.y} r={9} fill="#3b2418" stroke="#ffd96a" strokeWidth={3} />
            ) : (
              <g key={s.id} transform={`translate(${s.x} ${s.y}) rotate(${(Math.atan2(s.ty - s.y, s.tx - s.x) * 180) / Math.PI})`}>
                <path d="M-18 0H4" stroke="#3b2418" strokeWidth={4} strokeLinecap="round" />
                <path d="M2 -6L14 0L2 6Z" fill="#ffd96a" stroke="#3b2418" strokeWidth={2} />
              </g>
            ),
          )}
          {g.hexes.map((h) => {
            const t = h.age / HEX_LIFE
            return (
              <rect key={h.id} x={-6} y={-11} width={12} height={22} fill="#ffd96a" stroke="#c8453a" strokeWidth={3}
                transform={`translate(${h.x} ${h.y + (FIELD.wallY - h.y) * t}) rotate(${t * 360})`} />
            )
          })}
          {g.swords.map((s) => (
            <g key={s.id} transform={`translate(${s.x} ${s.y - Math.max(0, 1 - (s.age / SWORD_LIFE) * 2) * 140})`} opacity={Math.min(1, 2 - (s.age / SWORD_LIFE) * 2)}>
              <path d="M-5 -34H5V0L0 10L-5 0Z" fill="#f6e5bd" stroke="#3b2418" strokeWidth={3} strokeLinejoin="round" />
              <path d="M-12 -34H12M0 -34V-46" stroke="#e2503f" strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
          {g.blasts.map((b) => (
            <circle key={b.id} cx={b.x} cy={b.y} r={b.radius * (0.5 + b.age * 1.4)} fill="#ffd96a" stroke="#e2503f" strokeWidth={5} opacity={1 - b.age / 0.35} />
          ))}
        </svg>

        {(g.phase === 'won' || g.phase === 'lost') && (
          <div className="overlay">
            <h2>{g.phase === 'won' ? '守城功成' : '城破'}</h2>
            <button className="primary" onClick={restart}>再戰一局</button>
          </div>
        )}
        {paused && g.phase === 'fighting' && (
          <div className="overlay">
            <button className="primary" onClick={togglePause}>續戰</button>
          </div>
        )}
        {g.stun > 0 && <p className="stun">震地！兵器停頓</p>}
        <button
          className="ultimate"
          aria-label={`絕招 ${Math.floor((g.rage / RAGE_MAX) * 100)}%`}
          style={{ '--charge': `${(g.rage / RAGE_MAX) * 100}%` } as CSSProperties}
          disabled={paused || !canUltimate(g)}
          onClick={unleash}
        >絕</button>
        {g.offer && (
          <TraitPicker
            offer={g.offer}
            rerolls={g.traitRerolls}
            onPick={(i) => {
              pickTrait(g, i)
              redraw()
            }}
            onReroll={() => {
              rerollTraits(g)
              redraw()
            }}
          />
        )}
      </div>

      <div className="city">
        <div style={{ width: `${(g.cityHp / g.cityMax) * 100}%` }} />
        <span>城防 {g.cityHp}/{g.cityMax}</span>
      </div>

      <ul className="weapons">
        {g.weapons.map((w, i) => (
          <li key={w.id}>
            {w.name}
            <div className="reload">
              <div style={{ width: `${Math.max(0, 1 - g.reloads[i] / reloadTime(g, w)) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
