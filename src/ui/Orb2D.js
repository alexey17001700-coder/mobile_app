// Canvas2D-ядро: уровень low и страховка, если WebGL недоступен.
// Слои: ореол → ядро → наклонные орбиты → засечки → импульс. Аддитивно (lighter),
// без blur и без шейдеров — работает даже на слабом WebView.

import { useEffect, useRef, useState } from 'react'

const STATE_INDEX = { listening: 0, processing: 1, speaking: 2 }

function readToken(name, fallback) {
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    const m = /^#([0-9a-fA-F]{6})$/.exec(raw)
    if (!m) return fallback
    const n = parseInt(m[1], 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  } catch (e) {
    return fallback
  }
}

const rgba = (c, a) => 'rgba(' + c[0] + ', ' + c[1] + ', ' + c[2] + ', ' + a + ')'

export function createOrb2DRenderer(canvas) {
  let ctx = null
  try {
    ctx = canvas.getContext('2d')
  } catch (e) {
    ctx = null
  }
  if (!ctx) return null

  const accent = readToken('--accent', [0, 229, 255])
  const accent2 = readToken('--accent-2', [255, 45, 149])

  let w = 0
  let h = 0
  let dpr = 1
  let elapsed = 0
  let prev = 0
  let pulse = 0
  let state = 0
  let motion = 1
  let raf = 0
  let running = false

  function resize() {
    const rect = canvas.getBoundingClientRect()
    const cssW = Math.max(1, Math.round(rect.width || canvas.clientWidth || 236))
    const cssH = Math.max(1, Math.round(rect.height || canvas.clientHeight || 236))
    const pw = Math.max(1, Math.round(cssW * dpr))
    const ph = Math.max(1, Math.round(cssH * dpr))
    if (pw === w && ph === h) return
    w = pw
    h = ph
    canvas.width = w
    canvas.height = h
  }

  function draw() {
    const cx = w / 2
    const cy = h / 2
    const R = Math.min(w, h) / 2
    const t = elapsed
    const main = state === 2 ? accent2 : accent

    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'

    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, R)
    halo.addColorStop(0, rgba(main, 0.34))
    halo.addColorStop(0.45, rgba(main, 0.1))
    halo.addColorStop(1, rgba(main, 0))
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.fill()

    const coreR = R * (0.42 + 0.03 * Math.sin(t * 1.6 * (1 + state * 0.5)))
    const core = ctx.createRadialGradient(cx - coreR * 0.15, cy - coreR * 0.2, 0, cx, cy, coreR)
    core.addColorStop(0, rgba([255, 255, 255], 0.5))
    core.addColorStop(0.35, rgba(main, 0.75))
    core.addColorStop(1, rgba(main, 0))
    ctx.fillStyle = core
    ctx.beginPath()
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2)
    ctx.fill()

    for (let i = 0; i < 3; i++) {
      const rr = R * (0.62 + i * 0.13)
      const squash = 0.34 + i * 0.2
      const rot = t * (0.25 + i * 0.18) * (1 + state * 0.7)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rot)
      ctx.scale(1, squash)
      ctx.strokeStyle = rgba(i === 1 ? accent2 : accent, 0.5 - i * 0.1)
      ctx.lineWidth = Math.max(1, dpr * 0.9)
      ctx.setLineDash([R * 0.5, R * 0.32])
      ctx.lineDashOffset = -t * 40 * (1 + i * 0.4)
      ctx.beginPath()
      ctx.arc(0, 0, rr, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }
    ctx.setLineDash([])

    ctx.strokeStyle = rgba(accent, 0.35)
    ctx.lineWidth = Math.max(1, dpr * 0.7)
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2 - Math.PI / 2 + t * 0.06
      const major = i % 6 === 0
      const r1 = R * (major ? 0.9 : 0.94)
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1)
      ctx.lineTo(cx + Math.cos(a) * R * 0.99, cy + Math.sin(a) * R * 0.99)
      ctx.stroke()
    }

    if (pulse > 0) {
      ctx.strokeStyle = rgba(accent, pulse * 0.8)
      ctx.lineWidth = Math.max(1, dpr * 1.4)
      ctx.beginPath()
      ctx.arc(cx, cy, R * (1 - pulse) * 0.95, 0, Math.PI * 2)
      ctx.stroke()
    }

    ctx.globalCompositeOperation = 'source-over'
  }

  function frame(now) {
    if (!running) return
    if (!prev) prev = now
    const dt = Math.min(0.05, (now - prev) / 1000)
    prev = now
    if (motion) elapsed += dt
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.6)
    draw()
    raf = requestAnimationFrame(frame)
  }

  resize()

  return {
    resize,
    setDpr(next) {
      dpr = Math.max(1, Math.min(2, next || 1))
      resize()
    },
    setQuality() {
      // Canvas2D-ветка одинакова для low/safe-порогов — параметр принимаем для общего API
    },
    setState(name) {
      state = STATE_INDEX[name] || 0
    },
    setMotion(on) {
      motion = on ? 1 : 0
    },
    pulse() {
      pulse = 1
    },
    start() {
      if (running) return
      running = true
      prev = 0
      raf = requestAnimationFrame(frame)
    },
    stop() {
      running = false
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    },
    dispose() {
      this.stop()
    }
  }
}

export default function Orb2D({ state = 'listening', quality = 1, dpr = 1, motion = true, pulseKey = 0 }) {
  const canvasRef = useRef(null)
  const apiRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (failed) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const api = createOrb2DRenderer(canvas)
    if (!api) {
      setFailed(true)
      return undefined
    }

    apiRef.current = api
    api.setDpr(dpr)
    api.setState(state)
    api.setMotion(motion)
    api.start()

    let ro = null
    try {
      if (typeof ResizeObserver === 'function') {
        ro = new ResizeObserver(() => api.resize())
        ro.observe(canvas)
      }
    } catch (e) {
      ro = null
    }
    const onResize = () => api.resize()
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)

    const onVis = () => {
      if (document.hidden) api.stop()
      else api.start()
    }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
      if (ro) ro.disconnect()
      api.dispose()
      apiRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed])

  useEffect(() => {
    if (apiRef.current) apiRef.current.setState(state)
  }, [state])

  useEffect(() => {
    if (apiRef.current) apiRef.current.setDpr(dpr)
  }, [dpr])

  useEffect(() => {
    if (apiRef.current) apiRef.current.setMotion(motion)
  }, [motion])

  useEffect(() => {
    if (apiRef.current && pulseKey) apiRef.current.pulse()
  }, [pulseKey])

  // 2d-контекста нет вообще — отдаём статичное CSS-ядро, экран не пустой
  if (failed) return <span className="orb__core orb__core--static" aria-hidden="true" />

  return <canvas ref={canvasRef} className="orb__gl" aria-hidden="true" />
}
