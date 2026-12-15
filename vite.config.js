import { defineConfig, transformWithEsbuild } from 'vite'
import react from '@vitejs/plugin-react'

// base нужен для GitHub Pages: сайт живёт в подпапке /<repo>/
// Для Capacitor base станет './' — переопределяется через VITE_BASE.
const base = process.env.VITE_BASE || '/mobile_app/'

// Весь React-код лежит в файлах .js (JSX внутри .js).
// Полагатьcя на esbuild.include нельзя: Vite 5.4 его игнорирует, и сборка
// падает с «Failed to parse source for import analysis because the content
// contains invalid JS syntax». Поэтому гоним .js через esbuild вручную.
// enforce: 'pre' — трансформация происходит ДО плагина import-analysis.
function jsxInJs() {
  return {
    name: 'jsx-in-js',
    enforce: 'pre',
    async transform(code, id) {
      if (id.includes('node_modules')) return null
      if (!/\.js$/.test(id)) return null
      return transformWithEsbuild(code, id, {
        loader: 'jsx',
        jsx: 'automatic'
      })
    }
  }
}

export default defineConfig({
  base,
  plugins: [
    jsxInJs(),
    react({ include: /\.[jt]sx?$/ })
  ],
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
