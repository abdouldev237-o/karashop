import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

function extractUser(data) {
  if (!data) return null

  return data.user || data.profile?.user || data
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const isAuthenticated = Boolean(
    user && localStorage.getItem('access'),
  )

  const isStaff = Boolean(user?.is_staff || user?.is_superuser)

  const isSeller = Boolean(
    user?.is_seller || user?.profile?.is_seller,
  )

  const loadCurrentUser = useCallback(async () => {
    const access = localStorage.getItem('access')

    if (!access) {
      setUser(null)
      return null
    }

    try {
      const response = await api.get('/auth/me/')
      const currentUser = extractUser(response.data)

      setUser(currentUser)
      return currentUser
    } catch (error) {
      setUser(null)
      throw error
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const response = await api.post('/auth/login/', credentials)

    const access = response.data.access
    const refresh = response.data.refresh

    if (!access || !refresh) {
      throw new Error('Réponse de connexion invalide.')
    }

    localStorage.setItem('access', access)
    localStorage.setItem('refresh', refresh)

    try {
      const meResponse = await api.get('/auth/me/')
      const currentUser = extractUser(meResponse.data)

      setUser(currentUser)
      return currentUser
    } catch (error) {
      localStorage.removeItem('access')
      localStorage.removeItem('refresh')
      setUser(null)
      throw error
    }
  }, [])

  const register = useCallback(async (formData) => {
    const response = await api.post('/auth/register/', formData)

    return response.data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    setUser(null)
  }, [])

  const updateUser = useCallback((updatedUser) => {
    setUser((current) => ({
      ...(current || {}),
      ...updatedUser,
    }))
  }, [])

  useEffect(() => {
    let mounted = true

    async function initializeAuth() {
      setLoading(true)

      try {
        await loadCurrentUser()
      } catch {
        if (mounted) {
          setUser(null)
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    initializeAuth()

    return () => {
      mounted = false
    }
  }, [loadCurrentUser])

  useEffect(() => {
    const handleLogout = () => {
      setUser(null)
    }

    window.addEventListener('karashop:logout', handleLogout)

    return () => {
      window.removeEventListener('karashop:logout', handleLogout)
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated,
      isStaff,
      isSeller,
      login,
      register,
      logout,
      updateUser,
      loadCurrentUser,
    }),
    [
      user,
      loading,
      isAuthenticated,
      isStaff,
      isSeller,
      login,
      register,
      logout,
      updateUser,
      loadCurrentUser,
    ],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth doit être utilisé dans AuthProvider.')
  }

  return context
}