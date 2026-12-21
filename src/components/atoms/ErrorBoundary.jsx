import React from 'react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary capturó un error:', error, errorInfo)
  }

  handleReload = () => {
    this.setState({ hasError: false })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[80dvh] bg-canvas text-ink flex flex-col items-center justify-center px-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-3">
            Error inesperado
          </p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Algo salió mal
          </h1>
          <p className="text-ink-muted max-w-md mb-8 text-base">
            Ocurrió un inconveniente al cargar esta vista. Podés volver al inicio e intentarlo nuevamente.
          </p>
          <button type="button" onClick={this.handleReload} className="btn-primary">
            Volver al inicio
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
