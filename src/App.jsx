import { Suspense, lazy } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { routes } from './routes'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import ScrollToTop from './components/atoms/ScrollToTop'
import ErrorBoundary from './components/atoms/ErrorBoundary'
import AdminRoute from './components/admin/AdminRoute'

const NotFound = lazy(() => import('./pages/NotFound'))
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))

const PageFallback = () => (
  <div className="min-h-screen bg-black text-white flex items-center justify-center">
    <span className="text-xs font-black uppercase tracking-[0.4em] text-white/50 animate-pulse">
      Cargando...
    </span>
  </div>
)

function AppContent() {
  const location = useLocation()
  const isAdminPath = location.pathname.startsWith('/admin')

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      {!isAdminPath && <Header />}
      <main className="flex-1">
        <ErrorBoundary>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              {routes.map(({ path, Component }) => (
                <Route key={path} path={path} element={<Component />} />
              ))}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      {!isAdminPath && <Footer />}
    </div>
  )
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App
