import { Navigate, createBrowserRouter } from 'react-router-dom'
import { Protected } from './components/auth/Protected.jsx'
import { ComingSoon } from './components/layout/ComingSoon.jsx'
import { Login } from './pages/Login.jsx'
import { Overview } from './pages/Overview.jsx'
import { Workloads } from './pages/Workloads.jsx'
import { WorkloadDetail } from './pages/WorkloadDetail.jsx'
import { Metrics } from './pages/Metrics.jsx'
import { Alerts } from './pages/Alerts.jsx'
import { Automations } from './pages/Automations.jsx'
import { Logs } from './pages/Logs.jsx'
import { Team } from './pages/Team.jsx'
import { NotFound } from './pages/NotFound.jsx'

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    element: <Protected />,
    children: [
      { path: '/', element: <Navigate to="/overview" replace /> },
      { path: '/overview', element: <Overview /> },
      { path: '/workloads', element: <Workloads /> },
      { path: '/workloads/:id', element: <WorkloadDetail /> },
      { path: '/metrics', element: <Metrics /> },
      { path: '/alerts', element: <Alerts /> },
      { path: '/automations', element: <Automations /> },
      { path: '/team', element: <Team /> },

      { path: '/logs', element: <Logs /> },

      // Out-of-scope but visible in the nav — render Coming Soon.
      { path: '/settings', element: <ComingSoon section="Settings" /> },
      { path: '/projects', element: <ComingSoon section="Projects" /> },
      { path: '/audit', element: <ComingSoon section="Audit log" /> },

      { path: '*', element: <NotFound /> },
    ],
  },
])
