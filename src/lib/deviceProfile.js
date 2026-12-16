// Авто-детект возможностей телефона и подбор уровня графики.
// Никаких запросов разрешений. Каждый web API — через try/catch и feature-detection:
// если API нет или он бросает — берём безопасный дефолт, а не падаем в чёрный экран.

const KEY = 'jarvis.deviceProfile'

export const LEVELS = ['high', 'medium', 'low', 'safe']

// Что означает каждый уровень. Backdrop и CSS читают эти значения.
// orb: какой рендерер ядра включать — 'gl' (WebGL-шейдер), '2d' (Canvas2D), 'static' (SVG/CSS).
export const PROFILE_SETTINGS = {
  high: { stars: 130, blur: 18, dpr: 2, parallax: true, grid: true, nebula: true, radar: true, scan: true, motion: true, orb: 'gl' },
  medium: { stars: 70, blur: 12, dpr: 1.5, parallax: true, grid: true, nebula: true, radar: true, scan: true, motion: true, orb: 'gl' },
  low: { stars: 0, blur: 0, dpr: 1, parallax: false, grid: true, nebula: false, radar: false, scan: false, motion: true, orb: '2d' },
  safe: { stars: 0, blur: 0, dpr: 1, parallax: false, grid: false, nebula: false, radar: false, scan: false, motion: false, orb: 'static' }
}

function safe(fn, fallback) {
  try {
    const v = fn()
    return v === undefined || v === null ? fallback : v
  } catch (e) {
    return fallback
  }
}

function cssSupports(prop, value) {
  return safe(
    () => typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports(prop, value),
    false
  )
}

function canvasSupports(kind) {
  return safe(() => {
    const c = document.createElement('canvas')
    return !!c.getContext(kind)
  }, false)
}

export function detectDevice() {
  const nav = typeof navigator !== 'undefined' ? navigator : {}
  const win = typeof window !== 'undefined' ? window : {}
  const conn = safe(() => nav.connection || nav.mozConnection || nav.webkitConnection, null)

  return {
    cores: safe(() => nav.hardwareConcurrency, 0) || 0,
    memory: safe(() => nav.deviceMemory, 0) || 0,
    effectiveType: safe(() => (conn ? conn.effectiveType : ''), '') || '',
    downlink: safe(() => (conn ? conn.downlink : 0), 0) || 0,
    saveData: safe(() => !!(conn && conn.saveData), false),
    touchPoints: safe(() => nav.maxTouchPoints, 0) || 0,
    coarsePointer: safe(() => win.matchMedia('(pointer: coarse)').matches, false),
    noHover: safe(() => win.matchMedia('(hover: none)').matches, false),
    dpr: safe(() => win.devicePixelRatio, 1) || 1,
    width: safe(() => win.innerWidth, 0) || 0,
    height: safe(() => win.innerHeight, 0) || 0,
    orientation: safe(() => (win.screen && win.screen.orientation ? win.screen.orientation.type : ''), '') || '',
    reduceMotion: safe(() => win.matchMedia('(prefers-reduced-motion: reduce)').matches, false),
    darkScheme: safe(() => win.matchMedia('(prefers-color-scheme: dark)').matches, true),
    canvas2d: canvasSupports('2d'),
    webgl: canvasSupports('webgl') || canvasSupports('webgl2'),
    backdropFilter:
      cssSupports('backdrop-filter', 'blur(1px)') || cssSupports('-webkit-backdrop-filter', 'blur(1px)'),
    colorMix: cssSupports('color', 'color-mix(in srgb, red 50%, blue)'),
    dvh: cssSupports('height', '100dvh'),
    battery: null
  }
}

// Правила подбора. Сначала — «жёсткие» причины, потом ресурсы, потом запас на будущее.
export function pickProfile(d) {
  if (!d.canvas2d || !d.backdropFilter || !d.colorMix) return 'safe'
  if (d.reduceMotion) return 'low'
  if (d.saveData) return 'low'
  if (d.battery && d.battery.level <= 0.2 && !d.battery.charging) return 'low'

  const weakCores = d.cores > 0 && d.cores <= 4
  const weakRam = d.memory > 0 && d.memory <= 4
  const slowNet = d.effectiveType === 'slow-2g' || d.effectiveType === '2g'

  if (weakCores && weakRam) return 'low'
  if (weakCores || weakRam || slowNet) return 'medium'
  if (d.dpr > 2.5 && d.cores > 0 && d.cores <= 6) return 'medium'
  return 'high'
}

export function nextLower(level) {
  const i = LEVELS.indexOf(level)
  if (i < 0) return 'safe'
  return LEVELS[Math.min(i + 1, LEVELS.length - 1)]
}

export function readStored() {
  return safe(() => {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  }, null)
}

export function writeStored(data) {
  safe(() => window.localStorage.setItem(KEY, JSON.stringify(data)))
}

// Battery API есть не везде и он асинхронный — не ждём его дольше 1.5с.
export function readBattery() {
  return new Promise((resolve) => {
    const nav = typeof navigator !== 'undefined' ? navigator : {}
    const getBattery = nav.getBattery || nav.webkitGetBattery || nav.mozGetBattery
    if (typeof getBattery !== 'function') {
      resolve(null)
      return
    }
    let done = false
    const finish = (v) => {
      if (!done) {
        done = true
        resolve(v)
      }
    }
    safe(() => {
      getBattery
        .call(nav)
        .then((b) => finish({ level: b.level, charging: b.charging }))
        .catch(() => finish(null))
    }, null)
    setTimeout(() => finish(null), 1500)
  })
}

// FPS-watchdog: замеряем первые ~1.5с. Если кадры рвутся — понижаем уровень на лету.
// Долгий кадр = интервал больше 50мс (меньше 20 fps в этот момент).
export function measureFps(duration) {
  const ms = duration || 1500
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      resolve({ fps: 0, longFrames: 0, frames: 0 })
      return
    }
    let frames = 0
    let longFrames = 0
    let start = 0
    let prev = 0
    const tick = (t) => {
      if (!start) {
        start = t
        prev = t
      }
      const dt = t - prev
      prev = t
      frames += 1
      if (dt > 50) longFrames += 1
      if (t - start < ms) {
        window.requestAnimationFrame(tick)
      } else {
        const secs = Math.max(0.001, (t - start) / 1000)
        resolve({ fps: Math.round(frames / secs), longFrames, frames })
      }
    }
    window.requestAnimationFrame(tick)
  })
}

// Уровень уходит в DOM: CSS гасит тяжёлые слои, Backdrop читает числа из PROFILE_SETTINGS.
export function applyProfileToDom(level) {
  const s = PROFILE_SETTINGS[level] || PROFILE_SETTINGS.low
  safe(() => {
    const root = document.documentElement
    root.setAttribute('data-quality', level)
    root.style.setProperty('--fui-blur', (s.blur ? s.blur : 0) + 'px')
    root.style.setProperty('--fui-dpr', String(s.dpr))
    root.style.setProperty('--fui-motion', s.motion ? '1' : '0')
  })
  return s
}
