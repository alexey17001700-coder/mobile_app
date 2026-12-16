// HUD-ядро JARVIS: объёмный орб с состояниями listening → processing → speaking.
// Уровень графики берётся из профиля устройства:
//   high/medium → WebGL-шейдер (OrbGL), low → Canvas2D (Orb2D), safe → статичный CSS/SVG.
// Если WebGL нет или шейдер не собрался — OrbGL сам уходит на Orb2D.
// Голосовой логики тут нет (шаг 7) — только визуальные состояния.

import { useCallback, useState } from 'react'
import OrbGL from './OrbGL.js'
import Orb2D from './Orb2D.js'
import OrbHud from './OrbHud.js'
import { useDeviceProfileOptional } from '../lib/DeviceProfileProvider.js'
import { PROFILE_SETTINGS } from '../lib/deviceProfile.js'

const STATES = {
  listening: { label: 'СЛУШАЮ', hint: 'канал открыт' },
  processing: { label: 'ОБРАБОТКА', hint: 'считаю запрос' },
  speaking: { label: 'ОТВЕЧАЮ', hint: 'выдаю ответ' }
}

const TICKS = 72
const CX = 100
const CY = 100

const QUALITY_NUM = { high: 3, medium: 2, low: 1, safe: 1 }

// Статичный орб для safe-профиля: чистый SVG/CSS, ни одного кадра анимации.
function StaticOrb() {
  return (
    <span className="orb__static" aria-hidden="true">
      <span className="orb__halo" />
      <svg className="orb__ticks" viewBox="0 0 200 200" stroke="currentColor" strokeLinecap="round">
        {Array.from({ length: TICKS }, (_, i) => {
          const major = i % 6 === 0
          const a = (i / TICKS) * Math.PI * 2 - Math.PI / 2
          const r1 = major ? 82 : 87
          const r2 = 96
          return (
            <line
              key={i}
              x1={CX + Math.cos(a) * r1}
              y1={CY + Math.sin(a) * r1}
              x2={CX + Math.cos(a) * r2}
              y2={CY + Math.sin(a) * r2}
              strokeWidth={major ? 1.7 : 0.8}
              opacity={major ? 0.8 : 0.35}
            />
          )
        })}
      </svg>
      <span className="orb__ring orb__ring--a" />
      <span className="orb__ring orb__ring--b" />
      <span className="orb__ring orb__ring--c" />
      <span className="orb__core" />
    </span>
  )
}

export default function HudCore({ state = 'listening', onCycle }) {
  const profile = useDeviceProfileOptional()
  const level = profile && profile.level ? profile.level : 'medium'
  const settings = (profile && profile.settings) || PROFILE_SETTINGS[level] || PROFILE_SETTINGS.medium
  const [pulseKey, setPulseKey] = useState(0)

  const mode = settings.orb || (level === 'safe' ? 'static' : level === 'low' ? '2d' : 'gl')
  const quality = QUALITY_NUM[level] || 2
  const dpr = Math.min(settings.dpr || 1, 2)
  const motion = settings.motion !== false

  const handleTap = useCallback(() => {
    setPulseKey((v) => v + 1)
    if (onCycle) onCycle()
  }, [onCycle])

  const info = STATES[state] || STATES.listening

  return (
    <button
      type="button"
      className={'orb orb--' + state + ' orb--' + mode}
      onClick={handleTap}
      aria-label={'Ядро JARVIS: ' + info.label}
    >
      <span className="orb__glow" aria-hidden="true" />

      {mode === 'gl' && (
        <OrbGL state={state} quality={quality} dpr={dpr} motion={motion} pulseKey={pulseKey} />
      )}
      {mode === '2d' && (
        <Orb2D state={state} quality={quality} dpr={dpr} motion={motion} pulseKey={pulseKey} />
      )}
      {mode === 'static' && <StaticOrb />}

      <OrbHud state={state} motion={motion} />

      <span className="orb__state">
        <span className="orb__state-label">{info.label}</span>
        <span className="orb__state-hint">{info.hint}</span>
      </span>
    </button>
  )
}

export { STATES as CORE_STATES }
