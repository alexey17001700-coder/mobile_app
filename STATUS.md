# STATUS — mobile_app

Обновлено: 2026-12-15 — **JARVIS FUI + окно «Агент/Штаб»**

## Состояние: 🔴 шаг 2/8 НЕ закрыт — smoke-check падает, НАЙДЕНА НАСТОЯЩАЯ ПРИЧИНА

---

## 🎯 ГЛАВНОЕ: почему smoke-check падает и почему был чёрный экран

### Факты (проверено вызовами)
- `SMOKE_ERROR.md` (прогон **49646684258**, коммит 4cf1d391):
  ```
  GET https://alexey17001700-coder.github.io/mobile_app/ → HTTP 200
  ::error::В HTML нет путей с префиксом /mobile_app/assets/
  ```
- **Корневой `index.html`** (прочитан) содержит:
  `<div id="root"></div>` и `<script type="module" src="/src/main.js">` — и **НЕТ** ни одного `/mobile_app/assets/`.
- **`dist/index.html`** (из `DIST_MANIFEST.md`) содержит:
  `<script type="module" crossorigin src="/mobile_app/assets/index-2TtdGyIm.js">` + `<link ... href="/mobile_app/assets/index-DsO49pk-.css">`.
- Код smoke-check (строки 155–196): шаг 2 (`<div id="root"`) **прошёл**, шаг 3 (`grep "/$REPO/assets/"`) — **упал**.

### ВЫВОД (совпадает 1:1)
Отдаваемый Pages HTML = **корневой `index.html` репозитория**, а НЕ `dist/index.html`.
Совпадает по двум признакам: `<div id="root"` есть ✓, `/mobile_app/assets/` нет ✗.

→ **GitHub Pages публикует корень репозитория, а не артефакт из Actions.**
→ Это же объясняет **первоначальный чёрный экран**: корневой `index.html` грузит `/src/main.js` — а это сырой JSX в `.js` → браузер не парсит → пустой `#root` → чёрный фон `#0A0A0F`.
→ Значит фикс `jsxInJs()` в `vite.config.js` был нужен для сборки, но **живой сайт отдавал сырьё**, а не `dist`.

### Что НЕ подтверждено
- **Почему** Pages отдаёт корень: у меня нет инструмента читать настройки Pages. Прямо: **нужен инструмент «посмотреть/включить Pages (source)»** либо твоё «делай» на `enable_github_pages`.
- Ранее я писал, что чёрный экран = падение сборки. **Уточняю:** падение сборки было, но живой сайт отдавал корневой `index.html` — это и есть прямая причина.

---

## ЧТО ЖДЁМ / СЛЕДУЮЩИЙ ШАГ
1. **Твоё «делай»** на включение Pages в режиме **GitHub Actions** (`enable_github_pages(mobile_app)`) → перезапуск workflow → smoke-check должен стать зелёным.
2. Только после зелёного → **шаг 2/8 закрыт** → **шаг 3/8: система окон** (разворот spring, сворачивание, закрытие, драг с инерцией).

## Прогоны
- Последний запрошенный: run **49647000634**, коммит `smoke error log [skip ci]`, 21:04:25Z — `waiting`.
- Провалившийся smoke-check: run **49646684258** (см. выше).
- `SMOKE_OK.md`, `preview.png`, `preview-bottom.png`, `preview-console.txt` — **отсутствуют**.

---

## СХЕМА РОУТЕРА ИЗ myntc (main.ts, репо digital-agency) — ИСТОЧНИК ПРАВДЫ
Доступ дан Боссом. Прочитаны `main.ts` и клиент `chat.js` (digital-agency).
- **База роутера:** `https://shtab-boss.duckdns.org:8443` — чат: `POST` на корень.
- **Запрос:** `{ messages:[{role,content}], temperature:0.7, model:"zveno", userKeys:{ architectKey:"<кодовое слово>" }, image:null, isBoss:true, isHackerMode:false }`
- Кодовое слово → `userKeys.architectKey`; сервер сверяет с `ZENO_CODE_WORD` и сам подставляет ключ. Ключей в репо/коде/логах НЕТ — только localStorage.
- **Ответ:** `{ choices:[{ message:{ content:"..." } }] }`; ошибка → `{ success:false, error:"..." }` HTTP 400/500.
- В приложении зовём ТОЛЬКО роутер. Апстрим (`api.zveno.ai`) — на сервере.

---

## ШАГ 2/8 — СОСТОЯНИЕ КОДА (подтверждено чтением)
- `src/ui/Backdrop.js` — живой фон: canvas-звёзды, туманность, 3D-сетка, радарные кольца, скан-линия.
- `src/ui/HudCore.js` — орб: 72 тика, 3 кольца, состояния listening/processing/speaking.
- `src/ui/Glass.js` — стекло: `backdrop-filter: blur(16px) saturate(1.2)`, рамка accent, кронштейны, idle-плавание, параллакс.
- `src/styles/jarvis.css` — стили фона/орба/стекла; новых hex нет (только `color-mix` из `tokens.css`).
- `src/screens/Core.js` — экран «Ядро». `src/App.js` — таб «Ядро» первым, Backdrop, бренд JARVIS.
- `src/main.js` — дубль импорта `jarvis.css` убран.
- **Safe-area:** `app.css` → `--tabbar-h: 75px` + `.view { padding: 18px 18px calc(var(--tabbar-h) + 16px + env(safe-area-inset-bottom)); min-height: 0 }`.
- Сохранены: 12 локальных woff2, `spring.js`, SVG-иконки (эмодзи нет), палитра/радиусы, кастомные контролы. Base `/mobile_app/` не тронут.

---

## Петля прогонов — ЗАКРЫТА
`on.push.paths-ignore` для `STATUS.md`, `SMOKE_OK.md`, `SMOKE_ERROR.md`, `BUILD_ERROR.md`, `DIST_MANIFEST.md`, `preview*.png`, `preview-console.txt`.
Причина петли: `write_file` **не умеет задавать сообщение коммита** → `[skip ci]` своими коммитами поставить невозможно. Решено через триггер.

## Известные проблемы
- `get_workflow_status` пишет шаблон «APK собран и отправлен на сервер» — для этого репо **ЛОЖЬ**, игнорировать.
- Локальный `npm run build` в этой среде НЕ поднимается (cwd/spawn) — сборку проверяем только через CI.
- `App.js` правился извне между запусками — **перед правкой всегда перечитывать файл**.
- Артефакты `BUILD_ERROR.md`, `SMOKE_ERROR.md`, `DIST_MANIFEST.md`, `SMOKE_OK.md` — оставлять в репо.

## НЕ трогать до «ок, собирай APK»
- Capacitor (`@capacitor/*`), `android/`, `package-lock.json`.
- `main.ts` (digital-agency) — только чтение, по разрешению Босса.

## Preview
https://alexey17001700-coder.github.io/mobile_app/
