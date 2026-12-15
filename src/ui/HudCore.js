// HUD-ядро JARVIS: орб с состояниями listening → processing → speaking.
// Логики голоса тут нет (шаг 7) — только визуальные состояния, которые принимает проп state.

const STATES = {
  listening: { label: 'СЛУШАЮ', hint: 'канал открыт' },
  processing: { label: 'ОБРАБОТКА', hint: 'считаю запрос' },
  speaking: { label: 'ОТВЕЧАЮ', hint: 'выдаю ответ' }
}

const TICKS = 72
const CX = 100
const CY = 100

export default function HudCore({ state = 'listening', onCycle }) {
  const info = STATES[state] || STATES.listening

  return (
    <button
      type="button"
      className={`orb orb--${state}`}
      onClick={onCycle}
      aria-label={`Ядро JARVIS: ${info.label}`}
    >
      <span className="orb__halo" aria-hidden="true" />

      <svg className="orb__ticks" viewBox="0 0 200 200" aria-hidden="true" stroke="currentColor" strokeLinecap="round">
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

      <span className="orb__ring orb__ring--a" aria-hidden="true" />
      <span className="orb__ring orb__ring--b" aria-hidden="true" />
      <span className="orb__ring orb__ring--c" aria-hidden="true" />
      <span className="orb__core" aria-hidden="true" />

      <span className="orb__state">
        <span className="orb__state-label">{info.label}</span>
        <span className="orb__state-hint">{info.hint}</span>
      </span>
    </button>
  )
}

export { STATES as CORE_STATES }
