
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  ExternalLink,
  FileCheck2,
  FileText,
  LayoutDashboard,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Users,
  X,
  XCircle,
} from 'lucide-react'

import api from '../api/axios'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import { DashboardSkeleton } from '../components/Skeleton'

function formatPrice(value) {
  return `${new Intl.NumberFormat('fr-FR').format(
    Number(value || 0),
  )} FCFA`
}

function formatDate(value) {
  if (!value) return 'Date non disponible'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date non disponible'
  }

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function getErrorMessage(error) {
  const data = error?.response?.data

  if (typeof data?.detail === 'string') {
    return data.detail
  }

  if (typeof data === 'string') {
    return data
  }

  if (data && typeof data === 'object') {
    const firstKey = Object.keys(data)[0]

    if (firstKey) {
      const value = data[firstKey]

      if (Array.isArray(value)) {
        return value.join(' ')
      }

      if (typeof value === 'string') {
        return value
      }
    }
  }

  if (error?.response?.status === 401) {
    return 'Votre session a expiré. Connectez-vous à nouveau.'
  }

  if (error?.response?.status === 403) {
    return 'Vous ne disposez pas des permissions administrateur.'
  }

  return 'Une erreur est survenue. Veuillez réessayer.'
}

function getList(data) {
  if (Array.isArray(data)) return data

  if (Array.isArray(data?.results)) {
    return data.results
  }

  if (Array.isArray(data?.products)) {
    return data.products
  }

  return []
}

function getAdminUrl() {
  const configuredUrl = import.meta.env.VITE_DJANGO_ADMIN_URL

  if (configuredUrl) return configuredUrl

  try {
    return new URL(
      '/django-admin/',
      api.defaults.baseURL,
    ).toString()
  } catch {
    return '/django-admin/'
  }
}

function StatCard({
  title,
  value,
  icon: Icon,
  accent = 'orange',
  footer,
}) {
  const styles = {
    orange: 'bg-orange-50 text-primary',
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-indigo-50 text-indigo-600',
    red: 'bg-red-50 text-red-600',
    dark: 'bg-gray-100 text-gray-700',
  }

  return (
    <article className="group rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${styles[accent] || styles.orange}`}
        >
          <Icon size={21} strokeWidth={1.9} />
        </div>

        <ArrowUpRight
          size={17}
          className="text-gray-300 transition group-hover:text-primary"
        />
      </div>

      <p className="mt-5 text-xs font-semibold text-gray-500">
        {title}
      </p>

      <p className="mt-1 break-words text-2xl font-black tracking-tight text-gray-950 sm:text-[28px]">
        {value}
      </p>

      {footer && (
        <p className="mt-2 text-[11px] leading-5 text-gray-400">
          {footer}
        </p>
      )}
    </article>
  )
}

function StatusBadge({ status }) {
  const configurations = {
    pending: {
      label: 'En attente',
      style: 'bg-orange-50 text-orange-700 ring-orange-100',
    },
    paid: {
      label: 'Payée',
      style: 'bg-green-50 text-green-700 ring-green-100',
    },
    approved: {
      label: 'Approuvé',
      style: 'bg-green-50 text-green-700 ring-green-100',
    },
    rejected: {
      label: 'Refusé',
      style: 'bg-red-50 text-red-700 ring-red-100',
    },
    cancelled: {
      label: 'Annulée',
      style: 'bg-gray-100 text-gray-600 ring-gray-200',
    },
  }

  const config = configurations[status] || {
    label: status || 'Inconnu',
    style: 'bg-gray-100 text-gray-600 ring-gray-200',
  }

  return (
    <span
      className={`inline-flex shrink-0 rounded-full px-3 py-1.5 text-[10px] font-bold ring-1 ring-inset ${config.style}`}
    >
      {config.label}
    </span>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
            {eyebrow}
          </p>
        )}

        <h2 className="mt-1 text-lg font-black tracking-tight text-gray-950 sm:text-xl">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-xs leading-5 text-gray-500">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  )
}

