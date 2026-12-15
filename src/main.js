import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.js'

// Шрифты вложены в репо файлами (src/assets/fonts/*.woff2) + свой @font-face.
// Никакого CDN и никаких npm-пакетов шрифтов — иначе в APK офлайн-режим ломается,
// а сборка зависит от резолва чужих exports-карт.
import './styles/fonts.css'

import './styles/tokens.css'
import './styles/global.css'
import './styles/app.css'
import './styles/jarvis.css'
import './styles/jarvis.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
