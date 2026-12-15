import { useEffect, useState } from 'react'
import { IconPulse, IconList, IconGrid, IconSliders } from './ui/Icons.js'
import Overview from './screens/Overview.js'
import Tasks from './screens/Tasks.js'
import Kit from './screens/Kit.js'
import More from './screens/More.js'

const TABS = [
  { id: 'overview', label: 'Обзор', Icon: IconPulse },
  { id: 'tasks', label: 'Задачи', Icon: IconList },
  { id: 'kit', label: 'Кит', Icon: IconGrid },
  { id: 'more', label: 'Ещё', Icon: IconSliders }
]

const ACCENTS = [
  { id: 'cyan', color: '#00E5FF', name: 'Дуга' },
  { id: 'pink', color: '#FF2D95', name: 'Магма' }
]

export default function App() {
  const [tab, setTab] = useState('overview')
  const [accentId, setAccentId] = useState('cyan')

  useEffect(() => {
    const found = ACCENTS.find((a) => a.id === accentId)
    if (found) document.documentElement.style.setProperty('--accent', found.color)
  }, [accentId])

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            <span className="brand__core" />
          </span>
          <span className="brand__text">
            <span className="brand__name">PULSE</span>
            <span className="brand__sub">web-first · APK после «ок»</span>
          </span>
        </div>
        <span className="pill mono">v0.1.0</span>
      </header>

      <main className="view" key={tab}>
        {tab === 'overview' ? <Overview /> : null}
        {tab === 'tasks' ? <Tasks /> : null}
        {tab === 'kit' ? <Kit /> : null}
        {tab === 'more' ? <More accentId={accentId} setAccentId={setAccentId} accents={ACCENTS} /> : null}
      </main>

      <nav className="tabbar" aria-label="Основная навигация">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`tab ${tab === id ? 'is-active' : ''}`}
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => setTab(id)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
