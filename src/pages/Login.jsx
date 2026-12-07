import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, Eye, EyeOff, LockKeyhole, UserRound } from 'lucide-react'
import SEO from "../seo/SEO";
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

function getErrorMessage(error) {
  const data = error.response?.data

  if (typeof data?.detail === 'string') return data.detail

  if (data && typeof data === 'object') {
    const firstKey = Object.keys(data)[0]
    const value = data[firstKey]

    if (Array.isArray(value)) return value[0]
    if (typeof value === 'string') return value
  }

  return 'Connexion impossible. Vérifiez vos informations et réessayez.'
}


export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    setLoading(true)
    setError('')
    

    try {
        await login({
        identifier: identifier.trim(),
        password,
      })

      const destination = location.state?.from || '/orders'
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
        <SEO title="Connexion" description="Connectez-vous à KaraShop." path="/login" noindex />
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl shadow-gray-200/50 sm:p-9">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-orange-200">
            <BookOpen size={27} />
          </div>

          <div className="mt-6 text-center">
            <h1 className="text-2xl font-black tracking-tight text-gray-950">
              Bon retour sur KaraShop
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Connectez-vous pour retrouver vos commandes et vos ressources.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-100 bg-red-50 p-3 text-sm leading-6 text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="identifier"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Nom d'utilisateur, email ou téléphone
              </label>

              <div className="flex h-12 items-center rounded-xl border border-gray-200 px-3 transition focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-50">
                <UserRound size={18} className="shrink-0 text-gray-400" />

                <input
                  id="identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="Votre identifiant"
                  required
                  className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-gray-800 outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Mot de passe
              </label>

              <div className="flex h-12 items-center rounded-xl border border-gray-200 px-3 transition focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-50">
                <LockKeyhole size={18} className="shrink-0 text-gray-400" />

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Votre mot de passe"
                  required
                  className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-gray-800 outline-none placeholder:text-gray-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  className="flex h-9 w-9 items-center justify-center text-gray-400 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              loading={loading}
              disabled={!identifier.trim() || !password}
              size="lg"
              className="w-full"
            >
              Se connecter
              {!loading && <ArrowRight size={17} />}
            </Button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-500">
            Vous n'avez pas encore de compte ?{' '}
            <Link
              to="/register"
              className="font-bold text-primary hover:text-orange-700"
            >
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}