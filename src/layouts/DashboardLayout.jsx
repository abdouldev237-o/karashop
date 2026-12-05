import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import DashboardSidebar from '../components/DashboardSidebar'
import DashboardTopbar from '../components/DashboardTopbar'

const pageTitles = {
  '/dashboard': 'Tableau de bord',
  '/dashboard/products': 'Mes Produits',
  '/dashboard/seller-orders': 'Mes Commandes',
  '/orders': 'Mes Achats',
  '/upload': 'Ajouter un produit',
  '/profile': 'Mon Profil',
  '/admin': 'Administration',
}

export default function DashboardLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const location = useLocation()

  const title =
    pageTitles[location.pathname] || 'Espace KaraShop'

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!drawerOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setDrawerOpen(false)
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleEscape)
    }
  }, [drawerOpen])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block">
        <DashboardSidebar />
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-gray-950/50 backdrop-blur-[2px]"
          />

          <div className="absolute inset-y-0 left-0 w-[min(82vw,300px)] animate-[drawerIn_220ms_ease-out] shadow-2xl">
            <DashboardSidebar
              mobile
              onClose={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="min-h-screen lg:pl-64">
        <DashboardTopbar
          title={title}
          onMenuClick={() => setDrawerOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <style>
        {`
          @keyframes drawerIn {
            from {
              transform: translateX(-100%);
            }
            to {
              transform: translateX(0);
            }
          }
        `}
      </style>
    </div>
  )
}