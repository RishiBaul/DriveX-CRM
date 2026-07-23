import { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import api from '../api/client'
import { User } from '../types'

interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => Promise<User | undefined>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('drivex_user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(false)

  // Attach token on mount
  useEffect(() => {
    const token = localStorage.getItem('drivex_token')
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    }
  }, [])

  const login = async (username: string, password: string) => {
    setLoading(true)
    try {
      const res = await api.post<{ access_token: string; user: User }>('/auth/login', { username, password: password || 'password' })
      const data = res.data
      setUser(data.user)
      localStorage.setItem('drivex_user', JSON.stringify(data.user))
      localStorage.setItem('drivex_token', data.access_token)
      api.defaults.headers.common['Authorization'] = `Bearer ${data.access_token}`
      return data.user
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('drivex_user')
    localStorage.removeItem('drivex_token')
    delete api.defaults.headers.common['Authorization']
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
