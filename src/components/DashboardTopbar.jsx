
import {
  ArrowUpRight,
  Globe,
  LogOut,
  Menu,
  ShoppingBag,
  UserRound,
} from 'lucide-react'

import {
  Link,
  useNavigate,
} from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

export default function DashboardTopbar({
  title = 'Tableau de bord',
  onMenuClick,
}) {
  const {
    user,
    isStaff,
    isSeller,
    logout,
  } = useAuth()

  const navigate = useNavigate()

  const accountRole = isStaff
    ? 'Administrateur'
    : isSeller
      ? 'Espace vendeur'
      : 'Espace client'

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const initials = (
    user?.first_name?.charAt(0) ||
    user?.username?.charAt(0) ||
    'K'
  ).toUpperCase()

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      {/* LEFT: MENU + PAGE TITLE */}
      <div className="flex min-w-0 items-center gap-3">

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Ouvrir la navigation"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 transition hover:border-orange-200 hover:bg-orange-50 hover:text-primary lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-black tracking-tight text-gray-950 sm:text-xl">
            {title}
          </h1>

          <p className="hidden text-xs text-gray-400 sm:block">
            {accountRole} · KaraShop
          </p>
        </div>
      </div>

      {/* RIGHT: QUICK ACTIONS */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">

        {/* MY PURCHASES */}
        <Link
          to="/orders"
          aria-label="Mes achats"
          title="Mes achats"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-orange-200 hover:bg-orange-50 hover:text-primary sm:w-auto sm:gap-2 sm:px-3"
        >
          <ShoppingBag size={18} />

          <span className="hidden text-xs font-bold sm:inline">
            Mes achats
          </span>
        </Link>

        {/* VIEW PUBLIC WEBSITE */}
        <Link
          to="/"
          aria-label="Voir le site"
          title="Voir le site"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-primary transition hover:bg-orange-100 sm:w-auto sm:gap-2 sm:px-3"
        >
          <Globe size={18} />

          <span className="hidden text-xs font-bold sm:inline">
            Voir le site
          </span>

          <ArrowUpRight
            size={14}
            className="hidden sm:inline"
          />
        </Link>

        {/* DIVIDER */}
        <div className="hidden h-8 w-px bg-gray-200 sm:block" />

        {/* USER PROFILE */}
        <Link
          to="/profile"
          aria-label="Mon profil"
          title="Mon profil"
          className="group flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-100 to-orange-200 text-sm font-black text-primary ring-2 ring-orange-50 transition hover:ring-orange-300"
        >
          {user?.profile?.avatar ? (
            <img
              src={user.profile.avatar}
              alt={user.username || 'Profil'}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            initials
          )}
        </Link>

        {/* USERNAME - DESKTOP */}
        <div className="hidden min-w-0 xl:block">
          <p className="max-w-32 truncate text-xs font-bold text-gray-900">
            {user?.username || 'Mon compte'}
          </p>

          <p className="text-[10px] text-gray-400">
            {accountRole}
          </p>
        </div>

        {/* LOGOUT */}
        <button
          type="button"
          onClick={handleLogout}
          title="Déconnexion"
          aria-label="Déconnexion"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-400 transition hover:bg-red-50 hover:text-red-600 sm:ml-1"
        >
          <LogOut size={18} />
        </button>

      </div>
    </header>
  )
}
