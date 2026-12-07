import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  FileText,
  ImagePlus,
  UploadCloud,
  X,
} from 'lucide-react'

import api from '../api/axios'
import Button from '../components/Button'

function getErrorMessage(error) {
  const data = error.response?.data

  if (typeof data?.detail === 'string') return data.detail

  if (data && typeof data === 'object') {
    const firstKey = Object.keys(data)[0]
    const value = data[firstKey]

    if (Array.isArray(value)) return value[0]
    if (typeof value === 'string') return value
  }

  return 'Impossible de publier le produit. Vérifiez les informations.'
}

export default function UploadProduct() {
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)

  const [form, setForm] = useState({
    title: '',
    category: '',
    description: '',
    price: '',
    old_price: '',
    language: 'Français',
  })

  const [cover, setCover] = useState(null)
  const [pdfFile, setPdfFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState('')

  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    let active = true

    async function loadCategories() {
      setCategoriesLoading(true)

      try {
        const response = await api.get('/categories/')
        const data = response.data
        const list = Array.isArray(data) ? data : data.results || []

        if (active) {
          setCategories(list)
          if (list.length > 0) {
            setForm((current) => ({
              ...current,
              category: current.category || String(list[0].id),
            }))
          }
        }
      } catch {
        if (active) {
          setError('Impossible de charger les catégories.')
        }
      } finally {
        if (active) {
          setCategoriesLoading(false)
        }
      }
    }

    loadCategories()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!cover) {
      setCoverPreview('')
      return undefined
    }

    const objectUrl = URL.createObjectURL(cover)
    setCoverPreview(objectUrl)

    return () => URL.revokeObjectURL(objectUrl)
  }, [cover])

  function updateField(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function selectCover(event) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('La couverture doit être une image.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La couverture ne doit pas dépasser 5 Mo.')
      event.target.value = ''
      return
    }

    setError('')
    setCover(file)
  }

  function selectPdf(event) {
    const file = event.target.files?.[0]

    if (!file) return

    if (
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      setError('Veuillez sélectionner un fichier PDF.')
      event.target.value = ''
      return
    }

    if (file.size > 30 * 1024 * 1024) {
      setError('Le PDF ne doit pas dépasser 30 Mo.')
      event.target.value = ''
      return
    }

    setError('')
    setPdfFile(file)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess(false)
    setProgress(0)

    if (!cover || !pdfFile) {
      setError('Ajoutez une couverture et votre fichier PDF.')
      return
    }

    if (!form.category) {
      setError('Sélectionnez une catégorie.')
      return
    }

    if (Number(form.price) < 200) {
      setError('Le prix minimum est de 200 FCFA.')
      return
    }

    if (
      form.old_price &&
      Number(form.old_price) <= Number(form.price)
    ) {
      setError('L’ancien prix doit être supérieur au prix actuel.')
      return
    }

    setLoading(true)

    const formData = new FormData()

    formData.append('title', form.title.trim())
    formData.append('category', form.category)
    formData.append('description', form.description.trim())
    formData.append('price', form.price)
    formData.append('language', form.language)
    formData.append('cover', cover)
    formData.append('pdf_file', pdfFile)

    if (form.old_price) {
      formData.append('old_price', form.old_price)
    }

    try {
      await api.post('/products/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (event) => {
          if (event.total) {
            setProgress(
              Math.round((event.loaded * 100) / event.total),
            )
          }
        },
      })

      setSuccess(true)

      setForm({
        title: '',
        category: categories.length ? String(categories[0].id) : '',
        description: '',
        price: '',
        old_price: '',
        language: 'Français',
      })

      setCover(null)
      setPdfFile(null)
      setProgress(100)

      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (requestError) {
      setError(getErrorMessage(requestError) + "contact the developer (+237 6 93 14 92 22)")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
          Espace vendeur
        </p>

        <h2 className="mt-2 text-2xl font-black text-gray-950">
          Ajouter un produit PDF
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Présentez votre ressource et envoyez-la pour validation.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-6 text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-2xl border border-green-100 bg-green-50 p-5"
        >
          <p className="font-bold text-green-800">
            Produit envoyé avec succès !
          </p>

          <p className="mt-1 text-sm leading-6 text-green-700">
            Votre PDF est en attente de validation par l'équipe KaraShop.
            Il sera visible sur la marketplace après approbation.
          </p>

          <button
            type="button"
            onClick={() => navigate('/dashboard/products')}
            className="mt-3 text-sm font-bold text-green-800 underline"
          >
            Voir mes produits
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
      >
        <div>
          <h3 className="font-bold text-gray-900">
            Informations du produit
          </h3>
          <p className="mt-1 text-xs text-gray-400">
            Les informations affichées aux acheteurs.
          </p>
        </div>

        <div>
          <label
            htmlFor="title"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Titre du PDF
          </label>

          <input
            id="title"
            name="title"
            value={form.title}
            onChange={updateField}
            placeholder="Exemple : Guide complet pour créer son entreprise"
            required
            maxLength={180}
            className="h-12 w-full rounded-xl border border-gray-200 px-4 text-base outline-none transition focus:border-orange-300 focus:ring-4 focus:ring-orange-50"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="category"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Catégorie
            </label>

            <select
              id="category"
              name="category"
              value={form.category}
              onChange={updateField}
              disabled={categoriesLoading || categories.length === 0}
              required
              className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-base outline-none focus:border-orange-300 focus:ring-4 focus:ring-orange-50"
            >
              {categoriesLoading ? (
                <option value="">Chargement des catégories...</option>
              ) : categories.length === 0 ? (
                <option value="">Aucune catégorie disponible</option>
              ) : (
                categories.map((category) => (
                  <option key={category.id} value={String(category.id)}>
                    {category.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="language"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Langue du document
            </label>

            <select
              id="language"
              name="language"
              value={form.language}
              onChange={updateField}
              className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-base outline-none focus:border-orange-300 focus:ring-4 focus:ring-orange-50"
            >
              <option value="Français">Français</option>
              <option value="English">English</option>
              <option value="Bilingue">Bilingue</option>
              <option value="Autre">Autre</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="description"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Description
          </label>

          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={updateField}
            placeholder="Présentez le contenu, les avantages et les personnes auxquelles ce document s'adresse..."
            rows={5}
            required
            className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-base leading-6 outline-none transition focus:border-orange-300 focus:ring-4 focus:ring-orange-50"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="price"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Prix de vente (FCFA)
            </label>

            <input
              id="price"
              name="price"
              type="number"
              min="200"
              step="1"
              value={form.price}
              onChange={updateField}
              placeholder="3000"
              required
              className="h-12 w-full rounded-xl border border-gray-200 px-4 text-base outline-none focus:border-orange-300 focus:ring-4 focus:ring-orange-50"
            />
          </div>

          <div>
            <label
              htmlFor="old_price"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Ancien prix (facultatif)
            </label>

            <input
              id="old_price"
              name="old_price"
              type="number"
              min="1"
              step="1"
              value={form.old_price}
              onChange={updateField}
              placeholder="5000"
              className="h-12 w-full rounded-xl border border-gray-200 px-4 text-base outline-none focus:border-orange-300 focus:ring-4 focus:ring-orange-50"
            />
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6">
          <h3 className="font-bold text-gray-900">
            Fichiers du produit
          </h3>

          <p className="mt-1 text-xs leading-5 text-gray-400">
            Ajoutez une couverture visible sur la boutique et le document PDF original.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Image de couverture
          </label>

          <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 p-4 transition hover:border-orange-300">
            {coverPreview ? (
              <div className="relative mx-auto max-w-xs">
                <img
                  src={coverPreview}
                  alt="Aperçu de la couverture"
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />

                <button
                  type="button"
                  onClick={() => setCover(null)}
                  aria-label="Supprimer la couverture"
                  className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-600 shadow"
                >
                  <X size={17} />
                </button>

                <p className="mt-2 truncate text-center text-xs text-gray-500">
                  {cover?.name}
                </p>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center py-6 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-primary">
                  <ImagePlus size={23} />
                </span>

                <span className="mt-3 text-sm font-bold text-gray-800">
                  Choisir une image
                </span>

                <span className="mt-1 text-xs text-gray-400">
                  PNG, JPG ou WEBP · 5 Mo maximum
                </span>

                <input
                  type="file"
                  accept="image/*"
                  onChange={selectCover}
                  className="sr-only"
                />
              </label>
            )}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Document PDF
          </label>

          <label className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 p-4 transition hover:border-orange-300">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-primary">
              <FileText size={23} />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-gray-800">
                {pdfFile?.name || 'Sélectionner le fichier PDF'}
              </span>

              <span className="mt-1 block text-xs text-gray-400">
                PDF uniquement · 30 Mo maximum
              </span>
            </span>

            <UploadCloud size={20} className="shrink-0 text-gray-400" />

            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={selectPdf}
              className="sr-only"
            />
          </label>
        </div>

        {loading && (
          <div>
            <div className="mb-2 flex justify-between text-xs font-semibold text-gray-500">
              <span>Envoi des fichiers</span>
              <span>{progress}%</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="rounded-xl bg-orange-50 p-4 text-xs leading-6 text-orange-800">
          Après l'envoi, votre produit sera examiné par l'équipe KaraShop.
          Il ne sera visible sur la boutique qu'après approbation.
          En V1, KaraShop ne prélève aucune commission sur vos ventes.
        </div>

        <Button
          type="submit"
          loading={loading}
          disabled={
            categoriesLoading ||
            categories.length === 0 ||
            !cover ||
            !pdfFile
          }
          size="lg"
          className="w-full"
        >
          <UploadCloud size={18} />
          Envoyer pour validation
        </Button>
      </form>
    </div>
  )
}