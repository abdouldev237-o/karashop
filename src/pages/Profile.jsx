import { useCallback, useEffect, useState } from 'react'
import {
  CheckCircle2,
  Mail,
  Phone,
  Save,
  UserRound,
  Wallet,
} from 'lucide-react'

import api from '../api/axios'
import Button from '../components/Button'
import FullPageLoader from '../components/Loader'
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

  return 'Impossible de mettre à jour le profil.'
}

export default function Profile() {
  const { user, updateUser } = useAuth()

  const [form, setForm] = useState({
    phone: '',
    momo_number: '',
    momo_name: '',
    bio: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/profile/me/')
      const data = response.data.profile || response.data

      setForm({
        phone: data.phone || '',
        momo_number: data.momo_number || '',
        momo_name: data.momo_name || '',
        bio: data.bio || '',
      })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  function updateField(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await api.patch('/profile/me/', form)
      const data = response.data.profile || response.data

      setForm({
        phone: data.phone ?? form.phone,
        momo_number: data.momo_number ?? form.momo_number,
        momo_name: data.momo_name ?? form.momo_name,
        bio: data.bio ?? form.bio,
      })

      updateUser({
        phone: data.phone ?? form.phone,
      })

      setSuccess('Votre profil a été mis à jour.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <FullPageLoader text="Chargement de votre profil..." />
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
          Paramètres du compte
        </p>

        <h2 className="mt-2 text-2xl font-black text-gray-950">
          Mon profil
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Gérez vos coordonnées et vos informations Mobile Money.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-100 bg-green-50 p-4 text-sm font-medium text-green-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-primary">
            <UserRound size={29} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold text-gray-900">
              {user?.first_name || user?.username}
            </h3>

            <p className="mt-1 truncate text-sm text-gray-500">
              {user?.email}
            </p>

            <p className="mt-1 text-xs font-semibold text-primary">
              @{user?.username}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="email_display"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Adresse email
            </label>

            <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4">
              <Mail size={18} className="text-gray-400" />

              <input
                id="email_display"
                value={user?.email || ''}
                readOnly
                className="h-full min-w-0 flex-1 bg-transparent text-base text-gray-500 outline-none"
              />
            </div>

            <p className="mt-1 text-xs text-gray-400">
              L'adresse email n'est pas modifiable ici.
            </p>
          </div>

          <div>
            <label
              htmlFor="phone"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Téléphone
            </label>

            <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 px-4 focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-50">
              <Phone size={18} className="text-gray-400" />

              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={updateField}
                placeholder="Votre numéro de téléphone"
                className="h-full min-w-0 flex-1 bg-transparent text-base outline-none"
              />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <h3 className="font-bold text-gray-900">
              Informations Mobile Money
            </h3>

            <p className="mt-1 text-xs leading-5 text-gray-400">
              Ces coordonnées permettent aux acheteurs de vous contacter
              pour effectuer leurs paiements.
            </p>
          </div>

          <div>
            <label
              htmlFor="momo_number"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Numéro Mobile Money
            </label>

            <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 px-4 focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-50">
              <Wallet size={18} className="text-gray-400" />

              <input
                id="momo_number"
                name="momo_number"
                type="tel"
                value={form.momo_number}
                onChange={updateField}
                placeholder="Numéro de réception"
                className="h-full min-w-0 flex-1 bg-transparent text-base outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="momo_name"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Nom du titulaire Mobile Money
            </label>

            <input
              id="momo_name"
              name="momo_name"
              value={form.momo_name}
              onChange={updateField}
              placeholder="Nom associé au compte"
              className="h-12 w-full rounded-xl border border-gray-200 px-4 text-base outline-none transition focus:border-orange-300 focus:ring-4 focus:ring-orange-50"
            />
          </div>

          <div>
            <label
              htmlFor="bio"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Présentation
            </label>

            <textarea
              id="bio"
              name="bio"
              rows={4}
              value={form.bio}
              onChange={updateField}
              placeholder="Présentez-vous en quelques phrases..."
              className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-base leading-6 outline-none transition focus:border-orange-300 focus:ring-4 focus:ring-orange-50"
            />
          </div>

          <Button
            type="submit"
            loading={saving}
            size="lg"
            className="w-full sm:w-auto"
          >
            <Save size={17} />
            Enregistrer les modifications
          </Button>
        </form>
      </div>
    </div>
  )
}