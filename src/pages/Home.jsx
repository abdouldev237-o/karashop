import { useCallback, useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Download,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import SEO from "../seo/SEO";
import api from '../api/axios'
import ProductCard from '../components/ProductCard'
import CategoryPills from '../components/CategoryPills'
import EmptyState from '../components/EmptyState'
import {
  ProductCardSkeleton,
} from '../components/Skeleton'
import Button from '../components/Button'

function getList(data) {
  if (Array.isArray(data)) return data
  return data?.results || data?.categories || data?.products || []
}

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])

  const [category, setCategory] = useState('')
  const [search, setSearch] = useState(
    searchParams.get('search') || '',
  )
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [categoryLoading, setCategoryLoading] = useState(true)
  const [error, setError] = useState('')
  const [nextPage, setNextPage] = useState(null)
  const [previousPage, setPreviousPage] = useState(null)
  const [totalCount, setTotalCount] = useState(0)

  const loadCategories = useCallback(async () => {
    setCategoryLoading(true)

    try {
      const response = await api.get('/categories/')
      setCategories(getList(response.data))
    } catch {
      setCategories([])
    } finally {
      setCategoryLoading(false)
    }
  }, [])

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const params = {
        page,
        sort,
      }

      if (category) params.category = category
      if (search.trim()) params.search = search.trim()

      const response = await api.get('/products/', { params })
      const data = response.data

      setProducts(getList(data))
      setNextPage(data?.next || null)
      setPreviousPage(data?.previous || null)
      setTotalCount(data?.count ?? getList(data).length)
    } catch (requestError) {
      setProducts([])
      setError(
        requestError.response?.data?.detail ||
        'Impossible de charger les produits. Vérifiez votre connexion et réessayez.',
      )
    } finally {
      setLoading(false)
    }
  }, [page, sort, category, search])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  useEffect(() => {
    const urlSearch = searchParams.get('search') || ''
    setSearch(urlSearch)
    setPage(1)
  }, [searchParams])

  function submitSearch(event) {
    event.preventDefault()

    const value = search.trim()

    if (value) {
      setSearchParams({ search: value })
    } else {
      setSearchParams({})
    }

    setPage(1)
  }

  function selectCategory(value) {
    setCategory(value)
    setPage(1)
  }

  function changeSort(event) {
    setSort(event.target.value)
    setPage(1)
  }

  function goToNextPage() {
    if (!nextPage) return
    setPage((current) => current + 1)
  }

  function goToPreviousPage() {
    if (!previousPage) return
    setPage((current) => Math.max(1, current - 1))
  }

  return (
    <div>
        <SEO title="Acheter et vendre des PDF au Cameroun"
 description="Trouvez des cours, exposés, modèles de CV, ebooks et ressources numériques sur KaraShop."
 path="/" />
      {/* HERO */}
      <section className="overflow-hidden bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1fr_1.05fr] lg:px-8 lg:py-16">
          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-2 text-xs font-bold text-primary">
              <Sparkles size={14} />
              Le savoir numérique à portée de main
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-[1.1] tracking-tight text-gray-950 sm:text-5xl lg:text-[58px]">
              Tout le savoir du{' '}
              <span className="text-primary">237</span>
              {' '}en PDF.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-gray-500 sm:text-lg">
              Explorez des livres, recettes, cours, business plans,
              modèles professionnels et ressources numériques créés
              pour apprendre, entreprendre et réussir.
            </p>

            <form
              onSubmit={submitSearch}
              className="mt-7 flex min-h-14 w-full max-w-xl items-center gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-lg shadow-gray-200/60 focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-50"
            >
              <Search
                size={20}
                className="ml-2 shrink-0 text-gray-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Que souhaitez-vous apprendre ?"
                className="h-11 min-w-0 flex-1 bg-transparent px-2 text-base text-gray-800 outline-none placeholder:text-gray-400"
              />

              <Button type="submit" size="md" className="shrink-0">
                Chercher
              </Button>
            </form>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                <ShieldCheck size={17} className="text-green-600" />
                Achat suivi par commande
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                <Download size={17} className="text-primary" />
                Téléchargement PDF
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#produits"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
              >
                Explorer les PDF
                <ArrowRight size={17} />
              </a>

              <Link
                to="/register"
                className="inline-flex min-h-12 items-center rounded-xl border border-gray-200 px-5 text-sm font-bold text-gray-700 transition hover:border-orange-200 hover:text-primary"
              >
                Devenir vendeur
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[650px]">
            <div className="pointer-events-none absolute inset-10 rounded-full bg-orange-100/70 blur-3xl" />

            <img
              src="/images/karashop-hero.png"
              alt="Découvrez les livres, cours et ressources PDF de KaraShop"
              fetchPriority="high"
              className="relative z-10 mx-auto h-auto w-full object-contain"
            />
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="border-y border-gray-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-primary">
              <BookOpen size={21} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">
                Des ressources variées
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Apprentissage et inspiration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <ShieldCheck size={21} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">
                Commandes suivies
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Retrouvez vos achats dans votre compte
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileText size={21} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">
                Format PDF
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Vos ressources numériques au même endroit
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section
        id="produits"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
              Bibliothèque KaraShop
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-950 sm:text-3xl">
              Explorez les ressources
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Trouvez le PDF qui correspond à vos besoins.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-3 sm:self-auto">
            <span className="text-xs font-semibold text-gray-500">
              Trier :
            </span>

            <select
              value={sort}
              onChange={changeSort}
              className="h-11 max-w-[170px] bg-transparent text-base font-semibold text-gray-800 outline-none"
            >
              <option value="newest">Plus récents</option>
              <option value="price_low">Prix croissant</option>
              <option value="price_high">Prix décroissant</option>
              <option value="best_selling">Meilleures ventes</option>
            </select>
          </div>
        </div>

        <div id="categories" className="mb-7 scroll-mt-28">
          {categoryLoading ? (
            <div className="h-11 animate-pulse rounded-xl bg-gray-200" />
          ) : (
            <CategoryPills
              categories={categories}
              activeCategory={category}
              onSelect={selectCategory}
            />
          )}
        </div>

        {error && (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-700">{error}</p>

            <Button
              variant="outline"
              size="sm"
              onClick={loadProducts}
            >
              Réessayer
            </Button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            title="Aucun PDF trouvé"
            description="Essayez une autre recherche ou sélectionnez une autre catégorie."
            actionLabel="Effacer les filtres"
            onAction={() => {
              setCategory('')
              setSearch('')
              setSearchParams({})
              setPage(1)
            }}
          />
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs text-gray-500">
                {totalCount} ressource(s) disponible(s)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>

            {(previousPage || nextPage) && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <Button
                  variant="secondary"
                  disabled={!previousPage || loading}
                  onClick={goToPreviousPage}
                >
                  Précédent
                </Button>

                <span className="text-sm font-semibold text-gray-500">
                  Page {page}
                </span>

                <Button
                  variant="secondary"
                  disabled={!nextPage || loading}
                  onClick={goToNextPage}
                >
                  Suivant
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}