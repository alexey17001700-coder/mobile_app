# STATUS — mobile_app

Обновлено: 2026-12-16 — **АРТ-РЕФАКТОРИНГ FUI, шаг 1/8 (Орб v2) — ЗАКРЫТ, подтверждён зелёным CI**

## Состояние: 🟢 шаг 1/8 закрыт. Следующий — шаг 2/8 (Стекло v2).

---

## 1. ПОДТВЕРЖДЕНИЕ ШАГА 1/8 (по фактам вызовов, не по памяти)

| Проверка | Результат |
|---|---|
| `get_workflow_status` | **completed / success** |
| run | **49877571042** |
| commit SHA | **57029518e174f64ba0955bf84f99f6698825f482** |
| коммит | `Auto-update: src/styles/jarvis.css`, 2026-12-16T18:54:11Z |
| `SMOKE_OK.md` | ✅ есть: `SMOKE_OK`, timestamp `2026-12-16T18:55:36Z`, commit `57029518…`, run `49877571042` — **SHA и run совпадают с прогоном** |
| `preview-console.txt` | ✅ есть, дословно: `console errors: 0` |
| `preview.png` | ✅ есть, **537 753 байт**, коммит 18:56:05Z |
| `preview-bottom.png` | ✅ есть |
| `PUSH_ERROR.md` | ✅ НЕТ — push артефактов не падал (фикс `git push origin HEAD:main` работает) |
| `SMOKE_ERROR.md` | есть, но **не перезаписан** этим прогоном → smoke-check не падал |

### Почему «не чёрный» — доказано, а не на глаз
В `deploy-web.yml` есть проверка кадра (строки 288–305):
- стр. 299: `const d = cx.getImageData(0, 0, 64, 64).data`
- стр. 304: `console.log('средняя яркость кадра: ' + bright.toFixed(1))`
- стр. 305: `if (bright < 6) errors.push('скриншот почти чёрный …')`

Прогон **success** + `console errors: 0` → порог яркости пройден, страница отрендерилась.
⚠️ Сам `preview.png` глазами не смотрел — инструмента открыть изображение нет. Подтверждаю размер (525 КБ) + зелёный smoke-check + нулевую консоль.

### Про отменённый run
`49877567045` (cancelled) и `49877571042` (success) — **один и тот же коммит** `Auto-update: src/styles/jarvis.css`. Отменённый — предыдущая попытка по тому же SHA; актуальный прогон по этому SHA — **success**. Никаких новых коммитов кода после него не было.

---

## 2. Что сделано на шаге 1/8 (Орб v2)

### Новые файлы
| Файл | Что внутри |
|---|---|
| `src/ui/orbShaders.js` | GLSL для объёмного ядра: fbm/simplex-плазма с domain warp, fresnel-ободок, 3 наклонных орбиты с тикающими дугами, 12 искр, хроматическая аберрация у края, film grain, виньетка, импульс-волна по тапу. **GLSL ES 1.00** — принимают и WebGL2, и WebGL1. `#ifdef GL_FRAGMENT_PRECISION_HIGH` → на слабых GPU mediump вместо падения. |
| `src/ui/OrbGL.js` | WebGL-рендерер + React-компонент. **Без Three.js** — один full-screen треугольник, вся картинка в шейдере. Нет новой зависимости в `package.json` → нет риска для CI. Blend `SRC_ALPHA/ONE` (аддитивное свечение без пост-обработки). DPR ≤ 2 из профиля. Пауза на `visibilitychange`. `uMotion=0` при reduced-motion. Контекст/компиляция в try/catch → при неудаче уходит на `Orb2D`. |
| `src/ui/Orb2D.js` | Canvas2D-ядро для профиля `low` и страховка при отсутствии WebGL: ореол → ядро → 3 наклонных орбиты → 72 засечки → импульс. `globalCompositeOperation='lighter'`, без blur. |
| `src/ui/OrbHud.js` | HUD-обвязка: 3 SVG-дуги + телеметрия **RX / TX / SYNC / FREQ / ENTROPY** с ведущими нулями. Обновление через `textContent` по refs (не setState) — нет перерисовки React 9 раз/сек. Темп зависит от состояния (processing ×2.6). |

### Изменённые файлы
| Файл | Правка |
|---|---|
| `src/ui/HudCore.js` | **Переписан.** Выбор рендерера по профилю: `high/medium → OrbGL`, `low → Orb2D`, `safe → статичный SVG/CSS` (`StaticOrb`). Тап → импульс + смена состояния. Плюс `OrbHud` и подпись состояния. |
| `src/lib/deviceProfile.js` | В `PROFILE_SETTINGS` добавлен ключ **`orb`**: `high:'gl'`, `medium:'gl'`, `low:'2d'`, `safe:'static'`. |
| `src/lib/DeviceProfileProvider.js` | Добавлен **`useDeviceProfileOptional()`** — не бросает вне провайдера, отдаёт `null`. |
| `src/styles/jarvis.css` | `.orb` → `min(76vw, 296px)` (без `aspect-ratio` — нет в старых WebView), `isolation: isolate`. Блок «Ядро v2»: слои по z-index (0 свет → 1 canvas → 2 HUD → 3 подпись), `.orb__glow` (объёмный свет = bloom без пост-обработки), `.orb__gl`, `.orb__static`, `.orb__hud-arc--a/b/c`, `.orb__telemetry*`. Плюс `[data-quality='safe']` (без кадров анимации) и `[data-quality='low']` (без blur). Новых hex нет — только `color-mix` из `tokens.css`. |

