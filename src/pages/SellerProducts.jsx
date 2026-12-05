import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Eye,
  FileText,
  Package,
  Plus,
  RefreshCw,
} from 'lucide-react'

import api from '../api/axios'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import { TableSkeleton } from '../components/Skeleton'

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR').format(Number(value || 0))
}

function ProductStatus({ status }) {
  const styles = {
    approved: 'bg-green-50 text-green-700',
    pending: 'bg-orange-50 text-orange-700',
    rejected: 'bg-red-50 text-red-700',
    draft: 'bg-gray-100 text-gray-600',
  }

  const labels = {
    approved: 'Approuvé',
    pending: 'En attente',
    rejected: 'Refusé',
    draft: 'Brouillon',
  }

  return (
    <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${styles[status] || styles.draft}`}>
      {labels[status] || status}
    </span>
  )
}

export default function SellerProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/products/my/')
      const data = response.data

      setProducts(
        Array.isArray(data) ? data : data.results || [],
      )
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
        'Impossible de charger vos produits.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
            Catalogue vendeur
          </p>

          <h2 className="mt-2 text-2xl font-black text-gray-950">
            Mes produits
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Gérez vos documents et suivez leur validation.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={loadProducts}
            loading={loading}
          >
            <RefreshCw size={16} />
            Actualiser
          </Button>

          <Link
            to="/upload"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white transition hover:bg-orange-600"
          >
            <Plus size={17} />
            Ajouter
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : products.length === 0 ? (
        <EmptyState
          icon="plus"
          title="Votre catalogue est vide"
          description="Publiez votre premier PDF pour commencer à vendre sur KaraShop."
          actionLabel="Ajouter un produit"
          actionTo="/upload"
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-4">
            <h3 className="font-bold text-gray-900">
              Tous mes produits
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              {products.length} produit(s)
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-orange-50 text-primary">
                    {product.cover ? (
                      <img
                        src={product.cover}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FileText size={24} />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm font-bold text-gray-900">
                      {product.title}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {formatPrice(product.price)} FCFA
                      {product.pages_count
                        ? ` · ${product.pages_count} pages`
                        : ''}
                    </p>

                    <div className="mt-2">
                      <ProductStatus status={product.status} />
                    </div>

                    {product.status === 'rejected' && product.rejection_reason && (
                      <p className="mt-2 max-w-xl text-xs leading-5 text-red-600">
                        Motif : {product.rejection_reason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:justify-end">
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Ventes</p>
                    <p className="font-bold text-gray-900">
                      {product.sales_count || 0}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-gray-400">Vues</p>
                    <p className="font-bold text-gray-900">
                      {product.views || 0}
                    </p>
                  </div>

                  {product.status === 'approved' && (
                    <Link
                      to={`/product/${product.slug}`}
                      aria-label={`Voir ${product.title}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-orange-200 hover:text-primary"
                    >
                      <Eye size={17} />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}