import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  Store,
  UserRound,
} from 'lucide-react'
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

  return 'Inscription impossible. Vérifiez les informations saisies.'
}

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [form, setForm] = useState({
    username: '',
    first_name: '',
    email: '',
    phone: '',
    password: '',
    password2: '',
    is_seller: false,
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function updateField(event) {
    const { name, value, checked, type } = event.target

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setLoading(true)
    setError('')
    setSuccess('')

    if (form.password !== form.password2) {
      setError('Les deux mots de passe ne correspondent pas.')
      setLoading(false)
      return
    }

    try {
      await register({
        username: form.username.trim(),
        first_name: form.first_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        password2: form.password2,
        is_seller: form.is_seller,
      })

      setSuccess(
        'Votre compte a été créé. Connectez-vous pour commencer à utiliser KaraShop.',
      )

      window.setTimeout(() => {
        navigate('/login', { replace: true })
      }, 1200)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
        <SEO title="Créer un compte" description="Inscrivez-vous sur KaraShop." path="/register" noindex />
      <div className="w-full max-w-lg">
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl shadow-gray-200/50 sm:p-9">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-orange-200">
            <BookOpen size={27} />
          </div>

          <div className="mt-6 text-center">
            <h1 className="text-2xl font-black tracking-tight text-gray-950">
              Rejoignez KaraShop
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Créez votre compte pour découvrir et partager des ressources PDF.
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

          {success && (
            <div
              role="status"
              className="mt-6 rounded-xl border border-green-100 bg-green-50 p-3 text-sm leading-6 text-green-700"
            >
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="first_name"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Nom complet
              </label>

              <div className="flex h-12 items-center rounded-xl border border-gray-200 px-3 focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-50">
                <UserRound size={18} className="shrink-0 text-gray-400" />

                <input
                  id="first_name"
                  name="first_name"
                  value={form.first_name}
                  onChange={updateField}
                  placeholder="Votre nom"
                  autoComplete="name"
                  required
                  className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Nom d'utilisateur
              </label>

              <div className="flex h-12 items-center rounded-xl border border-gray-200 px-3 focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-50">
                <UserRound size={18} className="shrink-0 text-gray-400" />

                <input
                  id="username"
                  name="username"
                  value={form.username}
                  onChange={updateField}
                  placeholder="Exemple : jean237"
                  autoComplete="username"
                  required
                  className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
                />
              </div>
            </div>

            <div>
              <label
    htmlFor="email"
    className="mb-2 block text-sm font-semibold text-gray-700"
  >
    Adresse e-mail
    <span className="ml-2 font-normal text-gray-400">
      (optionel)
    </span>
  </label>

              <div className="flex h-12 items-center rounded-xl border border-gray-200 px-3 focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-50">
                <Mail size={18} className="shrink-0 text-gray-400" />

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="vous@exemple.com"
                  autoComplete="email"
                  className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Téléphone
              </label>

              <div className="flex h-12 items-center rounded-xl border border-gray-200 px-3 focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-50">
                <Phone size={18} className="shrink-0 text-gray-400" />

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={updateField}
                  placeholder="6XXXXXXXX"
                  autoComplete="tel"
                  required
                  className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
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

              <div className="flex h-12 items-center rounded-xl border border-gray-200 px-3 focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-50">
                <LockKeyhole size={18} className="shrink-0 text-gray-400" />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={updateField}
                  placeholder="Au moins 8 caractères"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label="Afficher ou masquer le mot de passe"
                  className="flex h-9 w-9 items-center justify-center text-gray-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="password2"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Confirmer le mot de passe
              </label>

              <input
                id="password2"
                name="password2"
                type="password"
                value={form.password2}
                onChange={updateField}
                placeholder="Répétez votre mot de passe"
                autoComplete="new-password"
                required
                className="h-12 w-full rounded-xl border border-gray-200 px-4 text-base outline-none transition focus:border-orange-300 focus:ring-4 focus:ring-orange-50"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4 transition hover:border-orange-200">
              <input
                type="checkbox"
                name="is_seller"
                checked={form.is_seller}
                onChange={updateField}
                className="mt-1 h-4 w-4 accent-orange-600"
              />

              <span className="flex-1">
                <span className="flex items-center gap-2 text-sm font-bold text-gray-900">
                  <Store size={17} className="text-primary" />
                  Je souhaite vendre sur KaraShop
                </span>

                <span className="mt-1 block text-xs leading-5 text-gray-500">
                  Créez un compte vendeur pour publier vos propres ressources PDF.
                </span>
              </span>
            </label>

            <Button
              type="submit"
              loading={loading}
              disabled={
                !form.username.trim() ||
                !form.first_name.trim() ||
                !form.phone.trim() ||
                !form.password ||
                !form.password2
              }
              size="lg"
              className="w-full"
            >
              Créer mon compte
              {!loading && <ArrowRight size={17} />}
            </Button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-500">
            Vous avez déjà un compte ?{' '}
            <Link
              to="/login"
              className="font-bold text-primary hover:text-orange-700"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}