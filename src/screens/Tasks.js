import { useState } from 'react'
import { Card, Btn, Chip } from '../ui/Controls.js'
import { useDragDismiss } from '../lib/useDragDismiss.js'

const INITIAL = [
  { id: 1, title: 'Согласовать палитру и шрифты', tag: 'дизайн' },
  { id: 2, title: 'Проверить stagger на длинном списке', tag: 'моушен' },
  { id: 3, title: 'Вложить шрифты в репо (офлайн для APK)', tag: 'сборка' },
  { id: 4, title: 'Собрать экран статистики', tag: 'фича' },
  { id: 5, title: 'Подключить Capacitor после «ок»', tag: 'apk' }
]

function TaskRow({ item, index, onRemove }) {
  const [done, setDone] = useState(false)
  const drag = useDragDismiss({ onDismiss: () => onRemove(item.id) })

  return (
    <div className="row" ref={drag.ref} style={{ '--i': index }} {...drag}>
      <button
        type="button"
        className={`row__check ${done ? 'is-done' : ''}`}
        aria-label="Отметить задачу"
        onClick={() => setDone((v) => !v)}
      >
        {done ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#04121a" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 13 4.5 4.5L19 7" />
          </svg>
        ) : null}
      </button>
      <span className={`row__title ${done ? 'is-done' : ''}`}>{item.title}</span>
      <span className="row__tag mono">{item.tag}</span>
    </div>
  )
}

export default function Tasks() {
  const [items, setItems] = useState(INITIAL)
  const [filter, setFilter] = useState('all')

  const remove = (id) => setItems((list) => list.filter((t) => t.id !== id))

  const visible = filter === 'all' ? items : items.filter((t) => t.tag === filter)
  const tags = ['all', ...new Set(INITIAL.map((t) => t.tag))]

  return (
    <div className="stack">
      <div className="screen-head">
        <h1>Задачи</h1>
        <p>Свайпни строку влево или вправо. Отпустишь за порогом — улетит с инерцией.</p>
      </div>

      <Card title="Фильтр" right={<span className="mono dim">{visible.length} шт</span>}>
        <div className="chips">
          {tags.map((t) => (
            <Chip key={t} active={filter === t} onClick={() => setFilter(t)}>
              {t === 'all' ? 'все' : t}
            </Chip>
          ))}
        </div>
      </Card>

      <div className="stack stagger" style={{ gap: 10 }}>
        {visible.map((t, i) => (
          <TaskRow key={t.id} item={t} index={i} onRemove={remove} />
        ))}
        {visible.length === 0 ? (
          <Card>
            <p className="dim" style={{ margin: 0, fontSize: 13 }}>
              Пусто. Верни список кнопкой ниже.
            </p>
          </Card>
        ) : null}
      </div>

      <Btn variant="outline" block onClick={() => setItems(INITIAL)}>
        Вернуть список
      </Btn>
    </div>
  )
}
