# STATUS — mobile_app

Обновлено: 2026-12-16 — **АРТ-РЕФАКТОРИНГ FUI, шаг 1/8: Орб v2 (WebGL-шейдер + HUD-дуги + fallback по профилям)**

## Состояние: 🟡 код орба v2 запушен, но прогон CI НЕ подтверждён (последний = cancelled)

---

## 1. Что сделано в этом запуске (шаг 1/8 плана арт-рефакторинга)

### Новые файлы
| Файл | Что внутри |
|---|---|
| `src/ui/orbShaders.js` | GLSL для объёмного ядра: fbm/simplex-плазма с domain warp, fresnel-ободок, 3 наклонных орбиты с тикающими дугами, 12 искр, хроматическая аберрация у края, film grain, виньетка, импульс-волна по тапу. **GLSL ES 1.00** (attribute/gl_FragColor) — принимают и WebGL2, и WebGL1. `#ifdef GL_FRAGMENT_PRECISION_HIGH` — на слабых GPU уходим в mediump, а не падаем. |
| `src/ui/OrbGL.js` | WebGL-рендерер + React-компонент. **Без Three.js** — один full-screen треугольник, вся картинка в шейдере. Нет новой зависимости в `package.json` → нет риска для сборки в CI. Blend `SRC_ALPHA/ONE` (аддитивное свечение без пост-обработки). DPR ≤ 2 из профиля. Пауза на `visibilitychange`. `uMotion=0` при reduced-motion. Контекст/компиляция шейдера в try/catch → при неудаче сам уходит на `Orb2D`. |
| `src/ui/Orb2D.js` | Canvas2D-ядро для профиля `low` и как страховка при отсутствии WebGL: ореол → ядро → 3 наклонных орбиты (dash + lineDashOffset) → 72 засечки → импульс. `globalCompositeOperation='lighter'`, без blur. |
| `src/ui/OrbHud.js` | HUD-обвязка: 3 SVG-дуги (dasharray + вращение) + живая телеметрия **RX / TX / SYNC / FREQ / ENTROPY** с ведущими нулями. Значения обновляются через `textContent` по refs (не setState) — нет перерисовки React 9 раз в секунду. Темп телеметрии зависит от состояния (processing ×2.6). |

### Изменённые файлы
| Файл | Правка |
|---|---|
| `src/ui/HudCore.js` | **Переписан.** Выбирает рендерер по профилю: `high/medium → OrbGL`, `low → Orb2D`, `safe → статичный SVG/CSS` (компонент `StaticOrb`). Тап → импульс + смена состояния. Плюс `OrbHud` и подпись состояния. |
| `src/lib/deviceProfile.js` | В `PROFILE_SETTINGS` добавлен ключ **`orb`**: `high:'gl'`, `medium:'gl'`, `low:'2d'`, `safe:'static'`. |
| `src/lib/DeviceProfileProvider.js` | Добавлен **`useDeviceProfileOptional()`** — не бросает вне провайдера, отдаёт `null` (компонент берёт безопасный дефолт). |
| `src/styles/jarvis.css` | `.orb` → `width/height: min(76vw, 296px)` (без `aspect-ratio` — его нет в старых WebView), `isolation: isolate`. Добавлен блок «Ядро v2»: слои по z-index (0 свет → 1 canvas → 2 HUD → 3 подпись), `.orb__glow` (объёмный свет на фон = bloom без пост-обработки), `.orb__gl`, `.orb__static`, `.orb__core--static`, `.orb__hud`, `.orb__hud-arc--a/b/c`, `.orb__telemetry*`. Плюс `[data-quality='safe']` (ни одного кадра анимации) и `[data-quality='low']` (без blur). Новых hex нет — только `color-mix` из `tokens.css`. |

### Правила соблюдены
- Цвета — юниформами из `getComputedStyle(document.documentElement)` → `--accent` / `--accent-2` из `tokens.css`. Новых hex в коде нет.
- `base: '/mobile_app/'` не тронут. `spring.js`, SVG-иконки, локальные woff2 — не тронуты.
- **Capacitor / android / package-lock.json — НЕ тронуты.** `package.json` не менялся (Three.js не добавляли — осознанно).

---

## 2. Прогон CI — НЕ ПОДТВЕРЖДЁН
- `get_workflow_status(mobile_app)` → **completed / cancelled**
- run: **49877567045**, коммит `Auto-update: src/styles/jarvis.css`, 2026-12-16T18:54:10Z
- ссылка: https://github.com/alexey17001700-coder/mobile_app/actions/runs/49877567045
- **`cancelled` ≠ `success`.** Причина, скорее всего, `concurrency: cancel-in-progress: true`: мои коммиты шли пачкой (5 файлов, потом ещё 4), каждый новый отменял предыдущий прогон.
- ⚠️ **Сборка орба v2 НЕ подтверждена.** Локальный `npm run build` в этой среде не поднимается — проверка только через CI.
- ⚠️ **Логи шага Actions мне недоступны** — нужен инструмент чтения лога шага, иначе причину падения вижу только через `BUILD_ERROR.md` / `SMOKE_ERROR.md`.

---

