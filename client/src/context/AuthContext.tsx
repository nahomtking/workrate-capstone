import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import api from '../lib/api'

export type UserRole = 'EMPLOYEE' | 'EMPLOYER' | 'ADMIN'

export interface AuthUser {
  id: number
  email: string
  role: UserRole
}

interface AuthResponse {
  accessToken: string
  user: AuthUser
}

interface RegisterData {
  name: string
  email: string
  password: string
  role: 'EMPLOYEE' | 'EMPLOYER'
  organizationName?: string
}

interface AuthContextType {
  user: AuthUser | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function saveSession(response: AuthResponse) {
  localStorage.setItem('workrate_token', response.accessToken)
  localStorage.setItem('workrate_user', JSON.stringify(response.user))
}

function getSavedUser(): AuthUser | null {
  const token = localStorage.getItem('workrate_token')
  const savedUser = localStorage.getItem('workrate_user')

  if (!token || !savedUser) return null

  try {
    return JSON.parse(savedUser) as AuthUser
  } catch {
    localStorage.removeItem('workrate_token')
    localStorage.removeItem('workrate_user')
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(getSavedUser)

  async function login(email: string, password: string) {
    const response = await api.post<AuthResponse>('/auth/login', {
      email,
      password,
    })

    saveSession(response.data)
    setUser(response.data.user)
  }

  async function register(data: RegisterData) {
    const response = await api.post<AuthResponse>('/auth/register', data)

    saveSession(response.data)
    setUser(response.data.user)
  }

  function logout() {
    localStorage.removeItem('workrate_token')
    localStorage.removeItem('workrate_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
