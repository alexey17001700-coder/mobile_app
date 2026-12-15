import { useEffect, useRef } from 'react'

// Живой фон под стеклом (шаг 2/8): звёздное поле + радарные кольца + перспективная сетка + туманность.
// Чистый canvas, без зависимостей и без внешних API.
// Цвета берём из токенов (--accent / --accent-2) через getComputedStyle — новых hex в компоненте нет.
// Нужен реальный слой под панелями, иначе backdrop-filter размывать нечего (правило AGENTS.md).

const TOKEN_FALLBACK = { accent: '#00E5FF', accent2: '#FF2D95' }

const toRgb = (value, fallback) => {
  const raw = String(value == null ? '' : value).trim()
  const hex = raw.startsWith('#') ? raw.slice(1) : ''
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex
  if (full.length !== 6 || /[^0-9a-f]/i.test(full)) return fallback
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const readVar = (name, fallback) => {
  if (typeof window === 'undefined' || !window.getComputedStyle) return fallback
  const v = window.getComputedStyle(document.documentElement).getPropertyValue(name)
  return v && v.trim() ? v.trim() : fallback
}

export default function Backdrop({ accent = null, accent2 = null }) {
  const canvasRef = useRef(null)
  const colors = useRef({ accent, accent2 })
  colors.current = { accent, accent2 }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const A0 = toRgb(readVar('--accent', TOKEN_FALLBACK.accent), [0, 229, 255])
    const B0 = toRgb(readVar('--accent-2', TOKEN_FALLBACK.accent2), [255, 45, 149])

    const mq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null
    let reduce = mq ? mq.matches : false
    const onMq = (e) => {
      reduce = e.matches
    }
    if (mq && mq.addEventListener) mq.addEventListener('change', onMq)

    let w = 0
    let h = 0
    let stars = []

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth || window.innerWidth || 360
      h = canvas.clientHeight || window.innerHeight || 640
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.max(60, Math.min(220, Math.round((w * h) / 9000)))
      stars = new Array(count).fill(0).map(() => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random(),
        tw: Math.random() * Math.PI * 2,
        sp: 0.05 + Math.random() * 0.12
      }))
    }

    resize()

    let ro = null
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(resize)
      ro.observe(canvas)
    } else {
      window.addEventListener('resize', resize)
    }

    let raf = 0
    let t = 0

    const draw = () => {
      const c = colors.current
      const a = c.accent ? toRgb(c.accent, A0) : A0
      const b = c.accent2 ? toRgb(c.accent2, B0) : B0
      const step = reduce ? 0 : 1
      t = (t + step) % 1000000

      ctx.clearRect(0, 0, w, h)

      const cx = w / 2
      const cy = h * 0.34

      // --- 1. звёздное поле: медленный дрейф вниз + мерцание ---
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i]
        s.y += s.sp * (0.5 + s.z) * step
        if (s.y > h + 6) {
          s.y = -6
          s.x = Math.random() * w
        }
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.012 + s.tw))
        const alpha = (0.1 + s.z * 0.45) * tw
        ctx.beginPath()
        ctx.fillStyle = `rgba(${a[0]},${a[1]},${a[2]},${alpha.toFixed(3)})`
        ctx.arc(s.x, s.y, 0.5 + s.z * 1.5, 0, Math.PI * 2)
        ctx.fill()
      }

      // --- 2. радарные кольца от ядра ---
      const RINGS = 3
      const period = 420
      for (let i = 0; i < RINGS; i++) {
        const p = ((t + i * (period / RINGS)) % period) / period
        const r = p * Math.max(w, h) * 0.62
        const alpha = (1 - p) * 0.16
        if (alpha <= 0.004) continue
        ctx.beginPath()
        ctx.strokeStyle = `rgba(${a[0]},${a[1]},${a[2]},${alpha.toFixed(3)})`
        ctx.lineWidth = 1
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.stroke()
      }

      // луч радара
      const ang = (t * 0.006) % (Math.PI * 2)
      const reach = 260
      const sweep = ctx.createLinearGradient(
        cx,
        cy,
        cx + Math.cos(ang) * reach,
        cy + Math.sin(ang) * reach
      )
      sweep.addColorStop(0, `rgba(${b[0]},${b[1]},${b[2]},0.18)`)
      sweep.addColorStop(1, `rgba(${b[0]},${b[1]},${b[2]},0)`)
      ctx.beginPath()
      ctx.strokeStyle = sweep
      ctx.lineWidth = 2
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + Math.cos(ang) * reach, cy + Math.sin(ang) * reach)
      ctx.stroke()

      // --- 3. перспективная сетка внизу ---
      const horizon = h * 0.66
      ctx.lineWidth = 1
      ctx.strokeStyle = `rgba(${a[0]},${a[1]},${a[2]},0.07)`
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath()
        ctx.moveTo(cx + i * (w / 12), horizon)
        ctx.lineTo(cx + i * (w / 3.2), h)
        ctx.stroke()
      }
      const LINES = 9
      for (let i = 0; i < LINES; i++) {
        const p = ((i + t * 0.0018) % LINES) / LINES
        const y = horizon + Math.pow(p, 2.1) * (h - horizon)
        ctx.strokeStyle = `rgba(${a[0]},${a[1]},${a[2]},${(0.03 + 0.07 * p).toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      // --- 4. туманность (медленный дрейф) ---
      const nx = cx + Math.sin(t * 0.003) * w * 0.22
      const ny = h * 0.72 + Math.cos(t * 0.0024) * 40
      const neb = ctx.createRadialGradient(nx, ny, 0, nx, ny, Math.max(w, h) * 0.45)
      neb.addColorStop(0, `rgba(${b[0]},${b[1]},${b[2]},0.07)`)
      neb.addColorStop(1, `rgba(${b[0]},${b[1]},${b[2]},0)`)
      ctx.fillStyle = neb
      ctx.fillRect(0, 0, w, h)
    }

    let needsRedraw = true
    const loop = () => {
      if (reduce) {
        if (needsRedraw) {
          draw()
          needsRedraw = false
        }
      } else {
        draw()
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      if (ro) ro.disconnect()
      else window.removeEventListener('resize', resize)
      if (mq && mq.removeEventListener) mq.removeEventListener('change', onMq)
    }
  }, [])

  return <canvas ref={canvasRef} className="jarvis-bg" aria-hidden="true" />
}
