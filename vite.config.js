import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base нужен для GitHub Pages: сайт живёт в подпапке /<repo>/
// При сборке под Capacitor base станет './' — переопределяется через VITE_BASE.
const base = process.env.VITE_BASE || '/mobile_app/'

export default defineConfig({
  base,
  plugins: [react()],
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
