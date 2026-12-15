# STATUS — mobile_app

Обновлено: запуск 2026-12-15 — **JARVIS FUI + окно «Агент/Штаб»**

## Состояние: 🟢 JARVIS, шаг 1/8 — схема роутера из myntc выписана

## СХЕМА РОУТЕРА ИЗ myntc (main.ts, репо digital-agency) — ИСТОЧНИК ПРАВДЫ
Доступ к файлу дан Боссом. Прочитаны: `main.ts` (digital-agency) и клиент `chat.js` (digital-agency).

### Базовый URL и эндпоинт
- **PROXY / база роутера:** `https://shtab-boss.duckdns.org:8443`  (из `chat.js:1`)
- **Чат:** `POST` на сам PROXY (корень, без пути).
- Прочие ручки (не нужны для чата): `GET /api/chat_inbox`, `/api/github/*`, `/api/upload_apk`.

### Формат запроса (как реально шлёт клиент, chat.js:2547)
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
- **Кодовое слово** уходит в `userKeys.architectKey` (или `userKeys.zveno`).
  Сервер сверяет его с `ZVENO_CODE_WORD` из `/root/.env` и САМ подставляет реальный
  `ZVENO_API_KEY`. В коде/репо ключа и слова НЕТ. Клиент хранит слово в localStorage.
- `model`: `"zveno"` (DeepSeek через Zveno) | `"gigachat"` | `"duet"` (оба).
  Дефолт при отсутствии модели — канал Архитектора (Zveno).
- `image` — base64 или null (зрение через GigaChat). Для v1 можно null.

### Формат ответа
- **Успех:** `{ "choices": [{ "message": { "content": "<текст>" } }] }`  (main.ts:2962)
- **Ошибка:** `{ "success": false, "error": "<текст>" }`, HTTP 400/500 (main.ts:2971)
  ⚠️ На ошибке `choices` НЕ приходит — клиент не должен принимать ошибку за ответ.

### Апстрим на сервере (для понимания, НЕ звать из приложения)
- `ZVENO_URL = https://api.zveno.ai/v1/chat/completions`, модель `deepseek/deepseek-v4.1-flash`,
  OpenAI-совместимо, `Authorization: Bearer <ZVENO_API_KEY>` (ключ только на сервере).

### Что портируем в приложение (окно «Агент/Штаб»)
- В `localStorage`: `jarvis.agent.routerUrl` (дефолт = PROXY выше), `jarvis.agent.codeWord`.
- Запрос: `POST <routerUrl>` c телом `{ messages, temperature: 0.7, model: "zveno",
  userKeys: { architectKey: codeWord }, image: null, isBoss: true, isHackerMode: false }`.
- Ответ: читать `data.choices[0].message.content`; при `!res.ok` — `data.error`.
- **Секреты не коммитить.** Слово — только localStorage, в публичном Pages показать
  предупреждение «кодовое слово хранится только на устройстве».
- **CORS:** если браузер блокирует (Pages → роутер) — понятная ошибка
  «CORS: роутер не разрешает браузер; в APK будет работать или нужно разрешение origin». Не падать.
  Fallback без слова — локальные команды JARVIS.

## Предыдущее (закрыто)
- 404 на JS-ассете — баг в smoke-check (двойной префикс `/mobile_app/mobile_app/...`). Исправлено: ассеты качаются от `HOST` + ретраи + cache-buster.
- Нижний отступ под таб-бар: `--tabbar-h: 75px` + `padding-bottom: calc(var(--tabbar-h) + 16px + env(safe-area-inset-bottom))`.
- `SMOKE_OK.md` + Playwright `preview.png`/`preview-bottom.png` + `preview-console.txt` — шаги в workflow добавлены.

## Следующий шаг (шаг 2/8)
- Живой фон (звёздное поле/радар/сетка) + HUD-ядро JARVIS (орб listening→processing→speaking) +
  стеклянные панели (backdrop-filter blur 14–20px saturate 1.2) + safe-area. Строго по AGENTS.md, новых hex не вводить.

## НЕ трогать до «ок, собирай APK»
- Capacitor (`@capacitor/*`), `android/`, `package-lock.json`.
- main.ts (digital-agency) — только чтение, по разрешению Босса.

## Preview
https://alexey17001700-coder.github.io/mobile_app/
