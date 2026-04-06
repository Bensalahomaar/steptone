import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { StoreProvider } from './context/StoreContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import { Toaster } from 'react-hot-toast'

import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import { AdminAuthProvider } from './context/AdminAuthContext'
import AdminProtectedRoute from './components/AdminProtectedRoute'
import AdminLayout from './pages/admin/AdminLayout'
import AdminLogin from './pages/admin/AdminLogin'
import DashboardHome from './pages/admin/DashboardHome'
import DashboardProducts from './pages/admin/DashboardProducts'
import DashboardOrders from './pages/admin/DashboardOrders'
import DashboardCustomers from './pages/admin/DashboardCustomers'
import DashboardAccueil from './pages/admin/DashboardAccueil'
import DashboardCategories from './pages/admin/DashboardCategories'

function DashboardRedirect() {
  const location = useLocation()
  const suffix = location.pathname.replace(/^\/dashboard/, '') || ''
  return <Navigate to={`/admin${suffix}`} replace />
}

/** Toute l’app (boutique + admin) en thème clair. */
function RouteThemeSync() {
  const { setTheme } = useTheme()
  useEffect(() => {
    setTheme('light')
  }, [setTheme])
  return null
}

function ThemedToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#ffffff',
          color: '#171717',
          border: '1px solid #c8860f',
          borderRadius: '0',
          fontFamily: 'Inter, sans-serif',
          fontSize: '13px',
        },
      }}
    />
  )
}

function AppRoutes() {
  return (
    <>
      <ThemedToaster />
      <Routes>
        {/* Partie client — boutique publique */}
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:family/:sub" element={<Shop />} />
        <Route path="/shop/:category" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />

        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Partie admin — protégée par mot de passe (session navigateur) */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardHome />} />
            <Route path="products" element={<DashboardProducts />} />
            <Route path="orders" element={<DashboardOrders />} />
            <Route path="customers" element={<DashboardCustomers />} />
            <Route path="accueil" element={<DashboardAccueil />} />
            <Route path="categories" element={<DashboardCategories />} />
            <Route path="hero" element={<Navigate to="/admin/accueil" replace />} />
          </Route>
        </Route>

        {/* Ancien chemin /dashboard → redirection vers /admin */}
        <Route path="/dashboard/*" element={<DashboardRedirect />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <StoreProvider>
        <BrowserRouter>
          <RouteThemeSync />
          <AdminAuthProvider>
            <AppRoutes />
          </AdminAuthProvider>
        </BrowserRouter>
      </StoreProvider>
    </ThemeProvider>
  )
}
