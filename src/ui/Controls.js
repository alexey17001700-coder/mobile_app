import { useId } from 'react'

// Кастомные контролы. Никаких дефолтных кнопок и инпутов — правило AGENTS.md.
export function Btn({ variant = 'primary', block = false, className = '', children, ...rest }) {
  const cls = ['btn', `btn--${variant}`, block ? 'btn--block' : '', className]
    .filter(Boolean)
    .join(' ')
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  )
}

export function Switch({ checked, onChange, label, hint }) {
  const id = useId()
  return (
    <label className="sw" htmlFor={id}>
      <span className="sw__text">
        <span className="sw__label">{label}</span>
        {hint ? <span className="sw__hint">{hint}</span> : null}
      </span>
      <input
        id={id}
        type="checkbox"
        className="sw__input"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="sw__track" aria-hidden="true">
        <span className="sw__knob" />
      </span>
    </label>
  )
}

export function Chip({ active = false, children, ...rest }) {
  return (
    <button type="button" className={`chip ${active ? 'is-active' : ''}`} {...rest}>
      {children}
    </button>
  )
}

export function Bar({ value = 0, label, right }) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className="bar">
      {label || right ? (
        <div className="bar__head">
          <span>{label}</span>
          <span className="mono">{right ?? `${Math.round(v)}%`}</span>
        </div>
      ) : null}
      <div className="bar__track">
        <div className="bar__fill" style={{ width: `${v}%` }} />
      </div>
    </div>
  )
}

export function Field({ label, ...rest }) {
  const id = useId()
  return (
    <div className="field">
      <input id={id} className="field__input" placeholder=" " {...rest} />
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
    </div>
  )
}

export function Seg({ items, value, onChange }) {
  return (
    <div className="seg" role="tablist">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          role="tab"
          aria-selected={value === it.id}
          className={`seg__item ${value === it.id ? 'is-active' : ''}`}
          onClick={() => onChange(it.id)}
        >
          {it.label}
        </button>
      ))}
    </div>
  )
}

export function Card({ title, right, children, className = '', style }) {
  return (
    <section className={`card ${className}`} style={style}>
      {title || right ? (
        <header className="card__head">
          <h3 className="card__title">{title}</h3>
          {right ? <div className="card__right">{right}</div> : null}
        </header>
      ) : null}
      <div className="card__body">{children}</div>
    </section>
  )
}