function RejectProductModal({
  product,
  loading,
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState('')
  const [localError, setLocalError] = useState('')

  if (!product) return null

  function submit(event) {
    event.preventDefault()

    if (!reason.trim()) {
      setLocalError('Veuillez indiquer le motif du refus.')
      return
    }

    setLocalError('')
    onConfirm(reason.trim())
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-gray-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-product-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose()
        }
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <XCircle size={20} />
            </div>

            <div>
              <h3
                id="reject-product-title"
                className="font-black text-gray-900"
              >
                Refuser ce produit
              </h3>

              <p className="mt-0.5 text-xs text-gray-400">
                Indiquez au vendeur pourquoi.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-800"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4 p-5 sm:p-6">
          <div className="rounded-xl bg-gray-50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
              Produit concerné
            </p>

            <p className="mt-1 text-sm font-bold text-gray-900">
              {product.title}
            </p>
          </div>

          <div>
            <label
              htmlFor="rejection_reason"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Motif du refus
            </label>

            <textarea
              id="rejection_reason"
              autoFocus
              rows={4}
              value={reason}
              onChange={(event) => {
                setReason(event.target.value)
                setLocalError('')
              }}
              placeholder="Expliquez clairement au vendeur les éléments à corriger..."
              className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-base leading-6 outline-none transition focus:border-orange-300 focus:ring-4 focus:ring-orange-50"
            />
          </div>

          {localError && (
            <p className="text-xs font-medium text-red-600">
              {localError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              disabled={loading}
              onClick={onClose}
              className="w-full sm:w-auto"
            >
              Annuler
            </Button>

            <Button
              type="submit"
              loading={loading}
              variant="danger"
              disabled={!reason.trim()}
              className="w-full sm:w-auto"
            >
              Confirmer le refus
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AlertBox({ type = 'error', children }) {
  const styles = {
    error: 'border-red-100 bg-red-50 text-red-700',
    warning: 'border-orange-100 bg-orange-50 text-orange-800',
    success: 'border-green-100 bg-green-50 text-green-700',
  }

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border p-4 text-sm leading-6 ${styles[type]}`}
    >
      {children}
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [pendingProducts, setPendingProducts] = useState([])
  const [recentOrders, setRecentOrders] = useState([])

  const [loading, setLoading] = useState(true)
  const [hasLoaded, setHasLoaded] = useState(false)

  const [statsError, setStatsError] = useState('')
  const [productsError, setProductsError] = useState('')
  const [notice, setNotice] = useState('')

  const [actionId, setActionId] = useState(null)
  const [rejectingProduct, setRejectingProduct] = useState(null)

  const [productSearch, setProductSearch] = useState('')

  const adminUrl = getAdminUrl()

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setStatsError('')
    setProductsError('')

    const [statsResult, productsResult] = await Promise.allSettled([
      api.get('/dashboard/admin/'),
      api.get('/admin/products/pending/'),
    ])

    if (statsResult.status === 'fulfilled') {
      const data = statsResult.value.data || {}

      setStats(data)

      setRecentOrders(
        Array.isArray(data.last_10_orders)
          ? data.last_10_orders
          : [],
      )
    } else {
      setStatsError(getErrorMessage(statsResult.reason))
      setStats(null)
      setRecentOrders([])
    }

    if (productsResult.status === 'fulfilled') {
      setPendingProducts(getList(productsResult.value.data))
    } else {
      setProductsError(getErrorMessage(productsResult.reason))
      setPendingProducts([])
    }

    setLoading(false)
    setHasLoaded(true)
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase()

    if (!query) return pendingProducts

    return pendingProducts.filter((product) => {
      const title = (product.title || '').toLowerCase()
      const seller = (
        product.seller?.username ||
        product.seller_username ||
        ''
      ).toLowerCase()

      return title.includes(query) || seller.includes(query)
    })
  }, [pendingProducts, productSearch])

  async function approveProduct(product) {
    setActionId(`${product.id}-approve`)
    setNotice('')
    setProductsError('')

    try {
      await api.patch(`/admin/products/${product.id}/approve/`)

      setNotice(`Le produit « ${product.title} » a été approuvé.`)

      await loadDashboard()
    } catch (error) {
      setProductsError(getErrorMessage(error))
    } finally {
      setActionId(null)
    }
  }

  async function rejectProduct(reason) {
    if (!rejectingProduct) return

    const product = rejectingProduct

    setActionId(`${product.id}-reject`)
    setProductsError('')
    setNotice('')

    try {
      await api.patch(`/admin/products/${product.id}/reject/`, {
        rejection_reason: reason,
      })

      setRejectingProduct(null)
      setNotice(`Le produit « ${product.title} » a été refusé.`)

      await loadDashboard()
    } catch (error) {
      setProductsError(getErrorMessage(error))
    } finally {
      setActionId(null)
    }
  }

  const totalProducts = Number(stats?.total_products || 0)
  const approvedProducts = Number(stats?.total_approved || 0)
  const pendingProductsCount = Number(
    stats?.total_pending_products ?? pendingProducts.length,
  )

  const approvalPercentage = totalProducts > 0
    ? Math.min(
        100,
        Math.round((approvedProducts / totalProducts) * 100),
      )
    : 0

  if (loading && !hasLoaded) {
    return <DashboardSkeleton />
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-7 pb-10">
      {/* ADMIN HERO */}
      <section className="relative isolate overflow-hidden rounded-[26px] bg-gray-950 px-5 py-7 text-white shadow-xl shadow-gray-200 sm:px-8 sm:py-9">
        <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="absolute -bottom-32 right-1/3 -z-10 h-64 w-64 rounded-full bg-orange-400/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-orange-300">
              <ShieldCheck size={14} />
              Centre de contrôle
            </div>

            <h1 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
              Administration
              <span className="text-orange-400"> KaraShop.</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-300">
              Gérez les publications, suivez les commandes et surveillez
              l'activité de votre marketplace.
            </p>

            <p className="mt-4 flex items-center gap-2 text-xs font-medium text-gray-400">
              <Activity size={15} className="text-green-400" />
              Espace administrateur sécurisé
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="secondary"
              loading={loading}
              onClick={loadDashboard}
              className="border-white/15 bg-white/10 text-white hover:bg-white/20"
            >
              <RefreshCw size={16} />
              Actualiser
            </Button>

            <a
              href={adminUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-600"
            >
              <LayoutDashboard size={17} />
              Django Admin
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* GLOBAL NOTICES */}
      {statsError && (
        <AlertBox type="error">
          <strong>Statistiques indisponibles.</strong>
          <p className="mt-1">{statsError}</p>
          <p className="mt-1 text-xs">
            Vérifiez que votre compte possède bien les permissions
            administrateur et que `/api/dashboard/admin/` est accessible.
          </p>
        </AlertBox>
      )}

      {notice && (
        <AlertBox type="success">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={17} />
            {notice}
          </div>
        </AlertBox>
      )}

      {/* STATISTICS */}
      <section>
        <SectionHeading
          eyebrow="Performances"
          title="Vue d'ensemble"
          description="Indicateurs globaux de votre marketplace."
        />

        {stats ? (
          <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard
              title="Utilisateurs"
              value={stats.total_users ?? 0}
              icon={Users}
              accent="blue"
              footer="Comptes inscrits"
            />

            <StatCard
              title="Vendeurs"
              value={stats.total_sellers ?? 0}
              icon={ShieldCheck}
              accent="purple"
              footer="Profils vendeurs"
            />

            <StatCard
              title="Tous les produits"
              value={totalProducts}
              icon={Package}
              accent="orange"
              footer="Documents enregistrés"
            />

            <StatCard
              title="Produits approuvés"
              value={approvedProducts}
              icon={BadgeCheck}
              accent="green"
              footer={`${approvalPercentage}% du catalogue`}
            />

            <StatCard
              title="En attente"
              value={stats.total_pending_products ?? pendingProducts.length}
              icon={Clock3}
              accent="red"
              footer="À examiner"
            />

            <StatCard
              title="Commandes"
              value={stats.total_orders ?? 0}
              icon={ShoppingBag}
              accent="blue"
              footer="Toutes les commandes"
            />

            <StatCard
              title="Commandes payées"
              value={stats.total_paid_orders ?? 0}
              icon={CheckCircle2}
              accent="green"
              footer="Paiements confirmés"
            />

            <StatCard
              title="Volume des ventes"
              value={formatPrice(stats.total_revenue)}
              icon={CircleDollarSign}
              accent="orange"
              footer="Commission KaraShop : 0 FCFA"
            />
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-6">
            <p className="font-bold text-gray-900">
              Les statistiques ne sont pas disponibles.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Vous pouvez toujours gérer vos produits depuis Django Admin.
            </p>
            <a
              href={adminUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary"
            >
              Ouvrir Django Admin
              <ArrowRight size={16} />
            </a>
          </div>
        )}
      </section>

      {/* APPROVAL PROGRESS */}
      {stats && (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-gray-400">
                État du catalogue
              </p>
              <h3 className="mt-1 text-base font-black text-gray-950">
                Progression des validations
              </h3>
            </div>

            <span className="text-2xl font-black text-primary">
              {approvalPercentage}%
            </span>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-primary transition-all duration-700"
              style={{ width: `${approvalPercentage}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-2 text-gray-500">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              {approvedProducts} approuvés
            </span>

            <span className="flex items-center gap-2 text-gray-500">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-300" />
              {pendingProductsCount} en attente
            </span>

            <span className="flex items-center gap-2 text-gray-500">
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
              {totalProducts} au total
            </span>
          </div>
        </section>
      )}

      {/* PENDING PRODUCTS */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-black text-gray-950">
                Modération des produits
              </h2>

              <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-bold text-primary">
                {pendingProducts.length} à valider
              </span>
            </div>

            <p className="mt-1 text-xs text-gray-500">
              Examinez les nouveaux documents avant leur publication.
            </p>
          </div>

          <a
            href={adminUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 text-xs font-bold text-gray-600 transition hover:border-orange-200 hover:text-primary"
          >
            Gérer dans Django Admin
            <ExternalLink size={14} />
          </a>
        </div>

        {productsError && (
          <div className="mx-5 mt-5">
            <AlertBox type="warning">
              <strong>Liste de modération indisponible.</strong>
              <p className="mt-1">{productsError}</p>
              <p className="mt-1">
                Utilisez Django Admin pour approuver ou refuser les produits.
              </p>
            </AlertBox>
          </div>
        )}

        {!productsError && pendingProducts.length > 0 && (
          <div className="border-b border-gray-100 p-4 sm:px-6">
            <div className="flex h-11 items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3 focus-within:border-orange-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-orange-50">
              <Search size={17} className="shrink-0 text-gray-400" />

              <input
                type="search"
                value={productSearch}
                onChange={(event) => setProductSearch(event.target.value)}
                placeholder="Rechercher un produit ou vendeur..."
                className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-gray-400"
              />

              {productSearch && (
                <button
                  type="button"
                  onClick={() => setProductSearch('')}
                  aria-label="Effacer la recherche"
                  className="text-gray-400 hover:text-gray-800"
                >
                  <X size={17} />
                </button>
              )}
            </div>
          </div>
        )}

        {loading && hasLoaded && (
          <div className="space-y-4 p-5">
            <div className="h-16 animate-pulse rounded-xl bg-gray-100" />
            <div className="h-16 animate-pulse rounded-xl bg-gray-100" />
          </div>
        )}

        {!loading && pendingProducts.length === 0 && !productsError && (
          <div className="p-5 sm:p-7">
            <EmptyState
              icon="search"
              title="Aucun produit à valider"
              description="Tous les nouveaux produits apparaîtront ici après leur soumission."
              actionLabel="Actualiser"
              onAction={loadDashboard}
            />
          </div>
        )}

        {!loading && filteredProducts.length === 0 &&
          pendingProducts.length > 0 && (
            <div className="p-8 text-center">
              <Search size={25} className="mx-auto text-gray-300" />
              <p className="mt-3 text-sm font-bold text-gray-800">
                Aucun produit correspondant
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Essayez un autre titre ou nom de vendeur.
              </p>
            </div>
          )}

        {!loading && filteredProducts.length > 0 && (
          <div className="divide-y divide-gray-100">
            {filteredProducts.map((product) => {
              const seller =
                product.seller?.username ||
                product.seller_username ||
                'Vendeur'

              return (
                <article
                  key={product.id}
                  className="p-4 transition hover:bg-gray-50/70 sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                      <div className="h-[76px] w-[65px] shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-orange-50">
                        {product.cover ? (
                          <img
                            src={product.cover}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-primary">
                            <FileText size={25} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="line-clamp-2 text-sm font-bold text-gray-900">
                            {product.title}
                          </h3>

                          <StatusBadge status={product.status} />
                        </div>

                        <p className="mt-1 text-xs text-gray-500">
                          Vendeur : <strong>{seller}</strong>
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-400">
                          {product.category_name && (
                            <span>{product.category_name}</span>
                          )}

                          {product.pages_count > 0 && (
                            <span>{product.pages_count} pages</span>
                          )}

                          {product.created_at && (
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays size={12} />
                              {formatDate(product.created_at)}
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-sm font-black text-gray-950">
                          {formatPrice(product.price)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                      <Button
                        size="sm"
                        loading={actionId === `${product.id}-approve`}
                        disabled={actionId !== null}
                        onClick={() => approveProduct(product)}
                      >
                        <CheckCircle2 size={15} />
                        Approuver
                      </Button>

                      <Button
                        size="sm"
                        variant="danger"
                        disabled={actionId !== null}
                        onClick={() => setRejectingProduct(product)}
                      >
                        <XCircle size={15} />
                        Refuser
                      </Button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-gray-100 bg-gray-50/70 px-5 py-3 sm:flex-row sm:items-center">
          <p className="text-[11px] text-gray-400">
            Les produits approuvés deviennent visibles sur la boutique.
          </p>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center gap-2 text-xs font-bold text-primary disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? 'animate-spin' : ''}
            />
            Actualiser la liste
          </button>
        </div>
      </section>

      {/* RECENT ORDERS */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-5 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary">
              Activité
            </p>

            <h2 className="mt-1 text-lg font-black text-gray-950">
              Commandes récentes
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Les dix dernières commandes de KaraShop.
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-primary">
            <ShoppingBag size={19} />
          </div>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon="shopping"
              title="Aucune commande enregistrée"
              description="Les commandes des acheteurs apparaîtront ici."
              actionLabel="Actualiser"
              onAction={loadDashboard}
            />
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentOrders.map((order) => (
              <article
                key={order.id || order.code}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
                    <FileText size={18} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-gray-900">
                      {order.product_title || 'Document PDF'}
                    </h3>

                    <p className="mt-1 truncate text-xs text-gray-400">
                      {order.code} · {order.buyer_username || 'Client'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <p className="text-sm font-black text-gray-950">
                    {formatPrice(order.price_snapshot)}
                  </p>

                  <StatusBadge status={order.status} />
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-3 sm:px-6">
          <a
            href={adminUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-600 transition hover:text-primary"
          >
            Ouvrir la gestion complète dans Django Admin
            <ExternalLink size={13} />
          </a>
        </div>
      </section>

      {/* ADMIN FOOTER */}
      <div className="flex flex-col items-center justify-between gap-2 rounded-2xl border border-gray-100 bg-white px-5 py-4 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-2">
          <ShieldCheck size={17} className="text-green-600" />
          <p className="text-xs font-semibold text-gray-600">
            Administration KaraShop
          </p>
        </div>

        <p className="text-[11px] text-gray-400">
          Commission actuelle : 0 FCFA · V1
        </p>
      </div>

      {/* REJECTION MODAL */}
      <RejectProductModal
        product={rejectingProduct}
        loading={Boolean(actionId?.endsWith('-reject'))}
        onClose={() => {
          if (!actionId) setRejectingProduct(null)
        }}
        onConfirm={rejectProduct}
      />
    </div>
  )
}
