import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.js'
import ErrorBoundary from './lib/ErrorBoundary.js'
import { DeviceProfileProvider } from './lib/DeviceProfileProvider.js'
import { installGlobalErrorHandlers, isSafeMode } from './lib/diagnostics.js'

// Шрифты вложены в репо файлами (src/assets/fonts/*.woff2) + свой @font-face.
// Никакого CDN и никаких npm-пакетов шрифтов — иначе в APK офлайн-режим ломается,
// а сборка зависит от резолва чужих exports-карт.
import './styles/fonts.css'

import './styles/tokens.css'
import './styles/global.css'
import './styles/app.css'
import './styles/jarvis.css'
import './styles/diag.css'

// Перехватчики ставим ДО рендера: если упадёт сам React — ошибка уже будет поймана
// и показана текстом, а не превратится в «немой» чёрный экран.
// Триггер деплоя: Pages переключён на источник «GitHub Actions» — проверяем отдачу dist.
installGlobalErrorHandlers()

// ?safe=1 / ?debug=1 или сохранённый флаг → тяжёлые эффекты выключены сразу,
// ещё до того как смонтируется React.
if (isSafeMode()) {
  document.documentElement.setAttribute('data-quality', 'safe')
}

const rootEl = document.getElementById('root')

if (!rootEl) {
  // Точки монтирования нет — это тоже не должно выглядеть как чёрный экран.
  document.body.innerHTML =
    '<div class="diag"><div class="diag__card">' +
    '<div class="diag__head"><span class="diag__dot"></span>' +
    '<span class="diag__title">JARVIS: нет точки монтирования</span></div>' +
    '<p class="diag__hint">В index.html не найден элемент #root. Пересоберите страницу.</p>' +
    '</div></div>'
} else {
  createRoot(rootEl).render(
    <React.StrictMode>
      <ErrorBoundary>
        <DeviceProfileProvider>
          <App />
        </DeviceProfileProvider>
      </ErrorBoundary>
    </React.StrictMode>
  )
}
