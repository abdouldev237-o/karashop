import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import FullPageLoader from './Loader'

export default function ProtectedRoute({
  children,
  staffOnly = false,
  sellerOnly = false,
}) {
  const {
    user,
    loading,
    isAuthenticated,
    isStaff,
    isSeller,
  } = useAuth()

  const location = useLocation()

  if (loading) {
    return <FullPageLoader text="Vérification de votre session..." />
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  if (staffOnly && !isStaff) {
    return <Navigate to="/dashboard" replace />
  }

  if (sellerOnly && !isSeller && !isStaff) {
    return <Navigate to="/dashboard" replace />
  }

  if (!user) {
    return <FullPageLoader />
  }

  return children || <Outlet />
}