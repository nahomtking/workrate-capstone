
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

  return null
}

export default DashboardPage
