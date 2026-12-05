// 兵器圖示共用的水墨筆觸濾鏡與濃淡墨色
const WASHES = {
  wood: ['#3e352c', '#8d735a', '#c2ac8e'],
  iron: ['#3b4041', '#7f8785', '#c9cdc6'],
  pale: ['#d8d2c2', '#f4f1e8', '#fbf9f3'],
  red: ['#5e211a', '#9c3b2e', '#cc7a64'],
  gold: ['#8a6a2c', '#c9a24e', '#e6cf98'],
  jade: ['#34564a', '#6f9a82', '#bcd3c2'],
}

export default function InkDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {Object.entries(WASHES).map(([name, [dark, mid, light]]) => (
          <linearGradient key={name} id={`wash-${name}`} x1="0" y1="1" x2="0.8" y2="0">
            <stop offset="0" stopColor={dark} />
            <stop offset="0.55" stopColor={mid} />
            <stop offset="1" stopColor={light} />
          </linearGradient>
        ))}
        <filter id="ink-brush" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="ink-bleed" x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="11" xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
    </svg>
  )
}
