// HUD-ядро JARVIS (шаг 2/8): светящийся орб с пульсацией.
// Состояния: idle → listening → processing → speaking.
// Цвет — только из токенов: --accent (норма) и --accent-2 (обработка). Новых hex нет.

const LABEL = {
  idle: 'ожидание',
  listening: 'слушаю',
  processing: 'обработка',
  speaking: 'говорю'
}

export default function Core({ state = 'idle', value = null, label, size = 176, onClick }) {
  const safe = LABEL[state] ? state : 'idle'
  const text = label || LABEL[safe]

  const onKeyDown = (e) => {
    if (!onClick) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick(e)
    }
  }

  return (
    <div
      className={`core core--${safe}`}
      style={{ '--core-size': `${size}px` }}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? `Ядро JARVIS: ${text}` : undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <span className="core__halo" aria-hidden="true" />
      <span className="core__ticks" aria-hidden="true" />
      <span className="core__ring core__ring--a" aria-hidden="true" />
      <span className="core__ring core__ring--b" aria-hidden="true" />
      <span className="core__orb" aria-hidden="true" />
      <span className="core__readout">
        {value != null ? <span className="core__value">{value}%</span> : null}
        <span className="core__label">{text}</span>
      </span>
    </div>
  )
}
