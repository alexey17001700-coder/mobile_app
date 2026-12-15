# STATUS — mobile_app

Обновлено: запуск от 2026-12-15 (правка нижнего отступа + SMOKE_OK + Playwright)

## Состояние: 🟡 ПРАВКИ ЗАПУШЕНЫ, ЖДЁМ ПРОГОН

## Что сделано в этом запуске
1. **Нижний отступ под таб-бар (фикс подрезанных карточек):**
   - `src/styles/app.css`: добавлен токен `--tabbar-h: 75px` в `.app` (8 + [8+22+5+16+8] + 8).
   - `.view`: `padding: 18px 18px calc(var(--tabbar-h) + 16px + env(safe-area-inset-bottom))` (было `env(...) + 104px`).
   - `.view`: добавлен `min-height: 0` — защита от сломанного внутреннего скролла во flex-контейнере.
2. **SMOKE_OK.md:** новый шаг `Write SMOKE_OK.md` (`if: success()`) — пишет `SMOKE_OK` + timestamp + commit SHA + run id.
3. **Playwright-скриншот:** новый шаг `Screenshot preview (Playwright)` (`if: success()`) —
   headless Chromium, viewport 390×844, ждёт 2.5с, ловит console/pageerror/requestfailed,
   снимает `preview.png` (верх) и `preview-bottom.png` (скролл `.view` в конец),
   пишет `preview-console.txt`. Если есть ошибки в консоли — `exit 1`.
4. **Публикация артефактов:** шаг `Publish smoke artifacts` (`if: always()`) коммитит
   `SMOKE_OK.md`, `preview.png`, `preview-bottom.png`, `preview-console.txt` с `[skip ci]`.

## Почему 404 был и что с ним (закрыто ранее)
Баг в smoke-check: двойной префикс `/mobile_app/mobile_app/assets/...`. В HTML путь уже с
префиксом (base применён). Исправлено: ассеты качаются от `HOST` без дублирования + ретраи + cache-buster.

## Ждём
- Прогон на коммите с этими правками (без `[skip ci]` → workflow стартует сам).
- Если `in_progress` → проверить в следующем запуске.
- Если `success` → прочитать `SMOKE_OK.md` и `preview-console.txt`.

## Следующий шаг
- Один запрос `get_workflow_status`. Если `success` и `SMOKE_OK.md` есть → финальный отчёт Боссу.
- Если `failure` → прочитать `SMOKE_ERROR.md`, диагноз, чинить.

## Известные проблемы
- `get_workflow_status` пишет шаблон «APK собран и отправлен на сервер» — **ложь для этого репо**.
- `BUILD_ERROR.md` устаревший (прогон 49610977047) — оставлен намеренно.

## НЕ трогать до «ок, собирай APK»
- Capacitor (`@capacitor/*`), `android/`, `package-lock.json`.

## Preview
https://alexey17001700-coder.github.io/mobile_app/
