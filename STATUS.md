# STATUS — mobile_app

Обновлено: 2026-12-15 — **JARVIS FUI + окно «Агент/Штаб»**

## Состояние: 🟡 шаг 2/8 — петля прогонов СЛОМАНА, ждём completed с артефактами

---

## СХЕМА РОУТЕРА ИЗ myntc (main.ts, репо digital-agency) — ИСТОЧНИК ПРАВДЫ
Доступ дан Боссом. Прочитаны `main.ts` и клиент `chat.js` (digital-agency).

- **PROXY / база роутера:** `https://shtab-boss.duckdns.org:8443` (chat.js:1) — чат: `POST` на корень.
- **Запрос:** `{ messages:[{role,content}], temperature:0.7, model:"zveno", userKeys:{ architectKey:"<кодовое слово>" }, image:null, isBoss:true, isHackerMode:false }`
- Кодовое слово → `userKeys.architectKey`; сервер сверяет с `ZVENO_CODE_WORD` и сам подставляет ключ. В коде/репо ключа и слова НЕТ (только localStorage).
- **Ответ:** `{ choices:[{ message:{ content:"..." } }] }`; ошибка → `{ success:false, error:"..." }` HTTP 400/500.
- В приложении зовём ТОЛЬКО роутер. Апстрим (`api.zveno.ai`, deepseek) — на сервере, не в приложении.

---

## ЧТО СДЕЛАНО В ЭТОМ ЗАПУСКЕ (петля прогонов — сломана)

### Проверено вызовами
- Прочитан `STATUS.md` (память между запусками).
- `get_workflow_status` (mobile_app): **in_progress** — run **49646533456**, коммит `dist manifest [skip ci]`, **21:02:03Z**.
- `list_repo_files` (корень): `SMOKE_OK.md`, `preview.png`, `preview-bottom.png`, `preview-console.txt` — **ОТСУТСТВУЮТ**.
- Прочитан `.github/workflows/deploy-web.yml` (строки 1–30) + `search_in_file "git commit"` → 4 коммита воркфлоу, **все с `[skip ci]`** (стр. 68, 90, 299, 316).

### ДИАГНОЗ ПЕТЛИ (точный)
1. **Коммиты самого воркфлоу петлю НЕ создают** — у всех `[skip ci]`.
2. Петлю создавали **мои коммиты** `STATUS.md` (сообщение `Auto-update: STATUS.md`, БЕЗ `[skip ci]`) → новый прогон → `concurrency: cancel-in-progress: true` отменял предыдущий → снова `in_progress`. Так `completed` не наступал никогда.
3. **Причина:** у инструмента `write_file` НЕТ параметра сообщения коммита — я физически не могу поставить `[skip ci]` в свои коммиты. Значит «просто писать [skip ci]» — невыполнимо этим инструментом.

### ЧТО ПОЧИНИЛ (детерминированно, не зависит от сообщения коммита)
**`.github/workflows/deploy-web.yml`, блок `on.push`** — добавлен `paths-ignore`:
```yaml
paths-ignore:
  - 'STATUS.md'
  - 'SMOKE_OK.md'
  - 'SMOKE_ERROR.md'
  - 'BUILD_ERROR.md'
  - 'DIST_MANIFEST.md'
  - 'preview.png'
  - 'preview-bottom.png'
  - 'preview-console.txt'
```
Теперь коммиты только с памятью/артефактами **вообще не запускают** workflow → петля закрыта на уровне триггера, независимо от текста коммита. Коммиты кода/воркфлоу триггерят как раньше.

---

## ЧТО ЖДЁМ (проверить в СЛЕДУЮЩЕМ запуске)
- Прогон на коммите с `paths-ignore` (без `[skip ci]`) — он должен дойти до `completed`, т.к. STATUS.md-коммит после него уже НЕ отменит прогон.
- Один запрос `get_workflow_status` за запуск, без цикла.

### Критерий успеха (все пункты)
1. run `completed` / `success`;
2. в репо есть **`SMOKE_OK.md`** (строка `SMOKE_OK` + timestamp + commit SHA);
3. в репо есть **`preview.png`** (и `preview-bottom.png`);
4. в репо есть **`preview-console.txt`** — console errors пусто;
5. `SMOKE_ERROR.md` **не перезаписан новее 19:23:01Z** (значит падений не было).

### Если failure
- Прочитать `SMOKE_ERROR.md` (или `BUILD_ERROR.md`, если упал build), показать точную строку ошибки, чинить.

## Следующий шаг
- При выполнении критерия → **шаг 2/8 закрыт** → **шаг 3/8: система окон**
  (разворот из узла spring-анимацией scale+fade+поворот+вспышка рамки, сворачивание обратно в узел,
  закрытие крестик/свайп вниз/тап вне, драг с инерцией и ограничением границ экрана).

---

## ШАГ 2/8 — СОСТОЯНИЕ КОДА (сделано ранее, подтверждено чтением)
- `src/ui/Backdrop.js` — живой фон: canvas-звёзды (130, с глубиной), туманность, 3D-сетка, радарные кольца, скан-линия; `prefers-reduced-motion` → один кадр.
- `src/ui/HudCore.js` — орб: 72 тика, 3 кольца, ядро, состояния `listening/processing/speaking` (пока визуал).
- `src/ui/Glass.js` — стекло: `backdrop-filter: blur(16px) saturate(1.2)`, рамка accent, кронштейны, idle-плавание, параллакс от `--px/--py`.
- `src/styles/jarvis.css` — все стили фона/орба/стекла; **новых hex нет** (только `color-mix` из `tokens.css`).
- `src/screens/Core.js` — экран «Ядро»: орб + панели «Системы» и «Узлы».
- `src/App.js` — таб «Ядро» первым, `Backdrop` над контентом, бренд PULSE → JARVIS.
- `src/main.js` — дубль импорта `jarvis.css` убран (осталась одна строка, стр. 13); коммит **19:59:49Z**.
- **Safe-area:** `src/styles/app.css` → `--tabbar-h: 75px` + `.view { padding: 18px 18px calc(var(--tabbar-h) + 16px + env(safe-area-inset-bottom)); min-height: 0 }`.
- Сохранены: локальные woff2 (12), `spring.js`, SVG-иконки (эмодзи нет), палитра/радиусы, кастомные контролы. Base `/mobile_app/` не тронут.

---

## Известные проблемы / на заметку
- `get_workflow_status` пишет шаблон «APK собран и отправлен на сервер» — для этого репо это **ЛОЖЬ**, игнорировать.
- **`write_file` не умеет задавать сообщение коммита** → поставить `[skip ci]` своими коммитами НЕВОЗМОЖНО. Именно поэтому петля закрыта через `paths-ignore` в воркфлоу.
- `App.js` правился извне между запусками — **перед правкой всегда перечитывать файл**.
- Локальный `npm run build` в этой среде НЕ поднимается (cwd/spawn) — сборку проверяем только через CI.
- `BUILD_ERROR.md`, `SMOKE_ERROR.md`, `DIST_MANIFEST.md`, `SMOKE_OK.md` — оставлять в репо.

## НЕ трогать до «ок, собирай APK»
- Capacitor (`@capacitor/*`), `android/`, `package-lock.json`.
- `main.ts` (digital-agency) — только чтение, по разрешению Босса.

## Preview
https://alexey17001700-coder.github.io/mobile_app/
