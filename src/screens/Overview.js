import { useEffect, useState } from 'react'
import { Card, Btn, Bar } from '../ui/Controls.js'
import { IconBolt, IconLayers, IconShield } from '../ui/Icons.js'

const FEED = [
  { text: 'Сборка статики прошла без ошибок', time: '09:41', warn: false },
  { text: 'Web-preview задеплоен на Pages', time: '09:42', warn: false },
  { text: 'Шрифты грузятся с CDN — для APK надо вложить в репо', time: '09:44', warn: true },
  { text: 'Пружина драга откалибрована: k=180, c=24', time: '09:51', warn: false },
  { text: 'Capacitor ещё не подключён — ждём «ок»', time: '09:55', warn: true },
  { text: 'Итерация дизайна №1 открыта', time: '10:02', warn: false }
]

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

  return (
    <div className="stack">
      <div className="screen-head">
        <h1>Обзор</h1>
        <p>Живой прототип интерфейса. Тапай — всё реагирует пружиной.</p>
      </div>

      <Card
        className="card--accent"
        title="Пульс приложения"
        right={<span className="badge mono">{clock}</span>}
      >
        <div className="ring" style={{ '--val': load }}>
          <div className="ring__inner">
            <span className="ring__value">{load}%</span>
            <span className="ring__label">готовность</span>
          </div>
        </div>
        <div style={{ marginTop: 18 }}>
          <Bar label="Веб-версия" value={load} />
        </div>
        <div className="row-between" style={{ marginTop: 16, gap: 10 }}>
          <Btn variant="ghost" onClick={() => setLoad((v) => Math.max(8, v - 9))}>
            −9%
          </Btn>
          <Btn onClick={() => setLoad((v) => Math.min(100, v + 7))}>+7%</Btn>
        </div>
      </Card>

      <div className="grid2 stagger">
        <div className="tile" style={{ '--i': 0 }}>
          <span className="tile__label">Стек</span>
          <span className="tile__value">Vite</span>
          <span className="tile__note">статика, без сервера</span>
        </div>
        <div className="tile tile--accent" style={{ '--i': 1 }}>
          <span className="tile__label">Модулей</span>
          <span className="tile__value">11</span>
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

      <Card title="Журнал" right={<span className="mono dim">stagger 40ms</span>}>
        <div className="feed stagger">
          {FEED.map((f, i) => (
            <div className="feed__row" key={f.time + f.text} style={{ '--i': i }}>
              <span className={`feed__dot ${f.warn ? 'feed__dot--warn' : ''}`} />
              <span className="feed__text">{f.text}</span>
              <span className="feed__time mono">{f.time}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Быстрые действия">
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
      </Card>
    </div>
  )
}
