import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base нужен для GitHub Pages: сайт живёт в подпапке /<repo>/
// Для Capacitor base станет './' — переопределяется через VITE_BASE.
const base = process.env.VITE_BASE || '/mobile_app/'

export default defineConfig({
  base,
  plugins: [
    // Явно разрешаем JSX в файлах .js — инструмент записи не принимает расширение .jsx,
    // поэтому весь React-код лежит в .js.
    react({ include: /\.[jt]sx?$/ })
  ],
  esbuild: {
    include: /src\/.*\.js$/,
    loader: 'jsx'
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    target: 'es2019',
    sourcemap: false
  },
  server: {
    host: true,
    port: 5173
  }
})
