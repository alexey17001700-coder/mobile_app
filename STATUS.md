# STATUS — mobile_app

Обновлено: 2026-12-16 — **JARVIS FUI + окно «Агент/Штаб»**

## Состояние: 🟡 Pages переключён Боссом на «GitHub Actions» — запущен прогон, ждём completed

---

## 1. Что сделано в этом запуске
1. **Прочитан `STATUS.md`** (вызовом) — состояние на входе: ждали прогон 49864092170.
2. **`get_workflow_status`** → последний прогон **49865940762** = **completed / success**, коммит `smoke error log [skip ci]`, 17:59:03Z.
3. **Проверены артефакты в репо** (`list_repo_files` + `get_repo_tree`, 56 объектов):
   | Файл | Есть? |
   |---|---|
   | `SMOKE_OK.md` | ❌ НЕТ |
   | `preview.png` | ❌ НЕТ |
   | `preview-bottom.png` | ❌ НЕТ |
   | `preview-console.txt` | ❌ НЕТ |
   | `PUSH_ERROR.md` | ❌ НЕТ |
   | `SMOKE_ERROR.md` | ✅ есть — прогон **49865657697**, коммит `3a8a43a8` |
   | `DIST_MANIFEST.md` | ✅ есть — прогон **49865657697**, коммит `3a8a43a8` |
4. **`SMOKE_ERROR.md` (дословно):** `GET .../mobile_app/ → HTTP 200` + `::error::В HTML нет путей с префиксом /mobile_app/assets/`.
5. **`DIST_MANIFEST.md` (дословно):** в `dist/index.html` пути **правильные**: `/mobile_app/assets/index-CyBDCRxU.js` + `/mobile_app/assets/index-CAqRJK4I.css`; 12 `.woff2` в `dist/assets/`.
   → **Подтверждено:** сборка даёт правильный `dist`, а Pages отдавал **корень репо** (там `/src/main.js`). Это и был чёрный экран.
6. **Триггер деплоя:** инструмента `workflow_dispatch` у меня НЕТ → сделал **минимальную правку кода** в `src/main.js` (добавлен комментарий, без изменения логики) — коммит **без `[skip ci]`**, значит workflow стартует. `src/main.js` **не** в `paths-ignore` (проверено чтением стр. 9–18).

## 2. Прогон (один запрос get_workflow_status за запуск)
- `get_workflow_status(mobile_app)` → **in_progress**
- run: **49869030713**
- коммит: `Auto-update: src/main.js` (правка-триггер: комментарий, логика не менялась)
- время: **2026-12-16T18:13:31Z**
- ссылка: https://github.com/alexey17001700-coder/mobile_app/actions/runs/49869030713
- **ЖДУ run 49869030713** — Pages source переключён Боссом на «GitHub Actions», проверяем отдачу `dist`.
- ⚠️ Строку инструмента «APK собран и отправлен на сервер» ИГНОРИРУЕМ — шаблонная ложь, Capacitor/android не подключены.

## 3. КРИТЕРИЙ ЗАКРЫТИЯ ШАГА 2/8
Шаг 2/8 закрыт, когда **оба** условия:
- прогон `deploy-web.yml` = **completed / success**;
- в репо **или** в артефакте `preview-artifacts` есть `SMOKE_OK.md` + `preview.png` + `preview-console.txt`, консоль **без ошибок**, `preview.png` **не чёрный**;
- в отдаваемом HTML пути `/mobile_app/assets/...` (а не `/src/main.js`).

## 4. СЛЕДУЮЩИЙ ШАГ
1. Один опрос `get_workflow_status` → дождаться `completed`.
2. Проверить критерий п. 3.
3. Зелёно → **шаг 2/8 ЗАКРЫТ** → **шаг 3/8: UI окна Настроек с профилем устройства** (ядра/RAM/DPR/FPS/уровень + ручной выбор Авто/High/Medium/Low/Safe). Модуль `src/lib/deviceProfile.js` + `DeviceProfileProvider.js` уже готовы — осталось вывести в UI.

---

