# STATUS — mobile_app

Обновлено: 2026-12-16 — **JARVIS FUI + окно «Агент/Штаб»**

## Состояние: 🟡 шаг 2/8, хвост — фикс push запушен, ждём прогон

---

## 1. Что сделано в этом запуске (фикс push + диагностика)
Файл: `.github/workflows/deploy-web.yml` (проверено чтением, строки 288–374).

1. **`git push` → `git push origin HEAD:main`** в обоих шагах:
   - `Save smoke log on failure` (стр. 317)
   - `Publish smoke artifacts` (стр. 346)
   Причина: `actions/checkout@v4` на событии `push` ставит **detached HEAD** → push без refspec падает (`not currently on a branch`).
2. **Убран `|| true` и `continue-on-error: true`** с обоих шагов публикации → падение push теперь **валит прогон** (раньше success был ложным).
3. **`PUSH_ERROR.md`** — при падении push пишется stdout+stderr (`push.out`) + run id + commit SHA + timestamp, затем `exit 1` (стр. 317–329, 346–358).
4. **`git pull --rebase --autostash origin main || true`** оставлен перед push (стр. 314, 343).
5. **Страховка `actions/upload-artifact@v4`** — шаг `Upload preview artifacts` (`if: always()`, стр. 362–374): кладёт `SMOKE_OK.md`, `preview.png`, `preview-bottom.png`, `preview-console.txt`, `PUSH_ERROR.md` как артефакт **`preview-artifacts`** (`if-no-files-found: ignore`).
6. **`PUSH_ERROR.md` добавлен в `paths-ignore`** (стр. 18) — коммит этого файла не триггерит прогон.

## 2. Прогон (один запрос get_workflow_status за запуск)
- `get_workflow_status(mobile_app)` → **pending**
- run: **49864092170**
- коммит: `Auto-update: .github/workflows/deploy-web.yml`
- время: **2026-12-16T17:50:05Z**
- ссылка: https://github.com/alexey17001700-coder/mobile_app/actions/runs/49864092170
- ⚠️ Строку инструмента «APK собран и отправлен на сервер» ИГНОРИРУЕМ — шаблонная ложь, Capacitor/android не подключены.

## 3. Артефакты в репо — на момент этого запуска
| Файл | Есть? |
|---|---|
| `SMOKE_OK.md` | ❌ НЕТ (ждём прогон) |
| `preview.png` | ❌ НЕТ |
| `preview-bottom.png` | ❌ НЕТ |
| `preview-console.txt` | ❌ НЕТ |
| `PUSH_ERROR.md` | ❌ НЕТ (появится только при падении push) |

## 4. КРИТЕРИЙ ЗАКРЫТИЯ ШАГА 2/8
Шаг 2/8 считается закрытым, когда **оба** условия выполнены:
- прогон `deploy-web.yml` = **completed / success**;
- `SMOKE_OK.md` + `preview.png` + `preview-console.txt` есть **в репо ИЛИ в артефактах run'а** (`preview-artifacts`), и `preview-console.txt` **без console errors**.

Если push снова упадёт — читаем `PUSH_ERROR.md` (в репо или в артефактах) и чиним по точной ошибке.

## 5. СЛЕДУЮЩИЙ ШАГ
1. Один опрос `get_workflow_status` → дождаться `completed`.
2. Проверить критерий п. 4.
3. Зелёно → **шаг 2/8 ЗАКРЫТ** → **шаг 3/8: система окон** (разворот spring, сворачивание, закрытие, драг с инерцией и границами).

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
`on.push.paths-ignore` (стр. 9–18): `STATUS.md`, `SMOKE_OK.md`, `SMOKE_ERROR.md`, `BUILD_ERROR.md`, `DIST_MANIFEST.md`, `preview*.png`, `preview-console.txt`, `PUSH_ERROR.md`.
Причина: `write_file` **не умеет задавать сообщение коммита** → поставить `[skip ci]` своими коммитами невозможно. Решено через триггер.

## Известные проблемы
- **Артефакты не доезжали при зелёном прогоне** — push скрыт `|| true` + `continue-on-error`. ФИКС в этом запуске (см. п. 1), результат ждём.
- `get_workflow_status` пишет шаблон «APK собран и отправлен на сервер» — для этого репо **ЛОЖЬ**, игнорировать.
- Локальный `npm run build` в этой среде НЕ поднимается (cwd/spawn) — сборку проверяем только через CI.
- `App.js` правился извне между запусками — **перед правкой всегда перечитывать файл**.
- Артефакты `BUILD_ERROR.md`, `SMOKE_ERROR.md`, `DIST_MANIFEST.md`, `SMOKE_OK.md`, `PUSH_ERROR.md` — оставлять в репо.

## НЕ трогать до «ок, собирай APK»
- Capacitor (`@capacitor/*`), `android/`, `package-lock.json`.
- `main.ts` (digital-agency) — только чтение, по разрешению Босса.

## Preview
https://alexey17001700-coder.github.io/mobile_app/