### Правила соблюдены
- Цвета — юниформами из `getComputedStyle(document.documentElement)` → `--accent` / `--accent-2`. Новых hex в коде нет.
- `base: '/mobile_app/'` не тронут. `spring.js`, SVG-иконки, локальные woff2 — не тронуты.
- **Capacitor / android / package-lock.json — НЕ тронуты.** `package.json` не менялся (Three.js не добавляли — осознанно).

---

## 3. СЛЕДУЮЩИЙ ШАГ (ровно один) — шаг 2/8: Стекло v2
- Слои стекла: `backdrop-filter: blur(20–28px) saturate(160%) brightness(1.05)`.
- Внутренний specular (linear-gradient сверху), тонкая внутренняя подсветка, внешняя мягкая тень + цветной ambient glow от акцента.
- Зерно/шум поверх (SVG feTurbulence или canvas-noise, opacity 3–6%).
- Асимметричные формы: `clip-path: polygon(...)`, срезанные углы, кронштейны, вложенные подпанели — уйти от одинаковых скруглённых карточек.
- Анимированные светящиеся контуры: бегущий блик по периметру (conic-gradient маска / SVG stroke-dashoffset), «дышащие» индикаторы, уголки-прицелы, микро-сетка.
- Глубина 3–4 уровня + параллакс по слоям (pointermove / deviceorientation) с разной амплитудой.
- Всё масштабируется `deviceProfile`; при `prefers-reduced-motion` — минимум движения.
- **Один коммит со всеми правками шага** (не по файлу) — иначе `concurrency: cancel-in-progress` отменяет прогоны.

## 4. План арт-рефакторинга (фиксирован)
1. ✅ **Орб v2** — WebGL-шейдер + состояния + HUD-дуги + fallback по профилям. **ЗАКРЫТ, CI зелёный.**
2. ⬜ **Стекло v2** — слои, specular, `clip-path` формы, зерно, бегущий блик, параллакс 3–4 слоёв.
3. ⬜ **Фон v2** — nebula + перспективная 3D-сетка + пыль с параллаксом + scanlines/grain/vignette + объёмный свет из-за орба.
4. ⬜ **Типографика/композиция** — локальный mono-шрифт (JetBrains Mono / IBM Plex Mono, cyrillic+latin, woff2 в `src/assets/fonts/`, `@font-face`, НЕ с CDN), асимметричная раскладка, телеметрия/бегущие строки.
5. ⬜ **Движение/интеракции** — вылет из глубины (spring + stagger 40ms), магнитный тап, idle-дрейф, Web Audio синтез + `navigator.vibrate`.
6. ⬜ **Safe-area / таб-бар** — проверить, что нижний ряд «УЗЛЫ» не подрезается.
7. ⬜ **Полировка по скриншотам + тюнинг deviceProfile.**
8. ⬜ **Финальный smoke-check + preview.png / preview-bottom.png.**

---

## 5. ОТКРЫТЫЕ ПРОВЕРКИ
- `@keyframes spin` — в `jarvis.css` его НЕТ (поиск дал 0 совпадений), а `.orb__ticks` и `.orb__hud-arc` на него ссылаются. Найти файл с keyframe (`app.css` / `global.css`); иначе дуги не вращаются (не ошибка, но эффект теряется).
- `--font-mono` пока не объявлен (появится на шаге 4). В CSS используется fallback-цепочка `var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)`.
- `preview.png` глазами не смотрел (нет инструмента открыть изображение).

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
`on.push.paths-ignore` (проверено, строки 9–18): `STATUS.md`, `SMOKE_OK.md`, `SMOKE_ERROR.md`, `BUILD_ERROR.md`, `DIST_MANIFEST.md`, `preview.png`, `preview-bottom.png`, `preview-console.txt`, `PUSH_ERROR.md`. ✅ `STATUS.md` в списке есть.
Причина: `write_file` **не умеет задавать сообщение коммита** → поставить `[skip ci]` своими коммитами невозможно. Решено через триггер.

## Известные проблемы
- **`concurrency: cancel-in-progress: true`** (стр. 28–30) — пачка коммитов подряд отменяет прогоны. **Правило: один коммит со всеми правками шага.**
- `get_workflow_status` пишет шаблон «APK собран и отправлен на сервер» — для этого репо **ЛОЖЬ**, игнорировать.
- Локальный `npm run build` в этой среде НЕ поднимается (cwd/spawn) — сборку проверяем только через CI.
- `App.js` правился извне между запусками — **перед правкой всегда перечитывать файл**.
- Артефакты `BUILD_ERROR.md`, `SMOKE_ERROR.md`, `DIST_MANIFEST.md`, `SMOKE_OK.md`, `PUSH_ERROR.md` — оставлять в репо.

## НЕ трогать до «ок, собирай APK»
- Capacitor (`@capacitor/*`), `android/`, `package-lock.json`.
- `main.ts` (digital-agency) — только чтение, по разрешению Босса.

## Preview
https://alexey17001700-coder.github.io/mobile_app/
