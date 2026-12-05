import { useState } from 'react'
import {
  BookOpen,
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  UserCircle,
  X,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [accountOpen, setAccountOpen] = useState(false)

  const navigate = useNavigate()

  const {
    user,
    isAuthenticated,
    isStaff,
    logout,
  } = useAuth()

  function submitSearch(event) {
    event.preventDefault()

    const value = search.trim()

    if (value) {
      navigate(`/?search=${encodeURIComponent(value)}`)
    } else {
      navigate('/')
    }

    setMenuOpen(false)
  }

  function handleLogout() {
    logout()
    setAccountOpen(false)
    setMenuOpen(false)
    navigate('/')
  }

  const links = [
    { label: 'Accueil', to: '/' },
    { label: 'Catégories', to: '/#categories' },
    ...(isAuthenticated
      ? [
          { label: 'Mes Commandes', to: '/orders' },
          { label: 'Vendre', to: '/upload' },
          { label: 'Mon Profil', to: '/profile' },
          { label: 'Dashboard', to: '/dashboard' },
        ]
      : [
          { label: 'Vendre', to: '/register' },
        ]),
    ...(isStaff
      ? [{ label: 'Administration', to: '/admin' }]
      : []),
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2"
          onClick={() => setMenuOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-orange-200">
            <BookOpen size={22} strokeWidth={2.4} />
          </span>

          <span className="text-[23px] font-black tracking-tight text-gray-950">
            kara<span className="text-primary">Shop</span>
          </span>
        </Link>

        <form
          onSubmit={submitSearch}
          className="mx-auto hidden w-full max-w-xl md:block"
        >
          <div className="flex h-11 items-center rounded-xl border border-gray-200 bg-gray-50 px-3 transition focus-within:border-orange-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-orange-50">
            <Search size={18} className="shrink-0 text-gray-400" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un livre, un cours, un PDF..."
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-gray-800 outline-none placeholder:text-gray-400"
            />

            <button
              type="submit"
              className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white transition hover:bg-orange-600"
            >
              Rechercher
            </button>
          </div>
        </form>

        <nav className="hidden shrink-0 items-center gap-5 lg:flex">
          <Link
            to="/#categories"
            className="text-sm font-semibold text-gray-600 transition hover:text-primary"
          >
            Catégories
          </Link>

          {isAuthenticated && (
            <Link
              to="/orders"
              className="text-sm font-semibold text-gray-600 transition hover:text-primary"
            >
              Mes commandes
            </Link>
          )}

          <Link
            to={isAuthenticated ? '/upload' : '/register'}
            className="text-sm font-semibold text-gray-600 transition hover:text-primary"
          >
            Vendre
          </Link>
        </nav>

        <div className="ml-auto hidden shrink-0 items-center gap-3 md:flex">
          {isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((value) => !value)}
                className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 transition hover:bg-gray-50"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-primary">
                  {(user?.username || 'K').charAt(0).toUpperCase()}
                </span>

                <span className="max-w-28 truncate text-sm font-semibold text-gray-800">
                  {user?.username}
                </span>

                <ChevronDown size={15} className="text-gray-400" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-2xl border border-gray-100 bg-white p-2 shadow-xl">
                  <Link
                    to="/dashboard"
                    onClick={() => setAccountOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-orange-50 hover:text-primary"
                  >
                    Mon espace
                  </Link>

                  <Link
                    to="/profile"
                    onClick={() => setAccountOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-orange-50 hover:text-primary"
                  >
                    Mon profil
                  </Link>

                  {isStaff && (
                    <Link
                      to="/admin"
                      onClick={() => setAccountOpen(false)}
                      className="block rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-orange-50 hover:text-primary"
                    >
                      Administration
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-gray-600 hover:text-primary"
              >
                Connexion
              </Link>

              <Link
                to="/register"
                className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-orange-600"
              >
                Créer un compte
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={menuOpen}
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 md:hidden"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 pb-5 pt-4 shadow-lg md:hidden">
          <form onSubmit={submitSearch} className="mb-4">
            <div className="flex h-12 items-center rounded-xl border border-gray-200 bg-gray-50 px-3 focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-50">
              <Search size={18} className="text-gray-400" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher un PDF..."
                className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
              />

              <button
                type="submit"
                className="text-sm font-bold text-primary"
              >
                OK
              </button>
            </div>
          </form>

          <div className="space-y-1">
            {links.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-3 py-3 text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="mt-3 border-t border-gray-100 pt-3">
            {isAuthenticated ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 px-3 py-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-primary">
                    {(user?.username || 'K').charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-gray-900">
                      {user?.username}
                    </p>
                    <p className="text-xs text-gray-500">
                      Compte KaraShop
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-xl px-3 py-3 text-left text-sm font-bold text-red-600 hover:bg-red-50"
                >
                  Déconnexion
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl border border-gray-200 py-3 text-center text-sm font-bold text-gray-700"
                >
                  Connexion
                </Link>

                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-primary py-3 text-center text-sm font-bold text-white"
                >
                  Inscription
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}