import { useEffect, useReducer, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { art } from '../assets'
import { setMood } from '../audio'
import SoundToggle from '../SoundToggle'
import { ITEMS, expel, reroll, unlock } from '../bag/bag'
import ItemIcon from '../bag/ItemIcon'
import ShopScreen from '../bag/ShopScreen'
import { Road, Wall } from './art'
import DetailPanel from './DetailPanel'
import { BOSS_SETS, FIELD, WAVE_COUNT } from './data'
import { DamageNumber, Defender, Dissolve, EnemySprite } from './fx'
import { BEAM_LIFE, HEX_LIFE, RAGE_MAX, SWORD_LIFE, canUltimate, endGame, newGame, startWave, step, ultimate } from './sim'
import TraitPicker from './TraitPicker'
import { expNeeded, maxed, pickTrait, reloadTime, rerollTraits } from './traits'
import './battle.css'

const centered = (x: number, y: number, size: number) => ({ x: x - size / 2, y: y - size / 2, width: size, height: size })

export default function BattleScreen({ endless, onExit }: { endless: boolean; onExit: () => void }) {
  const game = useRef<ReturnType<typeof newGame>>(null!)
  game.current ??= newGame(0, endless)
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [detail, setDetail] = useState(false)
  const control = useRef({ paused, speed })
  control.current = { paused: paused || detail, speed }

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

  const fighting = game.current.phase === 'fighting'
  useEffect(() => {
    setMood(fighting ? 'battle' : 'calm')
    return () => setMood('calm')
  }, [fighting])

  const start = () => {
    startWave(game.current)
    setPaused(false)
    redraw()
  }
  const restart = () => {
    game.current = newGame((game.current.bossSet + 1) % BOSS_SETS.length, endless)
    setPaused(false)
    redraw()
  }
  const togglePause = () => {
    if (game.current.phase === 'fighting' && !game.current.offer) setPaused((p) => !p)
  }
  const toggleSpeed = () => setSpeed((s) => (s === 4 ? 1 : s * 2))

  const unleash = () => {
    if (!control.current.paused) ultimate(game.current)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetail((d) => !d)
      else if (e.key === 'Tab') toggleSpeed()
      else if (e.code === 'Space' && game.current.phase === 'fighting') unleash()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const g = game.current
  const panel = detail && (
    <DetailPanel
      items={g.items}
      open={g.open}
      traits={g.traits}
      onClose={() => setDetail(false)}
      onEnd={() => {
        endGame(g)
        setDetail(false)
        setPaused(false)
        redraw()
      }}
    />
  )
  if (g.phase === 'ready' && !g.offer) {
    return (
      <>
      <ShopScreen
        wave={g.wave}
        waves={WAVE_COUNT}
        coin={g.coin}
        shop={g.shop}
        items={g.items}
        open={g.open}
        unlocks={g.unlocks}
        onUnlock={(x, y) => {
          unlock(g, x, y)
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
        locked={detail}
        onDetail={() => setDetail(true)}
        onStart={start}
      />
      {panel}
      </>
    )
  }
  return (
    <main className="app battle">
      <header className="stats">
        <span>波次 {g.wave}{!endless && `/${WAVE_COUNT}`}</span>
        <span>修為 {g.level} 級 {maxed(g) ? '圓滿' : `${g.exp}/${expNeeded(g.level)}`}</span>
        <span>銅錢 {g.coin}</span>
        <button onClick={togglePause} disabled={g.phase !== 'fighting'}>{paused ? '續戰' : '暫停'}</button>
        <button onClick={toggleSpeed}>{speed} 倍</button>
      </header>

      <div className="field">
        <svg viewBox={`0 0 ${FIELD.width} ${FIELD.height}`} preserveAspectRatio="xMidYMax meet">
          <Road />
          {g.fires.map((f) => (
            <image key={f.id} href={art('fx-fire')} {...centered(f.x, f.y, f.radius * 2.3)} opacity={0.8} />
          ))}
          {g.corpses.map((c) => <Dissolve key={c.id} c={c} />)}
          {[...g.enemies].sort((a, b) => a.y - b.y).map((e) => <EnemySprite key={e.id} e={e} time={g.time} />)}
          <g transform={`translate(${Math.sin(g.shake * 70) * g.shake * 14} 0)`}>
            <Wall />
            <Defender g={g} />
          </g>
          {g.flames.map((f) => (
            <g key={f.id}>
              {[0, 1, 2, 3, 4].map((i) => {
                const t = ((i + f.age * 6) % 5) / 5
                const x = FIELD.width / 2 + (f.x - FIELD.width / 2) * t
                const y = FIELD.wallY + 40 + (f.y - FIELD.wallY - 40) * t
                return <image key={i} href={art('fx-fire')} {...centered(x, y, 18 + t * 36)} />
              })}
              <image href={art('fx-fire')} {...centered(f.x, f.y, f.weapon.blast! * (2 + 0.4 * Math.sin(f.age * 25)))} />
            </g>
          ))}
          {g.beams.map((b) => {
            const dx = b.x - FIELD.width / 2
            const dy = b.y - FIELD.wallY - 60
            return (
              <image key={b.id} href={art('fx-lightning')} y={-24} width={Math.hypot(dx, dy)} height={48} preserveAspectRatio="none" opacity={1 - b.age / BEAM_LIFE}
                transform={`translate(${FIELD.width / 2} ${FIELD.wallY + 60}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`} />
            )
          })}
          {g.flyers.map((f) =>
            f.weapon.mode === 'blade' ? (
              <image key={f.id} href={art('item-blade')} {...centered(0, 0, 38)} transform={`translate(${f.x} ${f.y}) rotate(${f.age * 900})`} />
            ) : (
              <image key={f.id} href={art('fx-bolt')} x={-50} y={-9} width={72} height={18}
                transform={`translate(${f.x} ${f.y}) rotate(${(Math.atan2(f.vy, f.vx) * 180) / Math.PI})`} />
            ),
          )}
          {g.shots.map((s) =>
            s.delay > 0 ? null : s.weapon.random ? (
              <image key={s.id} href={art('fx-crow')} {...centered(s.x, s.y, 42)} />
            ) : s.weapon.blast ? (
              <image key={s.id} href={art('fx-bomb')} {...centered(s.x, s.y, 28)} />
            ) : (
              <image key={s.id} href={art('fx-arrow')} x={-30} y={-5} width={46} height={10} preserveAspectRatio="none"
                transform={`translate(${s.x} ${s.y}) rotate(${(Math.atan2(s.ty - s.y, s.tx - s.x) * 180) / Math.PI})`} />
            ),
          )}
          {g.hexes.map((h) => {
            const t = h.age / HEX_LIFE
            return (
              <image key={h.id} href={art('fx-talisman')} x={-6} y={-17} width={12} height={34} preserveAspectRatio="none"
                transform={`translate(${h.x} ${h.y + (FIELD.wallY - h.y) * t}) rotate(${t * 360})`} />
            )
          })}
          {g.swords.map((s) => (
            <image key={s.id} href={art('fx-sword')} x={-12} y={-62} width={24} height={74}
              transform={`translate(${s.x} ${s.y - Math.max(0, 1 - (s.age / SWORD_LIFE) * 2) * 140})`} opacity={Math.min(1, 2 - (s.age / SWORD_LIFE) * 2)} />
          ))}
          {g.blasts.map((b) => (
            <image key={b.id} href={art('fx-explosion')} {...centered(b.x, b.y, b.radius * (0.5 + b.age * 1.4) * 2.3)} opacity={1 - b.age / 0.35} />
          ))}
          {g.pops.map((p) => <DamageNumber key={p.id} p={p} />)}
        </svg>

        {(g.phase === 'won' || g.phase === 'lost' || g.phase === 'ended') && (
          <div className="overlay">
            <h2>{g.phase === 'won' ? '守城功成' : g.phase === 'lost' ? '城破' : '收兵結算'}</h2>
            {(endless || g.phase === 'ended') && <p>撐過 {g.wave - 1} 波</p>}
            {g.phase === 'ended' && <p>修為 {g.level} 級・銅錢 {g.coin}</p>}
            {g.phase === 'ended' ? (
              <button className="primary" onClick={onExit}>回主畫面</button>
            ) : (
              <>
                <button className="primary" onClick={restart}>再戰一局</button>
                <button onClick={onExit}>回主畫面</button>
              </>
            )}
          </div>
        )}
        <button className="detail-open" onClick={() => setDetail(true)}>詳情</button>
        <SoundToggle />
        {paused && g.phase === 'fighting' && (
          <div className="overlay">
            <button className="primary" onClick={togglePause}>續戰</button>
          </div>
        )}
        {g.stun > 0 ? <p className="stun">震地！兵器停頓</p> : g.daze > 0 && <p className="stun">尖嘯！裝填遲緩</p>}
        <button
          className="ultimate"
          aria-label={`絕招 ${Math.floor((g.rage / RAGE_MAX) * 100)}%`}
          style={{ '--charge': `${(g.rage / RAGE_MAX) * 100}%` } as CSSProperties}
          disabled={paused || detail || !canUltimate(g)}
          onClick={unleash}
        >絕</button>
        {g.offer && (
          <TraitPicker
            offer={g.offer}
            rerolls={endless ? Infinity : g.traitRerolls}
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

      <div className={`city ${g.shake > 0 && g.phase === 'fighting' ? 'hurt' : ''}`}>
        <div style={{ width: `${(g.cityHp / g.cityMax) * 100}%` }} />
        <span>城防 {g.cityHp}/{g.cityMax}</span>
      </div>

      <ul className={`weapons ${g.weapons.length > 12 ? 'many' : ''}`} style={{ '--cols': Math.max(6, Math.ceil(g.weapons.length / 2)) } as CSSProperties}>
        {g.weapons.map((w, i) => {
          const item = g.items.find((i) => String(i.uid) === w.id)!
          return (
            <li key={w.id} className={`tier${item.tier}`} aria-label={w.name} title={`${w.name}（${ITEMS[item.kind].tag}）`}>
              <ItemIcon kind={item.kind} />
              <div className="reload">
                <div style={{ width: `${Math.max(0, 1 - g.reloads[i] / reloadTime(g, w)) * 100}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
      {panel}
    </main>
  )
}