## 3. СЛЕДУЮЩИЙ ШАГ (ровно один)
1. Один `get_workflow_status` → дождаться `completed / success` на коммите с орбом v2.
2. Если `failure` → прочитать `BUILD_ERROR.md` (шаг `Build` пишет хвост лога) и `SMOKE_ERROR.md`, починить.
3. Если `success` + артефакты (`SMOKE_OK.md`, `preview.png`, `preview-console.txt`) на месте и консоль чистая → **шаг 1/8 арт-рефакторинга ЗАКРЫТ**.
4. Дальше по плану — **шаг 2/8: Стекло v2** (слои, specular, `clip-path` формы, зерно, анимированные контуры, параллакс по слоям).

## 4. План арт-рефакторинга (фиксирован)
1. ✅ **Орб v2** — WebGL-шейдер + состояния + HUD-дуги + fallback по профилям (код запушен, CI не подтверждён).
2. ⬜ **Стекло v2** — слои, внутренний specular, `clip-path` скошенные панели, зерно, бегущий блик по периметру, параллакс 3–4 слоёв.
3. ⬜ **Фон v2** — nebula + перспективная 3D-сетка + пыль с параллаксом + scanlines/grain/vignette + объёмный свет из-за орба.
4. ⬜ **Типографика/композиция** — локальный mono-шрифт (JetBrains Mono / IBM Plex Mono, cyrillic+latin, woff2 в `src/assets/fonts/`, `@font-face`, НЕ с CDN), асимметричная раскладка, телеметрия/бегущие строки.
5. ⬜ **Движение/интеракции** — вылет из глубины (spring + stagger 40ms), магнитный тап, idle-дрейф, Web Audio синтез (whoosh/click/confirm/hum) + `navigator.vibrate`.
6. ⬜ **Safe-area / таб-бар** — проверить, что нижний ряд «УЗЛЫ» не подрезается.
7. ⬜ **Полировка по скриншотам + тюнинг deviceProfile.**
8. ⬜ **Финальный smoke-check + preview.png / preview-bottom.png.**

---

## 5. ОТКРЫТЫЕ ПРОВЕРКИ (не подтверждено)
- Где объявлен `@keyframes spin` — в `jarvis.css` его НЕТ (поиск дал 0 совпадений), а `.orb__ticks` и новые `.orb__hud-arc` на него ссылаются. Нужно найти файл с этим keyframe (вероятно `app.css` или `global.css`) и убедиться, что он есть; иначе дуги просто не вращаются (не ошибка, но эффект теряется).
- `--font-mono` пока не объявлен (появится на шаге 4). В CSS используется fallback-цепочка `var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)` — телеметрия читается и без него.
- `preview.png` не смотрел (нет инструмента открыть изображение).

---

## СХЕМА РОУТЕРА ИЗ myntc (main.ts, репо digital-agency) — ИСТОЧНИК ПРАВДЫ
Доступ дан Боссом. Прочитаны `main.ts` и клиент `chat.js` (digital-agency).
- **База роутера:** `https://shtab-boss.duckdns.org:8443` — чат: `POST` на корень.
- **Запрос:** `{ messages:[{role,content}], temperature:0.7, model:"zveno", userKeys:{ architectKey:"<кодовое слово>" }, image:null, isBoss:true, isHackerMode:false }`
- Кодовое слово → `userKeys.architectKey`; сервер сверяет с `ZVENO_CODE_WORD` и сам подставляет ключ. Ключей в репо/коде/логах НЕТ — только localStorage.
- **Ответ:** `{ choices:[{ message:{ content:"..." } }] }`; ошибка → `{ success:false, error:"..." }` HTTP 400/500.
- В приложении зовём ТОЛЬКО роутер. Апстрим (`api.zveno.ai`) — на сервере.

---

## Петля прогонов — ЗАКРЫТА (на уровне триггера)
`on.push.paths-ignore`: `STATUS.md`, `SMOKE_OK.md`, `SMOKE_ERROR.md`, `BUILD_ERROR.md`, `DIST_MANIFEST.md`, `preview*.png`, `preview-console.txt`, `PUSH_ERROR.md`.
Причина: `write_file` **не умеет задавать сообщение коммита** → поставить `[skip ci]` своими коммитами невозможно. Решено через триггер.

## Известные проблемы
- **Артефакты не доезжали при зелёном прогоне** — push был скрыт `|| true` + `continue-on-error`. ФИКС: `git push origin HEAD:main`, `|| true`/`continue-on-error` убраны, при падении пишется `PUSH_ERROR.md` + `exit 1`; страховка — артефакт `preview-artifacts` (`upload-artifact@v4`, `if: always()`).
- **`concurrency: cancel-in-progress: true`** — пачка коммитов подряд отменяет прогоны. Коммитить по одному файлу за запуск.
- `get_workflow_status` пишет шаблон «APK собран и отправлен на сервер» — для этого репо **ЛОЖЬ**, игнорировать.
- Локальный `npm run build` в этой среде НЕ поднимается (cwd/spawn) — сборку проверяем только через CI.
- `App.js` правился извне между запусками — **перед правкой всегда перечитывать файл**.
- Артефакты `BUILD_ERROR.md`, `SMOKE_ERROR.md`, `DIST_MANIFEST.md`, `SMOKE_OK.md`, `PUSH_ERROR.md` — оставлять в репо.

## НЕ трогать до «ок, собирай APK»
- Capacitor (`@capacitor/*`), `android/`, `package-lock.json`.
- `main.ts` (digital-agency) — только чтение, по разрешению Босса.

## Preview
https://alexey17001700-coder.github.io/mobile_app/
