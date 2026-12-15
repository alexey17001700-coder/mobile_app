import { useEffect, useState } from 'react'
import { IconPulse, IconList, IconGrid, IconSliders, IconLayers } from './ui/Icons.js'
import Backdrop from './ui/Backdrop.js'
import Core from './screens/Core.js'
import Overview from './screens/Overview.js'
import Tasks from './screens/Tasks.js'
import Kit from './screens/Kit.js'
import More from './screens/More.js'

const TABS = [
  { id: 'core', label: 'Ядро', Icon: IconPulse },
  { id: 'overview', label: 'Обзор', Icon: IconLayers },
  { id: 'tasks', label: 'Задачи', Icon: IconList },
  { id: 'kit', label: 'Кит', Icon: IconGrid },
  { id: 'more', label: 'Ещё', Icon: IconSliders }
]

const ACCENTS = [
  { id: 'cyan', color: '#00E5FF', name: 'Дуга' },
  { id: 'pink', color: '#FF2D95', name: 'Магма' }
]

export default function App() {
  const [tab, setTab] = useState('core')
  const [accentId, setAccentId] = useState('cyan')

  const accent = (ACCENTS.find((a) => a.id === accentId) || ACCENTS[0]).color

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accent)
  }, [accent])

  return (
    <div className="app">
      {/* Живой фон под стеклом: без него backdrop-filter размывать нечего. */}
      <Backdrop accent={accent} />

      <header className="topbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            <span className="brand__core" />
          </span>
          <span className="brand__text">
            <span className="brand__name">JARVIS</span>
            <span className="brand__sub">FUI · пульт штаба</span>
          </span>
        </div>
        <span className="pill mono">v0.2.0</span>
      </header>

      <main className="view" key={tab}>
        {tab === 'core' ? <Core /> : null}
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
