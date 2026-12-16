# STATUS — mobile_app

Обновлено: 2026-12-15 — **JARVIS FUI + окно «Агент/Штаб»**

## Состояние: 🟡 шаг 2/8 — прогон ЗЕЛЁНЫЙ, но артефакты в репо НЕ доехали

---

## 1. Прогон (один запрос get_workflow_status за запуск)
- `get_workflow_status(mobile_app)` → **completed / success**
- run: **49647369808**
- коммит: `Auto-update: STATUS.md`
- время: **2026-12-15T21:06:13Z**
- ⚠️ Строку инструмента «APK собран и отправлен на сервер» ИГНОРИРУЕМ — шаблонная ложь, Capacitor/android не подключены.

## 2. Артефакты в репо — проверено вызовами
| Файл | Есть? | Как проверено |
|---|---|---|
| `SMOKE_OK.md` | ❌ НЕТ | `read_file` → «файл не найден»; `list_repo_files` → отсутствует |
| `preview.png` | ❌ НЕТ | `list_repo_files` |
| `preview-bottom.png` | ❌ НЕТ | `list_repo_files` |
| `preview-console.txt` | ❌ НЕТ | `list_repo_files` |
| `SMOKE_ERROR.md` | ✅ есть, **не перезаписан** | `get_file_info` → последний коммит **21:04:23Z**, содержимое = старый прогон **49646684258** |
| `DIST_MANIFEST.md` | ✅ есть | `list_repo_files` |

## 3. Что из этого следует (факты + помеченный вывод)
**ФАКТ:** прогон success; `SMOKE_ERROR.md` после 21:04 не перезаписывался → в этом прогоне smoke-check НЕ падал.
**ВЫВОД (логический, не из логов):** шаг `Smoke check` (стр. 155) НЕ обёрнут в `continue-on-error` → его падение дало бы `failure` всего прогона. Прогон success + `SMOKE_ERROR.md` не тронут ⇒ **smoke-check прошёл**, `SMOKE_OK.md` в раннере создан.
**ФАКТ (причина, почему файлов нет):** шаги публикации артефактов закрыты `continue-on-error: true` + `git push || true`:
- `Save smoke log on failure` — стр. 291–315
- `Publish smoke artifacts` — стр. 319–331 (`if: always()`, `git commit ... || true`, `git pull --rebase ... || true`, `git push || true`)

⇒ **Падение push НЕ меняет статус прогона.** Поэтому `success` ≠ «артефакты доехали». Это и есть разрыв: зелёный прогон, но пусто в репо.

## 4. ГИПОТЕЗА причины падения push (НЕ подтверждена — логов шага у меня нет)
`actions/checkout@v4` на событии `push` ставит **detached HEAD** (чекаутит SHA, а не ветку). Тогда `git commit` работает, а `git push` **без refspec** падает: `fatal: You are not currently on a branch`. Ошибка скрыта `|| true`.
**Фикс (если гипотеза верна):** заменить `git push` → `git push origin HEAD:main` в обоих шагах (стр. 315 и 331).
**Как проверить без логов Actions:** дописать в эти шаги запись вывода `git push` в файл (`PUSH_ERROR.md`) — тогда причину читаем из репо.
⚠️ Это гипотеза, а не доказанный факт. Прямо: **нужен либо инструмент чтения логов шага Actions, либо диагностика файлом.**

## 5. СЛЕДУЮЩИЙ ШАГ (шаг 2/8, хвост)
1. `git push` → `git push origin HEAD:main` в стр. 315 и 331 + писать вывод push в `PUSH_ERROR.md`.
2. Пуш без `[skip ci]` → дождаться `completed` (один опрос за запуск).
3. Если `SMOKE_OK.md` + `preview.png` + `preview-console.txt` появились и консоль чистая → **шаг 2/8 ЗАКРЫТ**.
4. Только потом **шаг 3/8: система окон** (разворот spring, сворачивание, закрытие, драг с инерцией и границами).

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
- `src/ui/Backdrop.js` — живой фон: canvas-звёзды, туманность, 3D-сетка, радарные кольца, скан-линия.
- `src/ui/HudCore.js` — орб: 72 тика, 3 кольца, состояния listening/processing/speaking.
- `src/ui/Glass.js` — стекло: `backdrop-filter: blur(16px) saturate(1.2)`, рамка accent, кронштейны, idle-плавание, параллакс.
- `src/styles/jarvis.css` — стили фона/орба/стекла; новых hex нет (только `color-mix` из `tokens.css`).
- `src/screens/Core.js` — экран «Ядро». `src/App.js` — таб «Ядро» первым, Backdrop, бренд JARVIS.
- `src/main.js` — дубль импорта `jarvis.css` убран.
- **Safe-area:** `app.css` → `--tabbar-h: 75px` + `.view { padding: 18px 18px calc(var(--tabbar-h) + 16px + env(safe-area-inset-bottom)); min-height: 0 }`.
- Сохранены: 12 локальных woff2, `spring.js`, SVG-иконки (эмодзи нет), палитра/радиусы, кастомные контролы. Base `/mobile_app/` не тронут.

## Петля прогонов — ЗАКРЫТА (на уровне триггера)
`on.push.paths-ignore` (стр. 9–17): `STATUS.md`, `SMOKE_OK.md`, `SMOKE_ERROR.md`, `BUILD_ERROR.md`, `DIST_MANIFEST.md`, `preview*.png`, `preview-console.txt`.
Причина: `write_file` **не умеет задавать сообщение коммита** → поставить `[skip ci]` своими коммитами невозможно. Решено через триггер.

## Известные проблемы
- **Артефакты не доезжают при зелёном прогоне** (см. п. 3–4) — push скрыт `|| true` + `continue-on-error`.
- `get_workflow_status` пишет шаблон «APK собран и отправлен на сервер» — для этого репо **ЛОЖЬ**, игнорировать.
- Локальный `npm run build` в этой среде НЕ поднимается (cwd/spawn) — сборку проверяем только через CI.
- `App.js` правился извне между запусками — **перед правкой всегда перечитывать файл**.
- Артефакты `BUILD_ERROR.md`, `SMOKE_ERROR.md`, `DIST_MANIFEST.md`, `SMOKE_OK.md` — оставлять в репо.

## НЕ трогать до «ок, собирай APK»
- Capacitor (`@capacitor/*`), `android/`, `package-lock.json`.
- `main.ts` (digital-agency) — только чтение, по разрешению Босса.

## Preview
https://alexey17001700-coder.github.io/mobile_app/
