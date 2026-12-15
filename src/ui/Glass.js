// Стеклянная панель HUD. Один класс на все плавающие окна.
// Вся декорация (матовое стекло, рамка акцента, блик, кронштейны по углам)
// нарисована в jarvis.css на .glass / .glass::before / .glass::after —
// поэтому в DOM нет служебных <span>, а разметка окон остаётся чистой.
// depth — «глубина» слоя: чем больше, тем сильнее сдвиг от параллакса.
export function Glass({ title, right, depth = 1, delay = 0, className = '', children }) {
  return (
    <section
      className={`glass ${className}`}
      style={{ '--depth': depth, '--float-delay': `${delay}ms` }}
    >
      {title || right ? (
        <header className="glass__head">
          <h3 className="glass__title">{title}</h3>
          {right ? <span className="glass__right">{right}</span> : null}
        </header>
      ) : null}

      <div className="glass__body">{children}</div>
    </section>
  )
}

export default Glass
