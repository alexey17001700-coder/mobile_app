import React from 'react'
import { reportError, formatErrors, setSafeMode } from './diagnostics.js'

// React ловит ошибки рендера ТОЛЬКО классовым компонентом.
// Без него падение любого экрана = пустой #root = чёрный экран без объяснений.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null, info: null }
    this.handleRetry = this.handleRetry.bind(this)
    this.handleSafe = this.handleSafe.bind(this)
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    this.setState({ info })
    reportError('React render', error)
  }

  handleRetry() {
    this.setState({ error: null, info: null })
  }

  handleSafe() {
    setSafeMode(true)
    try {
      window.location.reload()
    } catch (e) {
      // reload недоступен — остаёмся на этом же экране
    }
  }

  render() {
    if (!this.state.error) return this.props.children

    const err = this.state.error
    const text = formatErrors([
      {
        source: 'React render',
        message: err && err.message ? String(err.message) : String(err),
        stack: (err && err.stack) || (this.state.info && this.state.info.componentStack) || '',
        at: new Date().toISOString()
      }
    ])

    return (
      <div className="diag diag--inline">
        <div className="diag__card">
          <div className="diag__head">
            <span className="diag__dot" />
            <span className="diag__title">JARVIS: сбой рендера</span>
          </div>
          <p className="diag__hint">
            Экран не пустой специально: ниже текст ошибки. «Safe mode» выключает тяжёлые эффекты
            (canvas-фон, blur, параллакс) — обычно этого хватает, чтобы интерфейс ожил.
          </p>
          <pre className="diag__log">{text}</pre>
          <div className="diag__row">
            <button type="button" className="diag__btn diag__btn--primary" onClick={this.handleSafe}>
              Сбросить к safe mode
            </button>
            <button type="button" className="diag__btn" onClick={this.handleRetry}>
              Попробовать снова
            </button>
          </div>
        </div>
      </div>
    )
  }
}
