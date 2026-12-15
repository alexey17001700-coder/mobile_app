import { useState } from 'react'
import { Card, Btn, Chip, Switch, Bar, Field, Seg } from '../ui/Controls.js'
import { IconBolt, IconChip, IconLayers, IconShield } from '../ui/Icons.js'

export default function Kit() {
  const [seg, setSeg] = useState('day')
  const [chips, setChips] = useState(['моушен'])
  const [on, setOn] = useState(true)
  const [off, setOff] = useState(false)
  const [rng, setRng] = useState(64)

  const toggleChip = (c) =>
    setChips((list) => (list.includes(c) ? list.filter((x) => x !== c) : [...list, c]))

  return (
    <div className="stack">
      <div className="screen-head">
        <h1>Кит</h1>
        <p>Все контролы кастомные — ни одного дефолтного вида.</p>
      </div>

      <Card title="Кнопки" right={<IconBolt width={16} height={16} />}>
        <div className="stack" style={{ gap: 10 }}>
          <Btn block>Основная</Btn>
          <div className="row-between" style={{ gap: 10 }}>
            <Btn variant="ghost" style={{ flex: 1 }}>
              Призрак
            </Btn>
            <Btn variant="outline" style={{ flex: 1 }}>
              Контур
            </Btn>
          </div>
          <Btn variant="danger" block>
            Опасная
          </Btn>
        </div>
      </Card>

      <Card title="Поля и сегменты">
        <div className="stack" style={{ gap: 14 }}>
          <Field label="Название проекта" defaultValue="PULSE" />
          <Seg
            items={[
              { id: 'day', label: 'День' },
              { id: 'week', label: 'Неделя' },
              { id: 'all', label: 'Всё' }
            ]}
            value={seg}
            onChange={setSeg}
          />
        </div>
      </Card>

      <Card title="Переключатели">
        <div className="stack" style={{ gap: 0 }}>
          <Switch
            label="Пружинные переходы"
            hint="cubic-bezier(.34, 1.56, .64, 1)"
            checked={on}
            onChange={setOn}
          />
          <div className="divider" />
          <Switch
            label="Компактный режим"
            hint="меньше отступы в списках"
            checked={off}
            onChange={setOff}
          />
        </div>
      </Card>

      <Card title="Чипы" right={<IconChip width={16} height={16} />}>
        <div className="chips">
          {['моушен', 'дизайн', 'сборка', 'apk', 'офлайн'].map((c) => (
            <Chip key={c} active={chips.includes(c)} onClick={() => toggleChip(c)}>
              {c}
            </Chip>
          ))}
        </div>
      </Card>

      <Card title="Прогресс и слайдер" right={<IconLayers width={16} height={16} />}>
        <div className="stack" style={{ gap: 16 }}>
          <Bar label="Дизайн" value={78} />
          <Bar label="Логика" value={41} />
          <Bar label="Сборка" value={12} />
          <div>
            <div className="bar__head">
              <span>Слайдер</span>
              <span className="mono">{rng}%</span>
            </div>
            <input
              className="rng"
              type="range"
              min="0"
              max="100"
              value={rng}
              onChange={(e) => setRng(Number(e.target.value))}
            />
          </div>
        </div>
      </Card>

      <Card title="Скелетон загрузки" right={<IconShield width={16} height={16} />}>
        <div className="stack" style={{ gap: 10 }}>
          <div className="skel" style={{ width: '82%' }} />
          <div className="skel" style={{ width: '64%' }} />
          <div className="skel" style={{ width: '71%' }} />
          <div className="row-between" style={{ marginTop: 6 }}>
            <span className="badge mono">v0.1.0</span>
            <span className="mono dim">статика · офлайн-готово</span>
          </div>
        </div>
      </Card>
    </div>
  )
}
