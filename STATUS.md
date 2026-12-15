# STATUS — mobile_app

Обновлено: 2026-12-15 — **JARVIS FUI + окно «Агент/Штаб»**

## Состояние: 🟡 шаг 2/8 — код готов, зелёный CI на новом коде НЕ подтверждён

---

## СХЕМА РОУТЕРА ИЗ myntc (main.ts, репо digital-agency) — ИСТОЧНИК ПРАВДЫ
Доступ дан Боссом. Прочитаны `main.ts` и клиент `chat.js` (digital-agency).

- **PROXY / база роутера:** `https://shtab-boss.duckdns.org:8443` (chat.js:1) — чат: `POST` на корень.
- **Запрос:** `{ messages:[{role,content}], temperature:0.7, model:"zveno", userKeys:{ architectKey:"<кодовое слово>" }, image:null, isBoss:true, isHackerMode:false }`
- Кодовое слово → `userKeys.architectKey`; сервер сверяет с `ZVENO_CODE_WORD` и сам подставляет ключ. В коде/репо ключа и слова НЕТ (только localStorage).
- **Ответ:** `{ choices:[{ message:{ content:"..." } }] }`; ошибка → `{ success:false, error:"..." }` HTTP 400/500.
- В приложении зовём ТОЛЬКО роутер. Апстрим (`api.zveno.ai`, deepseek) — на сервере, не в приложении.

---

## ЧТО СДЕЛАНО В ЭТОМ ЗАПУСКЕ (шаг 2/8 — хвост: сборка + smoke-check)

### Найдено чтением файлов (не по памяти)
- `src/main.js`: дубль импорта убран — осталась одна строка `import './styles/jarvis.css'` (строка 13). Последний коммит файла: **2026-12-15T19:59:49Z** → фикс закоммичен.
- Последний прогон по `get_workflow_status`: **49634081916 · completed · success** (20:00:09Z).
- **НО артефактов прогона в репо НЕТ:** `SMOKE_OK.md`, `preview.png`, `preview-bottom.png`, `preview-console.txt` — отсутствуют (проверено `list_repo_files` + `read_file`). Есть только `DIST_MANIFEST.md`, `BUILD_ERROR.md` (18:07:50Z), `SMOKE_ERROR.md` (19:23:01Z, старый прогон 49626245522).

### Диагноз (почему артефактов нет, хотя прогон «success»)
Джоба `deploy` чекаутит триггерный SHA, а джоба `build` **уже запушила** коммит `dist manifest [skip ci]`.
Локальная `main` в `deploy` отстала → `git push` **отклоняется (non-fast-forward)**, а `|| true` + `continue-on-error: true` это скрывают.
Итог: прогон зелёный, но `SMOKE_OK.md` и скриншоты **не доезжают в репо**. Подтвердить зелёный smoke-check было нечем.

### Починено
- **`.github/workflows/deploy-web.yml`** — в шагах `Save smoke log on failure` и `Publish smoke artifacts` перед `git push` добавлено
  `git pull --rebase --autostash origin main || true`. Проверено чтением строк 294–320.

---

## ЧТО ЖДЁМ (проверить в следующем запуске)
- Прогон от коммита с этим `STATUS.md`. Предыдущий пуш (фикс workflow) дал **run 49646088542** (20:59:53Z, queued) —
  он будет **отменён** новым пушем из-за `concurrency: cancel-in-progress: true`, это нормально.
- **Критерий успеха:** в репо появился `SMOKE_OK.md` (значит smoke-check реально прошёл) + `preview.png` и `preview-console.txt` (0 console errors).

## Следующий шаг
- Если `SMOKE_OK.md` есть и `preview-console.txt` без ошибок → **шаг 2/8 закрыт** → **шаг 3/8: система окон**
  (разворот из узла spring-анимацией, сворачивание, закрытие крестик/свайп/тап вне, драг с инерцией и границами).
- Если `SMOKE_ERROR.md` перезаписан новым прогоном → разобрать его и чинить.

---

## ШАГ 2/8 — СОСТОЯНИЕ КОДА (сделано ранее, подтверждено чтением)
- `src/ui/Backdrop.js` — живой фон: canvas-звёзды (130, с глубиной), туманность, 3D-сетка, радарные кольца, скан-линия; `prefers-reduced-motion` → один кадр.
- `src/ui/HudCore.js` — орб: 72 тика, 3 кольца, ядро, состояния `listening/processing/speaking` (пока визуал).
- `src/ui/Glass.js` — стекло: `backdrop-filter: blur(16px) saturate(1.2)`, рамка accent, кронштейны, idle-плавание, параллакс от `--px/--py`.
- `src/styles/jarvis.css` — все стили фона/орба/стекла; **новых hex нет** (только `color-mix` из `tokens.css`).
- `src/screens/Core.js` — экран «Ядро»: орб + панели «Системы» и «Узлы».
- `src/App.js` — таб «Ядро» первым, `Backdrop` над контентом, бренд PULSE → JARVIS.
- **Safe-area:** `src/styles/app.css` → `--tabbar-h: 75px` + `.view { padding: 18px 18px calc(var(--tabbar-h) + 16px + env(safe-area-inset-bottom)); min-height: 0 }`.
- Сохранены: локальные woff2 (12), `spring.js`, SVG-иконки (эмодзи нет), палитра/радиусы, кастомные контролы. Base `/mobile_app/` не тронут.

---

## Известные проблемы / на заметку
- `get_workflow_status` пишет шаблон «APK собран и отправлен на сервер» — для этого репо это **ЛОЖЬ**, игнорировать.
- `App.js` правился извне между запусками — **перед правкой всегда перечитывать файл**.
- Локальный `npm run build` в этой среде НЕ поднимается (cwd/spawn) — сборку проверяем только через CI.
- `BUILD_ERROR.md`, `SMOKE_ERROR.md`, `DIST_MANIFEST.md`, `SMOKE_OK.md` — оставлять в репо.

## НЕ трогать до «ок, собирай APK»
- Capacitor (`@capacitor/*`), `android/`, `package-lock.json`.
- `main.ts` (digital-agency) — только чтение, по разрешению Босса.

## Preview
https://alexey17001700-coder.github.io/mobile_app/
