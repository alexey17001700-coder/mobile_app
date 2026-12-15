import { useEffect, useRef } from 'react'
import { springTo } from '../lib/spring.js'

/**
 * Драг с инерцией для строки списка.
 * Отпустил за порогом или с высокой скоростью — строка улетает и удаляется.
 * Не дотянул — пружина возвращает её на место с overshoot.
 */
export function useDragDismiss({ onDismiss, threshold = 96, flyTo = 420 }) {
  const el = useRef(null)
  const st = useRef({ x: 0, px: 0, pt: 0, v: 0, active: false })
  const cancel = useRef(null)

  const stop = () => {
    if (cancel.current) {
      cancel.current()
      cancel.current = null
    }
  }

  const setX = (x) => {
    st.current.x = x
    const node = el.current
    if (!node) return
    node.style.transform = `translate3d(${x}px,0,0)`
    node.style.setProperty('--drag', String(Math.min(Math.abs(x) / threshold, 1)))
  }

  const onPointerDown = (e) => {
    stop()
    const node = el.current
    if (!node) return
    st.current.active = true
    st.current.px = e.clientX
    st.current.pt = performance.now()
    st.current.v = 0
    node.style.transition = 'none'
    if (node.setPointerCapture) node.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e) => {
    if (!st.current.active) return
    const dx = e.clientX - st.current.px
    const now = performance.now()
    const dt = Math.max(now - st.current.pt, 1)
    st.current.v = ((dx - st.current.x) / dt) * 1000
    st.current.pt = now
    setX(dx)
  }

  const onPointerUp = () => {
    if (!st.current.active) return
    st.current.active = false

    const x = st.current.x
    const v = st.current.v
    const escape = Math.abs(x) > threshold || Math.abs(v) > 700

    if (escape) {
      const dir = (x !== 0 ? Math.sign(x) : Math.sign(v)) || 1
      cancel.current = springTo({
        from: x,
        to: dir * flyTo,
        stiffness: 90,
        damping: 18,
        onFrame: setX,
        onDone: () => {
          const node = el.current
          if (node) node.style.opacity = '0'
          if (onDismiss) onDismiss()
        }
      })
    } else {
      cancel.current = springTo({
        from: x,
        to: 0,
        onFrame: setX,
        onDone: () => {
          cancel.current = null
        }
      })
    }
  }

  useEffect(() => stop, [])

  return { ref: el, onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp }
}
