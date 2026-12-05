import type { PointerEvent as ReactPointerEvent } from 'react'

// 滑鼠按住拖曳捲動；觸控沿用瀏覽器原生捲動
export function dragScroll(e: ReactPointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse' || e.button !== 0) return
  const el = e.currentTarget
  const from = el.scrollTop + e.clientY
  const move = (m: PointerEvent) => {
    el.scrollTop = from - m.clientY
  }
  const up = () => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}
