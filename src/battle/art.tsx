import { memo } from 'react'
import { art } from '../assets'
import { ENEMIES, FIELD } from './data'
import type { EnemyKind } from './data'

export const Road = memo(function Road() {
  const width = 500
  const height = (width * 1344) / 756
  const x = (FIELD.width - width) / 2
  const y = -288
  return (
    <g>
      <image href={art('bg-battle')} x={x} y={y} width={width} height={height} />
      {/* 高螢幕上方以鏡像接續 */}
      <image href={art('bg-battle')} x={x} y={-y} width={width} height={height} transform="scale(1 -1)" />
    </g>
  )
})

export const Wall = memo(function Wall() {
  const width = FIELD.width + 20
  const height = (width * 514) / 1200
  return <image href={art('wall')} x={-10} y={FIELD.height - height} width={width} height={height} />
})

export const Hero = memo(function Hero() {
  return (
    <g transform={`translate(${FIELD.width / 2} ${FIELD.wallY})`}>
      <ellipse cy={101} rx={28} ry={5} fill="#2a1a12" opacity={0.3} />
      <image href={art('hero')} x={-36} y={-24} width={72} height={128} />
    </g>
  )
})

export function EnemyArt({ kind }: { kind: EnemyKind }) {
  const r = ENEMIES[kind].radius
  return (
    <g>
      <ellipse cy={r * 1.4} rx={r} ry={r * 0.25} fill="#2a1a12" opacity={0.25} />
      <image href={art(`enemy-${kind}`)} x={-r * 1.9} y={-r * 2} width={r * 3.8} height={r * 3.5} preserveAspectRatio="xMidYMax meet" />
    </g>
  )
}
