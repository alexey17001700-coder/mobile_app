import { useEffect, useState } from 'react'
import { Card, Btn, Bar } from '../ui/Controls.js'
import { IconBolt, IconLayers, IconShield } from '../ui/Icons.js'
import Core from '../ui/Core.js'

const FEED = [
  { text: 'Сборка статики прошла без ошибок', time: '09:41', warn: false },
  { text: 'Web-preview задеплоен на Pages', time: '09:42', warn: false },
  { text: 'Шрифты вложены в репо ✓', time: '09:44', warn: false },
  { text: 'Пружина драга откалибрована: k=180, c=24', time: '09:51', warn: false },
  { text: 'Capacitor ещё не подключён — ждём «ок»', time: '09:55', warn: true },
  { text: 'JARVIS FUI: живой фон + HUD-ядро', time: '10:02', warn: false }
]

const CORE_STATES = ['idle', 'listening', 'processing', 'speaking']

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  const ss = String(now.getSeconds()).padStart(2, '0')
  return `${hh}:${mm}:${ss}`
}

export default function Overview() {
  const clock = useClock()
  const [load, setLoad] = useState(72)
  const [coreState, setCoreState] = useState('idle')

  const nextState = () =>
    setCoreState((s) => CORE_STATES[(CORE_STATES.indexOf(s) + 1) % CORE_STATES.length])

  return (
    <div className="stack">
      <div className="screen-head">
        <h1>Обзор</h1>
        <p>Тапни по ядру — оно проходит цикл: ожидание → слушаю → обработка → говорю.</p>
      </div>

      <section className="glass">
        <div className="glass__body">
          <Core value={load} state={coreState} onClick={nextState} />
          <div className="hud-strip" style={{ marginTop: 16 }}>
            <span className={`hud-dot ${coreState === 'processing' ? 'hud-dot--magma' : ''}`} />
            <span className="hud-tag">core · {coreState}</span>
            <span className="hud-rule" />
            <span className="hud-tag">{clock}</span>
          </div>
          <div style={{ marginTop: 14 }}>
            <Bar label="Веб-версия" value={load} />
          </div>
          <div className="row-between" style={{ marginTop: 16, gap: 10 }}>
            <Btn variant="ghost" onClick={() => setLoad((v) => Math.max(8, v - 9))}>
              −9%
            </Btn>
            <Btn onClick={() => setLoad((v) => Math.min(100, v + 7))}>+7%</Btn>
          </div>
        </div>
      </section>

      <div className="grid2 stagger">
        <div className="tile" style={{ '--i': 0 }}>
          <span className="tile__label">Стек</span>
          <span className="tile__value">Vite</span>
          <span className="tile__note">статика, без сервера</span>
        </div>
        <div className="tile tile--accent" style={{ '--i': 1 }}>
          <span className="tile__label">Модулей</span>
          <span className="tile__value">13</span>
          <span className="tile__note">оболочка · киты · экраны</span>
        </div>
        <div className="tile" style={{ '--i': 2 }}>
          <span className="tile__label">Токенов</span>
          <span className="tile__value">6</span>
          <span className="tile__note">палитра из AGENTS.md</span>
        </div>
        <div className="tile" style={{ '--i': 3 }}>
          <span className="tile__label">APK</span>
          <span className="tile__value">—</span>
          <span className="tile__note">ждёт твоё «ок»</span>
        </div>
      </div>

      <section className="glass glass--soft">
        <div className="glass__body">
          <div className="row-between" style={{ marginBottom: 12 }}>
            <h3 className="card__title">Журнал</h3>
            <span className="hud-tag">stagger 40ms</span>
          </div>
          <div className="feed stagger">
            {FEED.map((f, i) => (
              <div className="feed__row" key={f.time + f.text} style={{ '--i': i }}>
                <span className={`feed__dot ${f.warn ? 'feed__dot--warn' : ''}`} />
                <span className="feed__text">{f.text}</span>
                <span className="feed__time mono">{f.time}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="glass glass--soft">
        <div className="glass__body">
          <div className="row-between" style={{ marginBottom: 12 }}>
            <h3 className="card__title">Быстрые действия</h3>
            <span className="hud-tag">hud</span>
          </div>
          <div className="stack" style={{ gap: 10 }}>
            <Btn block>
              <IconBolt width={18} height={18} />
              Проверить сборку
            </Btn>
            <div className="row-between" style={{ gap: 10 }}>
              <Btn variant="outline" onClick={() => {}} style={{ flex: 1 }}>
                <IconLayers width={18} height={18} />
                Слои
              </Btn>
              <Btn variant="ghost" onClick={() => {}} style={{ flex: 1 }}>
                <IconShield width={18} height={18} />
                Логи
              </Btn>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
