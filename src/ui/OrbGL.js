// Объёмное ядро JARVIS на WebGL (шейдер из orbShaders.js).
// Без Three.js: полный экран — один треугольник, вся картинка в фрагментном шейдере.
// Так нет ни новой зависимости в package.json, ни риска для сборки в CI.
//
// Живучесть:
//   - контекст и компиляция шейдера в try/catch; не получилось → null → Canvas2D fallback;
//   - blend SRC_ALPHA/ONE — аддитивное свечение без пост-обработки;
//   - DPR ограничен профилем устройства (не 3-4 на «флагмане»);
//   - visibilitychange → цикл на паузу;
//   - prefers-reduced-motion → uMotion = 0.

import { useEffect, useRef, useState } from 'react'
import { ORB_VERT, ORB_FRAG } from './orbShaders.js'
import Orb2D from './Orb2D.js'

const STATE_INDEX = { listening: 0, processing: 1, speaking: 2 }

// Цвета берём из токенов (tokens.css), а не хардкодим: правило AGENTS.md.
function readTokenRgb(name, fallback) {
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    const m = /^#([0-9a-fA-F]{6})$/.exec(raw)
    if (!m) return fallback
    const n = parseInt(m[1], 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  } catch (e) {
    return fallback
  }
}

function compileShader(gl, type, src) {
  const sh = gl.createShader(type)
  if (!sh) throw new Error('createShader вернул null')
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh) || 'без лога'
    gl.deleteShader(sh)
    throw new Error('компиляция шейдера: ' + log)
  }
  return sh
}

export function createOrbRenderer(canvas, quality) {
  let gl = null
  try {
    const attrs = {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: false
    }
    gl = canvas.getContext('webgl2', attrs) || canvas.getContext('webgl', attrs)
  } catch (e) {
    gl = null
  }
  if (!gl) return null

  let loc = null
  try {
    const vs = compileShader(gl, gl.VERTEX_SHADER, ORB_VERT)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, ORB_FRAG)
    const prog = gl.createProgram()
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error('линковка программы: ' + (gl.getProgramInfoLog(prog) || 'без лога'))
    }
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    loc = {
      res: gl.getUniformLocation(prog, 'uRes'),
      time: gl.getUniformLocation(prog, 'uTime'),
      state: gl.getUniformLocation(prog, 'uState'),
      pulse: gl.getUniformLocation(prog, 'uPulse'),
      quality: gl.getUniformLocation(prog, 'uQuality'),
      motion: gl.getUniformLocation(prog, 'uMotion'),
      accent: gl.getUniformLocation(prog, 'uAccent'),
      accent2: gl.getUniformLocation(prog, 'uAccent2')
    }

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
    gl.clearColor(0, 0, 0, 0)
  } catch (e) {
    return null
  }

  const accent = readTokenRgb('--accent', [0, 0.898, 1])
  const accent2 = readTokenRgb('--accent-2', [1, 0.176, 0.584])

  let w = 0
  let h = 0
  let dpr = 1
  let elapsed = 0
  let prev = 0
  let pulse = 0
  let state = 0
  let motion = 1
  let q = quality || 3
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
    gl.viewport(0, 0, w, h)
  }

  function frame(now) {
    if (!running) return
    if (!prev) prev = now
    const dt = Math.min(0.05, (now - prev) / 1000)
    prev = now
    elapsed += dt
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.6)

    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(loc.res, w, h)
    gl.uniform1f(loc.time, elapsed)
    gl.uniform1f(loc.state, state)
    gl.uniform1f(loc.pulse, pulse)
    gl.uniform1f(loc.quality, q)
    gl.uniform1f(loc.motion, motion)
    gl.uniform3fv(loc.accent, accent)
    gl.uniform3fv(loc.accent2, accent2)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    raf = requestAnimationFrame(frame)
  }

  resize()

  return {
    resize,
    setDpr(next) {
      dpr = Math.max(1, Math.min(2, next || 1))
      resize()
    },
    setQuality(next) {
      q = next || 3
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
      try {
        const lose = gl.getExtension('WEBGL_lose_context')
        if (lose) lose.loseContext()
      } catch (e) {
        // контекст уже потерян — это не ошибка приложения
      }
    }
  }
}

export default function OrbGL({ state = 'listening', quality = 3, dpr = 2, motion = true, pulseKey = 0 }) {
  const canvasRef = useRef(null)
  const apiRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (failed) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const api = createOrbRenderer(canvas, quality)
    if (!api) {
      // WebGL нет или шейдер не собрался — уходим на Canvas2D, а не в чёрный экран.
      setFailed(true)
      return undefined
    }

    apiRef.current = api
    api.setDpr(dpr)
    api.setQuality(quality)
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
    // создаём рендерер один раз; параметры дальше идут отдельными эффектами
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed])

  useEffect(() => {
    if (apiRef.current) apiRef.current.setState(state)
  }, [state])

  useEffect(() => {
    if (apiRef.current) apiRef.current.setQuality(quality)
  }, [quality])

  useEffect(() => {
    if (apiRef.current) apiRef.current.setDpr(dpr)
  }, [dpr])

  useEffect(() => {
    if (apiRef.current) apiRef.current.setMotion(motion)
  }, [motion])

  useEffect(() => {
    if (apiRef.current && pulseKey) apiRef.current.pulse()
  }, [pulseKey])

  if (failed) {
    return <Orb2D state={state} quality={quality} dpr={dpr} motion={motion} pulseKey={pulseKey} />
  }

  return <canvas ref={canvasRef} className="orb__gl" aria-hidden="true" />
}
