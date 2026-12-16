# DIST MANIFEST

Прогон: 49865657697 · коммит: 3a8a43a8cc33c5e57acdaf8a927989852558b4c1

## Файлы в dist/
```
     31060  dist/assets/index-CAqRJK4I.css
    179911  dist/assets/index-CyBDCRxU.js
      7868  dist/assets/manrope-cyrillic-400-normal-BZUOmJok.woff2
      7804  dist/assets/manrope-cyrillic-500-normal-C_KgmX_m.woff2
      7808  dist/assets/manrope-cyrillic-700-normal-xxA9VfpE.woff2
     14404  dist/assets/manrope-latin-400-normal-BA2nI4O_.woff2
     14336  dist/assets/manrope-latin-500-normal-oWi-1Cqs.woff2
     14456  dist/assets/manrope-latin-700-normal-Dm28137k.woff2
     12208  dist/assets/unbounded-cyrillic-400-normal-2GwyjskV.woff2
     12516  dist/assets/unbounded-cyrillic-600-normal-DW6uzIMB.woff2
     13156  dist/assets/unbounded-cyrillic-800-normal--HlTIRd4.woff2
     19980  dist/assets/unbounded-latin-400-normal-DxT99aXF.woff2
     20952  dist/assets/unbounded-latin-600-normal-oRSANpZr.woff2
     21828  dist/assets/unbounded-latin-800-normal-CN2Hxyoo.woff2
      3544  dist/index.html
```

## dist/index.html
```html
<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1, user-scalable=no"
    />
    <meta name="theme-color" content="#0A0A0F" />
    <meta name="color-scheme" content="dark" />
    <meta name="description" content="PULSE — web-first мобильное приложение. Сайт сегодня, APK завтра." />
    <title>PULSE — mobile app</title>

    <!-- Шрифты вложены в репо файлами: src/assets/fonts/*.woff2 + src/styles/fonts.css. CDN не используется. -->

    <!-- Аварийный экран. Если модуль не загрузился или упал — пользователь видит текст,
         а не чёрную пустоту. Работает на чистом JS, до загрузки React. -->
    <style>
      #boot-guard {
        position: fixed;
        inset: 0;
        display: none;
        z-index: 10000;
        padding: 18px;
        overflow: auto;
        background: #0a0a0f;
        color: #f0f0f5;
        font: 13px/1.5 system-ui, -apple-system, sans-serif;
      }
      #boot-guard.is-on {
        display: block;
      }
      #boot-guard strong {
        display: block;
        margin-bottom: 8px;
        font-size: 15px;
      }
      #boot-guard p {
        margin: 0 0 12px;
        color: #6b6b80;
      }
      #boot-guard pre {
        margin: 0;
        white-space: pre-wrap;
        word-break: break-word;
        font-size: 11px;
        color: #6b6b80;
      }
    </style>
    <script>
      (function () {
        var shown = false
        function show(text) {
          if (shown) return
          shown = true
          var el = document.getElementById('boot-guard')
          if (!el) return
          el.classList.add('is-on')
          var pre = el.querySelector('pre')
          if (pre) pre.textContent = String(text || '')
        }
        window.__jarvisBootFail = show
        window.addEventListener('error', function (e) {
          if (e && e.target && e.target !== window && !e.message) {
            show('Ресурс не загрузился: ' + (e.target.src || e.target.href || 'неизвестный ресурс'))
            return
          }
          show((e && e.message ? e.message : 'Ошибка загрузки') + (e && e.filename ? '\n' + e.filename : ''))
        })
        window.addEventListener('unhandledrejection', function (e) {
          var r = e && e.reason
          show('Promise: ' + (r && r.message ? r.message : r))
        })
        setTimeout(function () {
          var root = document.getElementById('root')
          if (root && root.children.length === 0) {
            show('Модуль приложения не смонтировался за 8 секунд. Открой ?debug=1 для диагностики.')
          }
        }, 8000)
      })()
    </script>
    <script type="module" crossorigin src="/mobile_app/assets/index-CyBDCRxU.js"></script>
    <link rel="stylesheet" crossorigin href="/mobile_app/assets/index-CAqRJK4I.css">
  </head>
  <body>
    <div id="root"></div>
    <div id="boot-guard" role="alert">
      <strong>JARVIS: интерфейс не запустился</strong>
      <p>Приложение поймало сбой загрузки и показывает текст вместо пустого экрана.</p>
      <pre></pre>
    </div>
  </body>
</html>
```

## .woff2 в dist/
```
      7868  dist/assets/manrope-cyrillic-400-normal-BZUOmJok.woff2
      7804  dist/assets/manrope-cyrillic-500-normal-C_KgmX_m.woff2
      7808  dist/assets/manrope-cyrillic-700-normal-xxA9VfpE.woff2
     14404  dist/assets/manrope-latin-400-normal-BA2nI4O_.woff2
     14336  dist/assets/manrope-latin-500-normal-oWi-1Cqs.woff2
     14456  dist/assets/manrope-latin-700-normal-Dm28137k.woff2
     12208  dist/assets/unbounded-cyrillic-400-normal-2GwyjskV.woff2
     12516  dist/assets/unbounded-cyrillic-600-normal-DW6uzIMB.woff2
     13156  dist/assets/unbounded-cyrillic-800-normal--HlTIRd4.woff2
     19980  dist/assets/unbounded-latin-400-normal-DxT99aXF.woff2
     20952  dist/assets/unbounded-latin-600-normal-oRSANpZr.woff2
     21828  dist/assets/unbounded-latin-800-normal-CN2Hxyoo.woff2
```
