// Стеклянная панель HUD v2. Один класс на все плавающие окна.
// Декорация (матовое стекло, specular, кронштейны по углам, зерно, бегущий блик)
// нарисована в jarvis.css: на .glass / ::before / ::after и на двух служебных
// слоях .glass__sheen / .glass__grain — псевдоэлементы уже заняты кронштейнами
// и specular, поэтому блик и зерно вынесены в отдельные <span>.
// depth — «глубина» слоя: чем больше, тем сильнее сдвиг от параллакса.
// shape — 'cut' включает срезанные углы (clip-path) для асимметрии.
export function Glass({ title, right, depth = 1, delay = 0, shape = '', className = '', children }) {
  const cls = `glass${shape ? ` glass--${shape}` : ''}${className ? ` ${className}` : ''}`

  return (
    <section className={cls} style={{ '--depth': depth, '--float-delay': `${delay}ms` }}>
      <span className="glass__sheen" aria-hidden="true" />
      <span className="glass__grain" aria-hidden="true" />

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
