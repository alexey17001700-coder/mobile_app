import { useEffect, useState } from 'react'
import { Card, Btn, Switch } from '../ui/Controls.js'

export default function More({ accentId, setAccentId, accents }) {
  const [spring, setSpring] = useState(true)
  const [stagger, setStagger] = useState(true)
  const [radius, setRadius] = useState(16)

  // Слайдер меняет токен радиуса на лету — видно, как дизайн-система слушается токенов.
  useEffect(() => {
    document.documentElement.style.setProperty('--r-md', `${radius}px`)
  }, [radius])

  const reset = () => {
    setSpring(true)
    setStagger(true)
    setRadius(16)
    setAccentId('cyan')
  }

  return (
    <div className="stack">
      <div className="screen-head">
        <h1>Ещё</h1>
        <p>Настройки живут на токенах — меняешь ползунок, меняется весь интерфейс.</p>
      </div>

      <Card title="Акцент" right={<span className="mono dim">--accent</span>}>
        <div className="swatches">
          {accents.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`swatch ${accentId === a.id ? 'is-active' : ''}`}
              style={{ background: a.color }}
              aria-label={a.name}
              onClick={() => setAccentId(a.id)}
            />
          ))}
          <div style={{ alignSelf: 'center', marginLeft: 4 }}>
            <span className="mono dim">
              {accents.find((a) => a.id === accentId)?.name ?? ''}
            </span>
          </div>
        </div>
      </Card>

      <Card title="Моушен">
        <div className="stack" style={{ gap: 0 }}>
          <Switch
            label="Пружинные переходы"
            hint="нажатие 0.96 и overshoot обратно"
            checked={spring}
            onChange={setSpring}
          />
          <div className="divider" />
          <Switch
            label="Stagger списков"
            hint="40ms между соседними элементами"
            checked={stagger}
            onChange={setStagger}
          />
        </div>
      </Card>

      <Card title="Геометрия" right={<span className="mono dim">{radius}px</span>}>
        <input
          className="rng"
          type="range"
          min="4"
          max="28"
          value={radius}
          onChange={(e) => setRadius(Number(e.target.value))}
        />
        <p className="dim" style={{ margin: '10px 0 0', fontSize: 12 }}>
          Токен <span className="mono">--r-md</span>: sm 8 · md 16 · lg 24 · pill 999
        </p>
      </Card>

      <Card title="О приложении">
        <div className="stack" style={{ gap: 8 }}>
          <div className="row-between">
            <span className="dim">Репозиторий</span>
            <a
              className="link mono"
              href="https://github.com/alexey17001700-coder/mobile_app"
              target="_blank"
              rel="noreferrer"
            >
              mobile_app
            </a>
          </div>
          <div className="row-between">
            <span className="dim">Веб-версия</span>
            <span className="mono">GitHub Pages</span>
          </div>
          <div className="row-between">
            <span className="dim">APK</span>
            <span className="mono">не собран</span>
          </div>
          <div className="row-between">
            <span className="dim">Стек</span>
            <span className="mono">Vite + React</span>
          </div>
        </div>
      </Card>

      <Btn variant="ghost" block onClick={reset}>
        Сбросить настройки
      </Btn>
    </div>
  )
}
