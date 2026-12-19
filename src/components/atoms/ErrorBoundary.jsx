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
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-6 text-center">
          <span className="text-[10px] font-black uppercase tracking-[0.5em] text-red-500 mb-4">
            Error Inesperado
          </span>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6">
            Algo salió mal
          </h1>
          <p className="text-white/60 max-w-md mb-8 text-sm">
            Ocurrió un inconveniente al renderizar esta vista. Podés volver al inicio e intentarlo nuevamente.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="btn-primary-door"
          >
            VOLVER AL INICIO
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
