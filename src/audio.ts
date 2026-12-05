// 音樂與音效全部以 Web Audio 即時合成，旋律原創，不使用任何外部素材
type Mood = 'calm' | 'battle'
type Channel = 'music' | 'sfx'

const VOLUME = { music: 0.09, sfx: 0.14 }

let ctx: AudioContext | null = null
let buses: Record<Channel, GainNode>
let noiseBuffer: AudioBuffer
let state = { music: true, sfx: true }
const listeners = new Set<() => void>()

export const getSound = () => state
export function subscribeSound(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export function toggleSound(channel: Channel) {
  state = { ...state, [channel]: !state[channel] }
  if (ctx) buses[channel].gain.value = state[channel] ? VOLUME[channel] : 0
  listeners.forEach((l) => l())
}

function tone(bus: Channel, freq: number, dur: number, { type = 'triangle' as OscillatorType, vol = 1, at = 0, to = 0 } = {}) {
  const t = ctx!.currentTime + at
  const osc = ctx!.createOscillator()
  const gain = ctx!.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(vol, t + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur)
  osc.connect(gain).connect(buses[bus])
  osc.start(t)
  osc.stop(t + dur)
}

function noise(bus: Channel, dur: number, freq: number, { type = 'lowpass' as BiquadFilterType, vol = 1, at = 0, to = 0 } = {}) {
  const t = ctx!.currentTime + at
  const src = ctx!.createBufferSource()
  const filter = ctx!.createBiquadFilter()
  const gain = ctx!.createGain()
  src.buffer = noiseBuffer
  filter.type = type
  filter.frequency.setValueAtTime(freq, t)
  if (to) filter.frequency.exponentialRampToValueAtTime(to, t + dur)
  gain.gain.setValueAtTime(vol, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur)
  src.connect(filter).connect(gain).connect(buses[bus])
  src.start(t)
  src.stop(t + dur)
}

const drum = (bus: Channel, vol: number, at = 0) => {
  tone(bus, 130, 0.3, { type: 'sine', vol, at, to: 48 })
  noise(bus, 0.08, 600, { vol: vol * 0.4, at })
}

const chime = (notes: number[], gap: number, dur = 0.35) => notes.forEach((f, i) => tone('sfx', f, dur, { vol: 0.6, at: i * gap }))

const EFFECTS = {
  click: () => tone('sfx', 660, 0.06, { vol: 0.35 }),
  rotate: () => tone('sfx', 440, 0.07, { vol: 0.4, to: 620 }),
  place: () => tone('sfx', 220, 0.12, { vol: 0.7, to: 150 }),
  unlock: () => chime([392, 587], 0.07),
  merge: () => chime([523, 659, 784, 1047], 0.07),
  coin: () => chime([1319, 1760], 0.06, 0.18),
  expel: () => noise('sfx', 0.3, 2400, { vol: 0.5, to: 200 }),
  drum: () => [0, 0.18, 0.36].forEach((at) => drum('sfx', 1, at)),
  arrow: () => noise('sfx', 0.09, 3200, { type: 'bandpass', vol: 0.45, to: 1400 }),
  whoosh: () => noise('sfx', 0.2, 500, { type: 'bandpass', vol: 0.5, to: 1800 }),
  flame: () => noise('sfx', 0.6, 900, { vol: 0.35, to: 300 }),
  zap: () => {
    tone('sfx', 1200, 0.18, { type: 'sawtooth', vol: 0.25, to: 90 })
    noise('sfx', 0.15, 4000, { type: 'highpass', vol: 0.3 })
  },
  boom: () => {
    noise('sfx', 0.35, 900, { vol: 0.8, to: 80 })
    tone('sfx', 100, 0.25, { type: 'sine', vol: 0.6, to: 40 })
  },
  kill: () => tone('sfx', 320, 0.09, { type: 'square', vol: 0.15, to: 140 }),
  hurt: () => drum('sfx', 0.9),
  level: () => chime([587, 784, 880, 1175], 0.09),
  clear: () => chime([392, 523, 659, 784], 0.11, 0.5),
  win: () => chime([523, 659, 784, 880, 1047, 1319], 0.16, 0.8),
  lose: () => chime([392, 330, 294, 220], 0.28, 0.9),
  ult: () => {
    noise('sfx', 0.8, 300, { type: 'bandpass', vol: 0.8, to: 5000 })
    chime([440, 587, 880, 1175], 0.05, 0.6)
    drum('sfx', 1, 0.3)
  },
}

const lastPlayed = new Map<string, number>()

// 同一音效短時間內只播一次，避免倍速時疊成噪音
export function sfx(name: keyof typeof EFFECTS) {
  if (!ctx || !state.sfx || ctx.state !== 'running') return
  const now = ctx.currentTime
  if (now - (lastPlayed.get(name) ?? -1) < 0.09) return
  lastPlayed.set(name, now)
  EFFECTS[name]()
}

// 五聲音階（宮商角徵羽）；0 為休止
const [C, D, E, G, A, c, d, e] = [262, 294, 330, 392, 440, 523, 587, 659]
const TUNES: Record<Mood, { step: number; melody: number[] }> = {
  calm: {
    step: 0.42,
    melody: [E, 0, G, A, c, 0, A, 0, G, E, D, 0, E, 0, 0, 0, A, 0, c, d, e, 0, d, c, A, 0, G, 0, A, 0, 0, 0, G, 0, E, G, A, 0, c, A, G, 0, E, D, C, 0, 0, 0, D, 0, E, G, E, 0, D, 0, C, 0, 0, 0, 0, 0, 0, 0],
  },
  battle: {
    step: 0.24,
    melody: [A, A, c, 0, d, c, A, 0, G, G, A, 0, E, 0, G, 0, A, c, d, 0, e, 0, d, c, d, 0, A, 0, 0, 0, G, 0, e, e, d, 0, c, d, c, A, G, 0, A, c, A, 0, G, 0, E, G, A, 0, c, 0, G, E, A, 0, 0, 0, A, 0, 0, 0],
  },
}

let mood: Mood = 'calm'
let beat = 0
let due = 0

export function setMood(next: Mood) {
  if (next === mood) return
  mood = next
  beat = 0
}

function schedule() {
  if (!ctx || !state.music || ctx.state !== 'running') return
  const { step, melody } = TUNES[mood]
  if (due < ctx.currentTime) due = ctx.currentTime + 0.05
  while (due < ctx.currentTime + 0.3) {
    const at = due - ctx.currentTime
    const note = melody[beat % melody.length]
    if (note) {
      tone('music', note, step * 3.5, { vol: 0.7, at })
      tone('music', note * 2, step * 1.2, { type: 'sine', vol: 0.18, at })
    }
    if (beat % 8 === 0) tone('music', [C, A / 2, D, G / 2][Math.floor(beat / 8) % 4] / 2, step * 8, { type: 'sine', vol: 0.55, at })
    if (mood === 'battle' && [0, 3, 4, 6].includes(beat % 8)) drum('music', beat % 8 === 0 ? 0.8 : 0.4, at)
    beat++
    due += step
  }
}

// 瀏覽器規定需有使用者操作後才能發聲
function wake() {
  if (!ctx) {
    ctx = new AudioContext()
    const bus = (channel: Channel) => {
      const gain = ctx!.createGain()
      gain.gain.value = state[channel] ? VOLUME[channel] : 0
      gain.connect(ctx!.destination)
      return gain
    }
    buses = { music: bus('music'), sfx: bus('sfx') }
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    setInterval(schedule, 100)
  }
  if (ctx.state === 'suspended' && !document.hidden) void ctx.resume()
}

export function installAudio() {
  window.addEventListener('pointerdown', wake, true)
  window.addEventListener('pointerup', wake, true)
  window.addEventListener('keydown', wake, true)
  window.addEventListener('click', (e) => {
    if ((e.target as Element).closest('button')) sfx('click')
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) void ctx?.suspend()
    else void ctx?.resume()
  })
}
