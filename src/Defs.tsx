// 工筆重彩共用漸層，供全站 SVG 以 url(#g-名稱) 取用
const GRADIENTS: Record<string, [string, string, string]> = {
  wood: ['#c0915a', '#8a603a', '#4e3220'],
  iron: ['#f2f6f5', '#a9b5b8', '#5b676b'],
  gold: ['#fbe8a6', '#cf9f3e', '#8a621c'],
  lac: ['#d9664c', '#a5352a', '#601b15'],
  jade: ['#bfe3cd', '#4f9a7e', '#235746'],
  azure: ['#7fa6bd', '#3f6480', '#203549'],
  silk: ['#fffdf6', '#efe6d2', '#c3b69c'],
  ink: ['#6a6670', '#3a3640', '#1c1a1f'],
  stone: ['#c4bfb2', '#948e81', '#625d53'],
  hide: ['#a87050', '#7a4a34', '#42261a'],
  plum: ['#9a76a0', '#634768', '#34243a'],
  spirit: ['#f4fbf8', '#c3dcd8', '#7fa8ac'],
  ghost: ['#b9e4ea', '#5d99ab', '#294f6b'],
  skin: ['#f1ddbb', '#d9bd97', '#ab8a68'],
  corpse: ['#c3cfbb', '#94a38e', '#5f6e5c'],
  peak: ['#3f6480', '#4f9a7e', '#d8c59a'],
  far: ['#9fb8c4', '#c4d2c8', '#efe6cf'],
  brick: ['#9a9a92', '#74766f', '#4c4d48'],
  slab: ['#e6d8b4', '#d4c39b', '#bba77c'],
}

export default function Defs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {Object.entries(GRADIENTS).map(([name, [light, mid, dark]]) => (
          <linearGradient key={name} id={`g-${name}`} x1="0" y1="0" x2={name === 'iron' ? 1 : 0} y2="1">
            <stop offset="0" stopColor={light} />
            <stop offset="0.55" stopColor={mid} />
            <stop offset="1" stopColor={dark} />
          </linearGradient>
        ))}
        <pattern id="p-silk" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0.5H5M0 3H5" stroke="#a8915f" strokeWidth={0.5} opacity={0.18} />
          <path d="M1.5 0V5M4 0V5" stroke="#fffaf0" strokeWidth={0.5} opacity={0.35} />
        </pattern>
        <radialGradient id="g-sun">
          <stop offset="0" stopColor="#d8553a" />
          <stop offset="0.55" stopColor="#c4452f" />
          <stop offset="0.75" stopColor="#c4452f" stopOpacity="0.25" />
          <stop offset="1" stopColor="#c4452f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-glow">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}
