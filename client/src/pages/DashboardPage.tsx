import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import EmployeeDashboard from './EmployeeDashboard'
import EmployerDashboard from './EmployerDashboard'

function DashboardPage() {
  const { user } = useAuth()

  if (user?.role === 'EMPLOYEE') {
    return <EmployeeDashboard />
  }

  if (user?.role === 'EMPLOYER') {
    return <EmployerDashboard />
  }

  if (user?.role === 'ADMIN') {
    return <Navigate to="/admin" replace />
  }

  return null
}

export default DashboardPage
