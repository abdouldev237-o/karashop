import { Navigate, Route, Routes } from 'react-router-dom'

import PublicLayout from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'

import ProtectedRoute from './components/ProtectedRoute'
import FullPageLoader from './components/Loader'
import { useAuth } from './context/AuthContext'

import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Login from './pages/Login'
import Register from './pages/Register'

import SellerDashboard from './pages/SellerDashboard'
import SellerProducts from './pages/SellerProducts'
import SellerOrders from './pages/SellerOrders'
import MyOrders from './pages/MyOrders'
import UploadProduct from './pages/UploadProduct'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'

function DashboardRedirect() {
  const { loading, isStaff, isSeller } = useAuth()

  if (loading) {
    return <FullPageLoader />
  }

  if (isStaff) {
    return <Navigate to="/admin" replace />
  }

  if (isSeller) {
    return <Navigate to="/dashboard" replace />
  }

  return <Navigate to="/orders" replace />
}

export default function App() {
  return (
    <Routes>
      {/* PUBLIC WEBSITE */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />

        <Route
          path="/product/:slug"
          element={<ProductDetail />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />
      </Route>

      {/* AUTHENTICATED DASHBOARD */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute sellerOnly>
              <SellerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/products"
          element={
            <ProtectedRoute sellerOnly>
              <SellerProducts />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/seller-orders"
          element={
            <ProtectedRoute sellerOnly>
              <SellerOrders />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={<MyOrders />}
        />

        <Route
          path="/upload"
          element={
            <ProtectedRoute sellerOnly>
              <UploadProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute staffOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/home"
          element={<DashboardRedirect />}
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}