// Диагностика «немого» чёрного экрана.
// Правило: приложение НИКОГДА не показывает пустоту без объяснения.
// Любая ошибка скрипта/промиса → видимый оверлей с текстом, стеком и кнопками.
// Секретов тут нет: только текст ошибки, который пользователь сам решает скопировать.

const SAFE_KEY = 'jarvis.safeMode'
const MAX_ERRORS = 20

const errors = []
const listeners = new Set()
let overlay = null
let installed = false

function readParams() {
  try {
    return new URLSearchParams(window.location.search)
  } catch (e) {
    return new URLSearchParams('')
  }
}

// ?safe=1 или ?debug=1 — принудительно облегчённый режим + диагностика.
// Иначе смотрим сохранённый флаг (его ставит кнопка «Сбросить к safe mode»).
export function isSafeMode() {
  try {
    const p = readParams()
    if (p.get('safe') === '1' || p.get('debug') === '1') return true
    return window.localStorage.getItem(SAFE_KEY) === '1'
  } catch (e) {
    return false
  }
}

export function isDebugMode() {
  try {
    const p = readParams()
    return p.get('debug') === '1' || p.get('safe') === '1'
  } catch (e) {
    return false
  }
}

export function setSafeMode(on) {
  try {
    if (on) window.localStorage.setItem(SAFE_KEY, '1')
    else window.localStorage.removeItem(SAFE_KEY)
  } catch (e) {
    // localStorage может быть выключен — тогда safe mode просто не сохранится
  }
}

export function getErrors() {
  return errors.slice()
}

export function subscribeErrors(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function notify() {
  listeners.forEach((fn) => {
    try {
      fn(errors.slice())
    } catch (e) {
      // подписчик не должен ломать сам обработчик ошибок
    }
  })
}

export function reportError(source, error) {
  const item = {
    source: String(source),
    message: error && error.message ? String(error.message) : String(error),
    stack: error && error.stack ? String(error.stack) : '',
    at: new Date().toISOString()
  }
  errors.push(item)
  if (errors.length > MAX_ERRORS) errors.shift()
  try {
    console.error('[JARVIS]', item.source, error)
  } catch (e) {
    // консоль может быть недоступна — не падаем из-за этого
  }
  showOverlay()
  notify()
  return item
}

export function formatErrors(list) {
  const src = list && list.length ? list : errors
  return src
    .map((e, i) => `#${i + 1} [${e.at}] ${e.source}\n${e.message}${e.stack ? '\n' + e.stack : ''}`)
    .join('\n\n')
}

function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
      return true
    }
  } catch (e) {
    // нет Clipboard API или нет разрешения — пробуем старый путь ниже
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', 'readonly')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch (e) {
    return false
  }
}

function showOverlay() {
  if (typeof document === 'undefined' || !document.body) return
  if (overlay && document.body.contains(overlay)) {
    const pre = overlay.querySelector('.diag__log')
    if (pre) pre.textContent = formatErrors()
    return
  }

  overlay = document.createElement('div')
  overlay.className = 'diag'
  overlay.setAttribute('role', 'alert')
  overlay.innerHTML =
    '<div class="diag__card">' +
    '<div class="diag__head"><span class="diag__dot"></span><span class="diag__title">JARVIS: сбой интерфейса</span></div>' +
    '<p class="diag__hint">Приложение поймало ошибку и не стало показывать пустой экран. Текст ниже можно скопировать и отправить в штаб.</p>' +
    '<pre class="diag__log"></pre>' +
    '<div class="diag__row">' +
    '<button type="button" class="diag__btn diag__btn--primary" data-act="safe">Сбросить к safe mode</button>' +
    '<button type="button" class="diag__btn" data-act="copy">Скопировать ошибку</button>' +
    '<button type="button" class="diag__btn" data-act="close">Скрыть</button>' +
    '</div></div>'

  const pre = overlay.querySelector('.diag__log')
  if (pre) pre.textContent = formatErrors()

  overlay.addEventListener('click', (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null
    if (!btn) return
    const act = btn.getAttribute('data-act')
    if (act === 'safe') {
      setSafeMode(true)
      try {
        window.location.reload()
      } catch (e) {
        // если reload недоступен — пользователь увидит тот же оверлей
      }
    } else if (act === 'copy') {
      const ok = copyText(formatErrors())
      btn.textContent = ok ? 'Скопировано' : 'Не удалось'
      setTimeout(() => {
        btn.textContent = 'Скопировать ошибку'
      }, 1600)
    } else if (act === 'close') {
      overlay.remove()
      overlay = null
    }
  })

  document.body.appendChild(overlay)
}

export function installGlobalErrorHandlers() {
  if (installed || typeof window === 'undefined') return
  installed = true

  window.addEventListener('error', (ev) => {
    // Ошибка загрузки ресурса (script/img/link) приходит без message и с target-элементом.
    // Её тоже показываем: именно так выглядит 404 на JS-ассете.
    const isResource = ev && ev.target && ev.target !== window && !ev.message
    if (isResource) {
      const src = (ev.target && (ev.target.src || ev.target.href)) || 'неизвестный ресурс'
      reportError('resource', 'Ресурс не загрузился: ' + src)
      return
    }
    reportError('window.onerror', (ev && ev.error) || (ev && ev.message) || 'Неизвестная ошибка')
  })

  window.addEventListener('unhandledrejection', (ev) => {
    reportError('unhandledrejection', (ev && ev.reason) || 'Promise отклонён без причины')
  })
}
