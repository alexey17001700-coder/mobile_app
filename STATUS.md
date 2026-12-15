# STATUS — mobile_app

Обновлено: запуск 2026-12-15 — **JARVIS FUI + окно «Агент/Штаб»**

## Состояние: 🟢 JARVIS, шаг 2/8 — живой фон + HUD-ядро + стекло + safe-area СДЕЛАНЫ

## Что сделано в ЭТОМ запуске (шаг 2/8)

### Новые файлы
- **`src/ui/Backdrop.js`** — живой фон на canvas (без зависимостей, без внешних API):
  звёздное поле (дрейф вниз + мерцание), радарные кольца от центра + луч-развёртка,
  перспективная сетка внизу, дрейфующая туманность. DPR-aware, `ResizeObserver`,
  `prefers-reduced-motion` → рисует один статичный кадр. Цвета читаются из токенов
  через `getComputedStyle(documentElement)` (`--accent`, `--accent-2`) + принимает
  проп `accent` (реагирует на переключатель акцента). Новых hex нет.
- **`src/ui/Core.js`** — HUD-ядро JARVIS (орб): состояния `idle | listening | processing | speaking`,
  подписи «ожидание / слушаю / обработка / говорю». `processing` меняет цвет на `--accent-2`.
  Кликабельно + доступно с клавиатуры (Enter/Space). Без эмодзи.
- **`src/styles/jarvis.css`** — `.jarvis-bg`, `.glass` (+ HUD-уголки через 8 linear-gradient,
  блик), `.glass--soft`, `.hud-strip/.hud-tag/.hud-rule/.hud-dot`, `.core*` (halo, ticks,
  2 кольца, орб, readout), `@keyframes core-breathe`, `.safe-bottom`, reduced-motion.

### Изменённые файлы
- **`src/main.js`** — добавлен импорт `./styles/jarvis.css` (после app.css).
- **`src/App.js`** — монтируется `<Backdrop accent={accent} />` первым ребёнком `.app`
  (реальный слой под панелями — иначе backdrop-filter нечего размывать); бренд PULSE → JARVIS, v0.2.0.
- **`src/screens/Overview.js`** — вместо `.ring` стоит `<Core>` (тап перебирает 4 состояния),
  добавлен `.hud-strip` (core · state + часы), карточки «Журнал» и «Быстрые действия»
  переведены на `.glass`/`.glass--soft`. Убран неиспользуемый импорт `Card`.

### safe-area
- `--tabbar-h: 75px` объявлен в `.app` (app.css, было раньше).
- `.view`: `padding-bottom: calc(var(--tabbar-h) + 16px + env(safe-area-inset-bottom))` (app.css).
- Дублирующий хелпер `.safe-bottom` в jarvis.css для будущих окон.
- `index.html`: `viewport-fit=cover` — уже есть, `env()` работает.

## ⚠️ Проверка
- **`npm run build` локально ЗАПУСТИТЬ НЕ СМОГ**: в среде нет `npm`
  (`Failed to spawn 'npm': entity not found`), cwd ограничен. Значит сборку валидирует CI.
- **CI не подтверждён.** Прогон на коммит этого запуска ещё не проверялся.
- Файлы перечитаны/записаны, но чтение глазами ≠ проверка. Ждём workflow.

## Следующий шаг (шаг 3/8)
- **Система окон**: окно разворачивается из узла/панели пружиной (scale+fade+лёгкий поворот+вспышка рамки),
  драг пальцем с инерцией и ограничением границ, сворачивание обратно в узел, закрытие
  (крестик / свайп вниз / тап вне). База — `src/lib/spring.js` (`springTo`) и `src/lib/useDragDismiss.js`.

## СХЕМА РОУТЕРА ИЗ myntc (main.ts, репо digital-agency) — ИСТОЧНИК ПРАВДЫ
Доступ к файлу дан Боссом. Прочитаны: `main.ts` (digital-agency) и клиент `chat.js` (digital-agency).

### Базовый URL и эндпоинт
- **PROXY / база роутера:** `https://shtab-boss.duckdns.org:8443` (из `chat.js:1`)
- **Чат:** `POST` на сам PROXY (корень, без пути).

### Формат запроса (chat.js:2547)
```json
{
  "messages": [{ "role": "user", "content": "..." }],
  "temperature": 0.7,
  "model": "zveno",
  "userKeys": { "architectKey": "<кодовое слово>" },
  "image": null,
  "isBoss": true,
  "isHackerMode": false
}
```
- Кодовое слово → `userKeys.architectKey` (или `userKeys.zveno`). Сервер сверяет с `ZVENO_CODE_WORD`
  и сам подставляет реальный `ZVENO_API_KEY`. В репо ключа и слова НЕТ. Клиент хранит слово в localStorage.
- `model`: `"zveno"` (дефолт) | `"gigachat"` | `"duet"`. `image` — base64 или null.

### Формат ответа
- Успех: `{ "choices": [{ "message": { "content": "<текст>" } }] }` (main.ts:2962)
- Ошибка: `{ "success": false, "error": "<текст>" }`, HTTP 400/500 (main.ts:2971) — `choices` НЕ приходит.

### Что портируем (окно «Агент/Штаб», шаг 6/8)
- localStorage: `jarvis.agent.routerUrl` (дефолт = PROXY выше), `jarvis.agent.codeWord`.
- `POST <routerUrl>` с телом выше; ответ читать `data.choices[0].message.content`; при `!res.ok` — `data.error`.
- Секреты не коммитить. CORS → понятная ошибка, не падать. Fallback без слова — локальные команды JARVIS.

## План 8 шагов
1. ✅ myntc/main.ts — схема роутера выписана.
2. ✅ Живой фон + HUD-ядро + стеклянные панели + safe-area.
3. ⏳ Система окон (разворот/сворачивание/драг, spring).
4. Командный бар + парсер + роутер окон + демо-окна.
5. Окно «Настройки агента» + проверка подключения.
6. Окно «Агент/Штаб» на функциях из myntc (запрос, чат, история, ошибки/CORS).
7. Голос (Web Speech + speechSynthesis) + вибрация + журнал + полировка.
8. Финальный smoke-check + preview.png.

## НЕ трогать до «ок, собирай APK»
- Capacitor (`@capacitor/*`), `android/`, `package-lock.json`.
- main.ts (digital-agency) — только чтение, по разрешению Босса.

## Файлы-диагностика (оставлять)
- `BUILD_ERROR.md`, `SMOKE_ERROR.md`, `DIST_MANIFEST.md`, `STATUS.md`.

## Preview
https://alexey17001700-coder.github.io/mobile_app/
