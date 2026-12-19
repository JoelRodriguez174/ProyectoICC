import { lazy } from 'react'

const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Ministerios = lazy(() => import('./pages/Ministerios'))
const MinistryDetail = lazy(() => import('./pages/MinistryDetail'))
const Contact = lazy(() => import('./pages/Contact'))
const Ubication = lazy(() => import('./pages/Ubication'))
const Calendar = lazy(() => import('./pages/Calendar'))

export const routes = [
  {
    path: '/',
    Component: Home,
    label: 'Inicio',
  },
  {
    path: '/sobre-nosotros',
    Component: About,
    label: 'Sobre Nosotros',
  },
  {
    path: '/ministerios',
    Component: Ministerios,
    label: 'Ministerios',
  },
  {
    path: '/ubicacion',
    Component: Ubication,
    label: 'Ubicación',
  },
  {
    path: '/calendario',
    Component: Calendar,
    label: 'Calendario',
  },
  {
    path: '/contacto',
    Component: Contact,
    label: 'Contacto',
  },
  {
    path: '/ministerios/:slug',
    Component: MinistryDetail,
    label: 'Detalle de Ministerio',
    hidden: true,
  },
]

export const publicNavRoutes = routes.filter((route) => !route.hidden)
