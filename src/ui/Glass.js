// Стеклянная панель HUD. Один класс на все плавающие окна:
// матовое стекло (backdrop-filter), рамка акцента, блик, уголки-кронштейны.
// depth — «глубина» слоя: чем больше, тем сильнее сдвигается от параллакса.
export function Glass({ title, right, depth = 1, delay = 0, className = '', children }) {
  return (
    <section
      className={`glass ${className}`}
      style={{ '--depth': depth, '--float-delay': `${delay}ms` }}
    >
      <div className="glass__in">
        <span className="glass__sheen" aria-hidden="true" />
        <span className="glass__corner glass__corner--tl" aria-hidden="true" />
        <span className="glass__corner glass__corner--tr" aria-hidden="true" />
        <span className="glass__corner glass__corner--bl" aria-hidden="true" />
        <span className="glass__corner glass__corner--br" aria-hidden="true" />

        {title || right ? (
          <header className="glass__head">
            <h3 className="glass__title">{title}</h3>
            {right ? <span className="glass__right">{right}</span> : null}
          </header>
        ) : null}

        <div className="glass__body">{children}</div>
      </div>
    </section>
  )
}

export default Glass
