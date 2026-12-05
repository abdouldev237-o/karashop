
import {
  BookOpen,
  FilePlus2,
  Files,
  LayoutDashboard,
  LogOut,
  Package,
  ShieldCheck,
  ShoppingBag,
  UserRound,
  X,
  Globe,
} from 'lucide-react'

import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function DashboardSidebar({
  mobile = false,
  onClose,
}) {
  const {
    user,
    isStaff,
    isSeller,
    logout,
  } = useAuth()

  const navigate = useNavigate()

  // Common links available to every authenticated user.
  const commonLinks = [
    {
      label: 'Mes Achats',
      to: '/orders',
      icon: ShoppingBag,
      end: true,
    },
    {
      label: 'Mon Profil',
      to: '/profile',
      icon: UserRound,
      end: true,
    },
  ]

  // Seller-only navigation.
  const sellerLinks = [
    {
      label: 'Tableau de bord',
      to: '/dashboard',
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: 'Mes Produits',
      to: '/dashboard/products',
      icon: Package,
    },
    {
      label: 'Ajouter Produit',
      to: '/upload',
      icon: FilePlus2,
    },
    {
      label: 'Mes Commandes',
      to: '/dashboard/seller-orders',
      icon: Files,
    },
  ]

  // Administrator-only navigation.
  const adminLinks = [
    {
      label: 'Administration',
      to: '/admin',
      icon: ShieldCheck,
      end: true,
    },
  ]

  // Build navigation according to account permissions.
  const visibleLinks = [
    ...(isSeller ? sellerLinks : []),
    ...(isStaff ? adminLinks : []),
    ...commonLinks,
  ]

  const accountRole = isStaff
    ? 'Administrateur'
    : isSeller
      ? 'Espace vendeur'
      : 'Espace client'

  function handleLogout() {
    logout()
    onClose?.()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-gray-100 bg-white">

      {/* BRAND */}
      <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-gray-100 px-5">
        <Link
          to="/"
          onClick={onClose}
          className="flex items-center gap-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-orange-200">
            <BookOpen size={21} strokeWidth={2.4} />
          </span>

          <span className="text-[22px] font-black tracking-tight text-gray-950">
            kara<span className="text-primary">Shop</span>
          </span>
        </Link>

        {mobile && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* USER PROFILE */}
      <div className="shrink-0 border-b border-gray-100 px-4 py-5">
        <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 font-bold text-primary">
            {(user?.username || 'K').charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-gray-900">
              {user?.username || 'Mon compte'}
            </p>

            <p className="mt-0.5 text-xs text-gray-500">
              {accountRole}
            </p>
          </div>
        </div>
      </div>

      {/* NAVIGATION */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">
          {isStaff
            ? 'Administration'
            : isSeller
              ? 'Gestion de mon activité'
              : 'Mon espace'}
        </p>

        <nav className="space-y-1">
          {visibleLinks.map((link) => {
            const Icon = link.icon

            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-orange-50 text-primary shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-950'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                        isActive
                          ? 'bg-orange-100 text-primary'
                          : 'text-gray-400 group-hover:text-gray-700'
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.9} />
                    </span>

                    <span>{link.label}</span>

                    {isActive && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* BOTTOM ACTIONS */}
      <div className="shrink-0 space-y-2 border-t border-gray-100 p-4">
        <Link
          to="/"
          onClick={onClose}
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-primary"
        >
          <Globe size={18} />
          Voir le site
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
        >
          <LogOut size={18} />
          Déconnexion
        </button>

        <p className="px-3 pt-2 text-[10px] text-gray-300">
          KaraShop © {new Date().getFullYear()}
        </p>
      </div>
    </aside>
  )
}
