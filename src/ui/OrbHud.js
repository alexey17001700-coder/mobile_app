// HUD-обвязка вокруг ядра: тонкие дуги + живая телеметрия моноширинным шрифтом.
// Значения обновляем через textContent по refs, а не через setState —
// иначе React перерисовывал бы дерево 9 раз в секунду.

import { useEffect, useRef } from 'react'

const CHANNELS = [
  { k: 'RX', base: 48.2, amp: 7.5, dec: 1 },
  { k: 'TX', base: 12.0, amp: 3.4, dec: 1 },
  { k: 'SYNC', base: 0.87, amp: 0.09, dec: 2 },
  { k: 'FREQ', base: 2.41, amp: 0.34, dec: 2 },
  { k: 'ENTROPY', base: 0.31, amp: 0.14, dec: 2 }
]

// Состояние меняет темп телеметрии: обработка «считает» быстрее.
const STATE_SPEED = { listening: 1, processing: 2.6, speaking: 1.7 }

function fmt(v, dec) {
  const s = Math.abs(v).toFixed(dec)
  const parts = s.split('.')
  const int = parts[0].length < 2 ? '0'.repeat(2 - parts[0].length) + parts[0] : parts[0]
  return parts[1] ? int + '.' + parts[1] : int
}

export default function OrbHud({ state = 'listening', motion = true }) {
  const refs = useRef([])
  const raf = useRef(0)

  useEffect(() => {
    const nodes = refs.current
    if (!nodes.length) return undefined

    if (!motion) {
      CHANNELS.forEach((c, i) => {
        const el = nodes[i]
        if (el) el.textContent = fmt(c.base, c.dec)
      })
      return undefined
    }

    const speed = STATE_SPEED[state] || 1
    let start = 0
    let last = 0

    const tick = (now) => {
      if (!start) start = now
      const t = (now - start) / 1000
      if (now - last > 110) {
        last = now
        for (let i = 0; i < CHANNELS.length; i++) {
          const c = CHANNELS[i]
          const el = nodes[i]
          if (!el) continue
          const drift = Math.sin(t * (0.6 + i * 0.23) * speed + i * 1.7)
          const jitter = Math.sin(t * (3.1 + i) * speed + i) * 0.25
          el.textContent = fmt(c.base + c.amp * (drift * 0.8 + jitter * 0.2), c.dec)
        }
      }
      raf.current = requestAnimationFrame(tick)
    }

    raf.current = requestAnimationFrame(tick)
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current)
      raf.current = 0
    }
  }, [state, motion])

  return (
    <span className="orb__hud" aria-hidden="true">
      <svg className="orb__hud-arcs" viewBox="0 0 200 200">
        <circle className="orb__hud-arc orb__hud-arc--a" cx="100" cy="100" r="93" />
        <circle className="orb__hud-arc orb__hud-arc--b" cx="100" cy="100" r="86" />
        <circle className="orb__hud-arc orb__hud-arc--c" cx="100" cy="100" r="64" />
      </svg>

      <span className="orb__telemetry">
        {CHANNELS.map((c, i) => (
          <span className="orb__telemetry-row" key={c.k}>
            <span className="orb__telemetry-k">{c.k}</span>
            <span
              className="orb__telemetry-v"
              ref={(el) => {
                refs.current[i] = el
              }}
            >
              {fmt(c.base, c.dec)}
            </span>
          </span>
        ))}
      </span>
    </span>
  )
}
