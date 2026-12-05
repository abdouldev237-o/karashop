import { useCallback, useEffect, useState } from 'react'
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Coins,
  Package,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import api from '../api/axios'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import { DashboardSkeleton } from '../components/Skeleton'

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR').format(Number(value || 0))
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-primary">
          <Icon size={21} />
        </div>

        <ArrowUpRight size={17} className="text-gray-300" />
      </div>

      <p className="mt-5 text-xs font-semibold text-gray-500">
        {title}
      </p>

      <p className="mt-1 text-2xl font-black tracking-tight text-gray-950">
        {value}
      </p>

      {description && (
        <p className="mt-2 text-xs text-gray-400">
          {description}
        </p>
      )}
    </div>
  )
}

function OrderStatus({ status }) {
  const config = {
    pending: ['En attente', 'bg-orange-50 text-orange-700'],
    paid: ['Payée', 'bg-green-50 text-green-700'],
    cancelled: ['Annulée', 'bg-red-50 text-red-700'],
  }

  const [label, style] = config[status] || [
    status,
    'bg-gray-100 text-gray-600',
  ]

  return (
    <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${style}`}>
      {label}
    </span>
  )
}

export default function SellerDashboard() {
  const [stats, setStats] = useState(null)
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])

  const [loading, setLoading] = useState(true)
  const [actionCode, setActionCode] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [statsResponse, productsResponse, ordersResponse] =
        await Promise.all([
          api.get('/dashboard/seller/'),
          api.get('/products/my/'),
          api.get('/orders/seller/'),
        ])

      const productData = productsResponse.data
      const orderData = ordersResponse.data

      setStats(statsResponse.data)

      setProducts(
        Array.isArray(productData)
          ? productData
          : productData.results || [],
      )

      setOrders(
        Array.isArray(orderData)
          ? orderData
          : orderData.results || [],
      )
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
        'Impossible de charger votre espace vendeur.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  async function handleOrderAction(order, action) {
    setActionCode(`${order.code}-${action}`)
    setError('')
    setNotice('')

    try {
      await api.post(
        `/orders/${encodeURIComponent(order.code)}/${action}/`,
      )

      setNotice(
        action === 'confirm'
          ? `La commande ${order.code} a été confirmée.`
          : `La commande ${order.code} a été rejetée.`,
      )

      await loadDashboard()
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
        'Impossible de traiter cette commande.',
      )
    } finally {
      setActionCode(null)
    }
  }

  if (loading && !stats) {
    return <DashboardSkeleton />
  }

  const pendingOrders = orders.filter(
    (order) => order.status === 'pending',
  )

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
            Espace vendeur
          </p>

          <h2 className="mt-2 text-2xl font-black text-gray-950">
            Bonjour, bienvenue !
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Suivez vos ventes et gérez vos produits.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={loadDashboard}
            loading={loading}
          >
            <RefreshCw size={16} />
            Actualiser
          </Button>

          <Link
            to="/upload"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-orange-600"
          >
            <Package size={17} />
            Ajouter un PDF
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
          {notice}
        </div>
      )}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          title="Ventes confirmées"
          value={stats?.total_sales ?? 0}
          icon={ShoppingBag}
          description="Commandes payées"
        />

        <StatCard
          title="Revenu total"
          value={`${formatPrice(stats?.total_revenue)} FCFA`}
          icon={Coins}
          description="Commission KaraShop : 0 FCFA"
        />

        <StatCard
          title="Mes produits"
          value={stats?.total_products ?? products.length}
          icon={Package}
          description="Produits publiés ou en attente"
        />

        <StatCard
          title="Commandes en attente"
          value={stats?.pending_orders ?? pendingOrders.length}
          icon={Clock3}
          description="À vérifier"
        />
      </section>

      {/* ORDERS */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div>
            <h3 className="font-bold text-gray-900">
              Commandes récentes
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              Vérifiez les paiements et traitez les commandes.
            </p>
          </div>

          <Link
            to="/dashboard/seller-orders"
            className="text-xs font-bold text-primary hover:text-orange-700"
          >
            Voir toutes les commandes
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon="shopping"
              title="Aucune commande pour le moment"
              description="Vos commandes apparaîtront ici dès qu'un client achètera un de vos PDF."
              actionLabel="Ajouter un produit"
              actionTo="/upload"
            />
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {orders.slice(0, 8).map((order) => (
              <div
                key={order.id || order.code}
                className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-gray-900">
                    {order.product_title || 'Document PDF'}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Commande {order.code}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Client : {order.buyer_username || 'Client'}
                  </p>

                  <p className="mt-2 text-sm font-black text-gray-900">
                    {formatPrice(order.price_snapshot)} FCFA
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatus status={order.status} />

                  {order.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        loading={actionCode === `${order.code}-confirm`}
                        disabled={actionCode !== null}
                        onClick={() => handleOrderAction(order, 'confirm')}
                      >
                        <CheckCircle2 size={15} />
                        Confirmer
                      </Button>

                      <Button
                        size="sm"
                        variant="danger"
                        loading={actionCode === `${order.code}-reject`}
                        disabled={actionCode !== null}
                        onClick={() => handleOrderAction(order, 'reject')}
                      >
                        <XCircle size={15} />
                        Rejeter
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* PRODUCTS */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h3 className="font-bold text-gray-900">
              Mes produits récents
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              État de vos publications
            </p>
          </div>

          <Link
            to="/dashboard/products"
            className="text-xs font-bold text-primary hover:text-orange-700"
          >
            Voir tout
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon="plus"
              title="Aucun produit publié"
              description="Ajoutez votre premier document PDF pour commencer."
              actionLabel="Ajouter un PDF"
              actionTo="/upload"
            />
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {products.slice(0, 5).map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between gap-3 px-5 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-primary">
                    <Package size={18} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-gray-900">
                      {product.title}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {formatPrice(product.price)} FCFA
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-600">
                  {product.status === 'approved'
                    ? 'Approuvé'
                    : product.status === 'pending'
                      ? 'En attente'
                      : product.status === 'rejected'
                        ? 'Refusé'
                        : 'Brouillon'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}