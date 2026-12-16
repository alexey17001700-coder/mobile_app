import { useEffect, useRef } from 'react'
import { useDeviceProfile } from '../lib/DeviceProfileProvider.js'

// Живой фон JARVIS: звёздное поле (canvas) + туманность + 3D-сетка + радарные кольца + сканирующая линия.
// Смысл не в декоре ради декора: под стеклянными окнами должна быть ГЛУБИНА.
// Если за стеклом ровный фон — backdrop-filter размывает пустоту и эффекта стекла нет.
export default function Backdrop({ accent }) {
  const canvasRef = useRef(null)
  // Профиль устройства: сколько звёзд рисовать, какой DPR, нужен ли параллакс.
  // На слабом телефоне stars = 0 → canvas-цикл не запускается вообще,
  // глубину даёт CSS-слой .fui-bg__grid.
  const { settings } = useDeviceProfile()
  const settingsRef = useRef(settings)
  settingsRef.current = settings
  // Цвет звёзд приходит пропом из App (--accent меняется в «Ещё»).
  // Через ref — чтобы смена акцента не перезапускала canvas-цикл.
  const accentRef = useRef(accent)

  useEffect(() => {
    accentRef.current = accent
  }, [accent])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    // Уважаем системную настройку «меньше движения»: рисуем один кадр и не крутим цикл.
    const reduce =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const dpr = Math.min(window.devicePixelRatio || 1, settingsRef.current.dpr || 1)
    let w = 0
    let h = 0
    let raf = 0
    let px = 0
    let py = 0
    let lastX = 99
    let lastY = 99
    let color = ''

    // У каждой звезды своя «глубина» z: от неё зависит размер, яркость и амплитуда параллакса.
    const stars = Array.from({ length: settingsRef.current.stars || 0 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.25 + Math.random() * 0.75,
      r: 0.5 + Math.random() * 1.4,
      ph: Math.random() * Math.PI * 2
    }))

    // Цвет звёзд = токен --accent (проп или вычисленный стиль). Своего hex не заводим.
    const readAccent = () => {
      if (accentRef.current) return accentRef.current
      const v = getComputedStyle(document.documentElement).getPropertyValue('--accent')
      return v.trim() || 'white'
    }

    const resize = () => {
      w = canvas.clientWidth || window.innerWidth
      h = canvas.clientHeight || window.innerHeight
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (time) => {
      if (!color) color = readAccent()

      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = color

      const t = time / 1000
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i]
        const twinkle = Math.max(0, 0.4 + 0.6 * Math.sin(t * 1.15 + s.ph))
        const drift = (s.y + t * 0.004 * s.z) % 1
        const par = settingsRef.current.parallax ? 24 : 0
        const x = s.x * w + px * s.z * par
        const y = drift * h + py * s.z * par
        ctx.globalAlpha = twinkle * (0.22 + 0.7 * s.z)
        ctx.beginPath()
        ctx.arc(x, y, s.r * (0.6 + s.z * 0.8), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      // Параллакс отдаём в CSS через переменные — их читают стеклянные панели.
      // Пишем только при реальном сдвиге, иначе браузер пересчитывает стили каждый кадр.
      const rx = Math.round(px * 200) / 200
      const ry = Math.round(py * 200) / 200
      if (rx !== lastX || ry !== lastY) {
        lastX = rx
        lastY = ry
        const root = document.documentElement
        root.style.setProperty('--px', String(rx))
        root.style.setProperty('--py', String(ry))
      }

      if (!reduce) raf = requestAnimationFrame(draw)
    }

    const onMove = (e) => {
      px = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
      py = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
    }

    resize()
    color = readAccent()
    window.addEventListener('resize', resize)
    if (settingsRef.current.parallax) window.addEventListener('pointermove', onMove)
    if (stars.length > 0) raf = requestAnimationFrame(draw)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [settings.stars, settings.dpr, settings.parallax])

  return (
    <div className="fui-bg" aria-hidden="true">
      <div className="fui-bg__layer fui-bg__nebula" />
      <div className="fui-bg__layer fui-bg__grid" />
      <div className="fui-bg__layer fui-bg__radar">
        <span className="fui-bg__ring" />
        <span className="fui-bg__ring" />
        <span className="fui-bg__ring" />
      </div>
      <canvas ref={canvasRef} className="fui-bg__stars" />
      <span className="fui-bg__scan" />
      <div className="fui-bg__fade" />
    </div>
  )
}
