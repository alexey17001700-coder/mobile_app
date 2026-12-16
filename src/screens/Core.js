import { useEffect, useState } from 'react'
import HudCore from '../ui/HudCore.js'
import { Glass } from '../ui/Glass.js'
import { IconList, IconLayers, IconPulse, IconChip, IconShield, IconSliders } from '../ui/Icons.js'

const STATES = ['listening', 'processing', 'speaking']

// Узлы-окна. Пока только светятся: разворот/драг/закрытие — шаг 3.
const NODES = [
  { id: 'tasks', label: 'Задачи', note: 'чекбоксы', Icon: IconList },
  { id: 'notes', label: 'Заметки', note: 'локально', Icon: IconLayers },
  { id: 'journal', label: 'Журнал', note: 'команды', Icon: IconPulse },
  { id: 'agent', label: 'Агент', note: 'штаб', Icon: IconChip },
  { id: 'systems', label: 'Системы', note: 'пульс', Icon: IconShield },
  { id: 'settings', label: 'Настройки', note: 'акцент', Icon: IconSliders }
]

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const p = (n) => String(n).padStart(2, '0')
  return `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`
}

function useUptime() {
  const [sec, setSec] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setSec((v) => v + 1), 1000)
    return () => clearInterval(t)
  }, [])
  const p = (n) => String(n).padStart(2, '0')
  return `${p(Math.floor(sec / 60))}:${p(sec % 60)}`
}

function Line({ label, value }) {
  return (
    <div className="row-between">
      <span className="dim">{label}</span>
      <span className="mono">{value}</span>
    </div>
  )
}

export default function Core() {
  const [state, setState] = useState('listening')
  const clock = useClock()
  const uptime = useUptime()

  const cycle = () => {
    setState((s) => STATES[(STATES.indexOf(s) + 1) % STATES.length])
  }

  return (
    <div className="stack">
      <div className="screen-head">
        <h1>Ядро</h1>
        <p>JARVIS на связи. Тапни орб — состояние сменится: слушаю → обработка → отвечаю.</p>
      </div>

      <HudCore state={state} onCycle={cycle} />

      <Glass depth={1.4} delay={0} title="Системы" right={<span className="mono dim">{clock}</span>}>
        <div className="stack" style={{ gap: 8 }}>
          <Line label="Канал" value="локальный" />
          <Line label="Роутер" value="не подключён" />
          <Line label="Аптайм" value={uptime} />
        </div>
      </Glass>

      <Glass depth={0.7} delay={160} shape="cut" title="Узлы" right={<span className="mono dim">{NODES.length}</span>}>
        <div className="nodes">
          {NODES.map(({ id, label, note, Icon }) => (
            <div className="node" key={id}>
              <span className="node__icon">
                <Icon width={18} height={18} />
              </span>
              <span className="node__text">
                <span className="node__label">{label}</span>
                <span className="node__note">{note}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="dim" style={{ margin: '12px 0 0', fontSize: 12 }}>
          Узлы пока только светятся — окна откроются на шаге 3.
        </p>
      </Glass>
    </div>
  )
}
