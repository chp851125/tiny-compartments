// 滑鼠按住拖曳即可捲動任何可捲區域；觸控沿用瀏覽器原生捲動
const scrollable = (el: Element | null): Element | null => {
  for (; el; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el
  }
  return null
}

const swallow = (e: Event) => {
  e.stopPropagation()
  e.preventDefault()
}

export function installDragScroll() {
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const target = e.target as Element
    if (target.closest('.item i')) return
    const el = scrollable(target)
    if (!el) return
    const from = el.scrollTop + e.clientY
    let moved = false
    const move = (m: PointerEvent) => {
      moved ||= Math.abs(m.clientY - e.clientY) > 6
      if (moved) el.scrollTop = from - m.clientY
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      if (!moved) return
      // 拖曳捲動後放開不觸發點擊
      window.addEventListener('click', swallow, true)
      setTimeout(() => window.removeEventListener('click', swallow, true))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  })
}
