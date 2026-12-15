import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.js'

// Шрифты вложены в репо (fontsource) — не с CDN.
// Иначе в APK офлайн-режим ломается: без сети текст падает на системный шрифт.
// Веса подобраны по реальному CSS: Unbounded 400/600/800, Manrope 400/500/600/700.
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/600.css'
import '@fontsource/unbounded/800.css'
import '@fontsource/manrope/400.css'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/600.css'
import '@fontsource/manrope/700.css'

import './styles/tokens.css'
import './styles/global.css'
import './styles/app.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
