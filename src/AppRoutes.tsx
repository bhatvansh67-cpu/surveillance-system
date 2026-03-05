import { Navigate, Route, Routes } from 'react-router-dom'

import AdminDashboardPage from './pages/AdminDashboardPage'
import CommandCenterPage from './pages/CommandCenterPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route path="/admin" element={<AdminDashboardPage />} />
      <Route path="/intersection/:id" element={<Navigate to="/admin" replace />} />
      <Route path="/junction/:junctionId/signal/:signalId" element={<CommandCenterPage />} />
      <Route path="/junction/:junctionId" element={<Navigate to="/admin" replace />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  )
}