## СХЕМА РОУТЕРА ИЗ myntc (main.ts, репо digital-agency) — ИСТОЧНИК ПРАВДЫ
Доступ дан Боссом. Прочитаны `main.ts` и клиент `chat.js` (digital-agency).
- **База роутера:** `https://shtab-boss.duckdns.org:8443` — чат: `POST` на корень.
- **Запрос:** `{ messages:[{role,content}], temperature:0.7, model:"zveno", userKeys:{ architectKey:"<кодовое слово>" }, image:null, isBoss:true, isHackerMode:false }`
- Кодовое слово → `userKeys.architectKey`; сервер сверяет с `ZVENO_CODE_WORD` и сам подставляет ключ. Ключей в репо/коде/логах НЕТ — только localStorage.
- **Ответ:** `{ choices:[{ message:{ content:"..." } }] }`; ошибка → `{ success:false, error:"..." }` HTTP 400/500.
- В приложении зовём ТОЛЬКО роутер. Апстрим (`api.zveno.ai`) — на сервере.

---

## ШАГ 2/8 — СОСТОЯНИЕ КОДА (подтверждено чтением)
- `src/ui/Backdrop.js` — живой фон: canvas-звёзды, туманность, 3D-сетка, радарные кольца, скан-линия; число звёзд/DPR/параллакс из профиля устройства.
- `src/ui/HudCore.js` — орб: 72 тика, 3 кольца, состояния listening/processing/speaking.
- `src/ui/Glass.js` — стекло: `backdrop-filter: blur(16px) saturate(1.2)`, рамка accent, кронштейны, idle-плавание, параллакс.
- `src/styles/jarvis.css` — стили фона/орба/стекла; новых hex нет (только `color-mix` из `tokens.css`).
- `src/screens/Core.js` — экран «Ядро». `src/App.js` — таб «Ядро» первым, Backdrop, бренд JARVIS.
- `src/lib/diagnostics.js` — перехват `window.onerror` + `unhandledrejection` + ошибок ресурсов, видимый оверлей, кнопки «Сбросить к safe mode»/«Скопировать ошибку», флаги `?safe=1`/`?debug=1`.
- `src/lib/ErrorBoundary.js` — падение рендера → читаемый экран, не пустота.
- `index.html` — аварийный `#boot-guard` на чистом JS (до React) + таймаут 8с на пустой `#root`.
- `src/styles/diag.css` — оверлей + `@supports not (backdrop-filter)` / `@supports not (color-mix)` fallback + `@supports (height:100dvh)`.
- `src/lib/deviceProfile.js` + `src/lib/DeviceProfileProvider.js` — детект устройства, 4 профиля (high/medium/low/safe), FPS-watchdog, `localStorage: jarvis.deviceProfile`, пауза при `visibilitychange`.
- **Safe-area:** `app.css` → `--tabbar-h: 75px` + `.view { padding: 18px 18px calc(var(--tabbar-h) + 16px + env(safe-area-inset-bottom)); min-height: 0 }`.
- Сохранены: 12 локальных woff2, `spring.js`, SVG-иконки (эмодзи нет), палитра/радиусы, кастомные контролы. Base `/mobile_app/` не тронут.

## Петля прогонов — ЗАКРЫТА (на уровне триггера)
`on.push.paths-ignore` (стр. 9–18): `STATUS.md`, `SMOKE_OK.md`, `SMOKE_ERROR.md`, `BUILD_ERROR.md`, `DIST_MANIFEST.md`, `preview*.png`, `preview-console.txt`, `PUSH_ERROR.md`.
Причина: `write_file` **не умеет задавать сообщение коммита** → поставить `[skip ci]` своими коммитами невозможно. Решено через триггер.

## Известные проблемы
- **Артефакты не доезжали при зелёном прогоне** — push был скрыт `|| true` + `continue-on-error`. ФИКС: `git push origin HEAD:main`, `|| true`/`continue-on-error` убраны, при падении пишется `PUSH_ERROR.md` + `exit 1`; страховка — артефакт `preview-artifacts` (`upload-artifact@v4`, `if: always()`).
- `get_workflow_status` пишет шаблон «APK собран и отправлен на сервер» — для этого репо **ЛОЖЬ**, игнорировать.
- Локальный `npm run build` в этой среде НЕ поднимается (cwd/spawn) — сборку проверяем только через CI.
- `App.js` правился извне между запусками — **перед правкой всегда перечитывать файл**.
- Артефакты `BUILD_ERROR.md`, `SMOKE_ERROR.md`, `DIST_MANIFEST.md`, `SMOKE_OK.md`, `PUSH_ERROR.md` — оставлять в репо.

## НЕ трогать до «ок, собирай APK»
- Capacitor (`@capacitor/*`), `android/`, `package-lock.json`.
- `main.ts` (digital-agency) — только чтение, по разрешению Босса.

## Preview
https://alexey17001700-coder.github.io/mobile_app/
