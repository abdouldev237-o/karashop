import { useCallback, useEffect, useState } from 'react'
import {
  CheckCircle2,
  Clock3,
  MessageCircle,
  RefreshCw,
  XCircle,
} from 'lucide-react'

import api from '../api/axios'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import { TableSkeleton } from '../components/Skeleton'

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR').format(Number(value || 0))
}

function formatDate(value) {
  if (!value) return '—'

  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function StatusBadge({ status }) {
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

export default function SellerOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionCode, setActionCode] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [filter, setFilter] = useState('all')

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/orders/seller/')
      const data = response.data

      setOrders(
        Array.isArray(data) ? data : data.results || [],
      )
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
        'Impossible de charger les commandes.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  async function handleAction(order, action) {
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

      await loadOrders()
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
        'Impossible de traiter cette commande.',
      )
    } finally {
      setActionCode(null)
    }
  }

  const filteredOrders =
    filter === 'all'
      ? orders
      : orders.filter((order) => order.status === filter)

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
            Gestion commerciale
          </p>

          <h2 className="mt-2 text-2xl font-black text-gray-950">
            Mes commandes
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Consultez les références et confirmez les paiements reçus.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={loadOrders}
          loading={loading}
        >
          <RefreshCw size={16} />
          Actualiser
        </Button>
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

      <div className="flex flex-wrap gap-2">
        {[
          ['all', 'Toutes'],
          ['pending', 'En attente'],
          ['paid', 'Payées'],
          ['cancelled', 'Annulées'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              filter === value
                ? 'bg-primary text-white'
                : 'border border-gray-200 bg-white text-gray-600 hover:border-orange-200 hover:text-primary'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon="shopping"
          title="Aucune commande dans cette liste"
          description="Les commandes correspondant à ce filtre apparaîtront ici."
          actionLabel="Afficher toutes les commandes"
          onAction={() => setFilter('all')}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="divide-y divide-gray-100">
            {filteredOrders.map((order) => (
              <article
                key={order.id || order.code}
                className="p-5"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-gray-900">
                        {order.product_title || 'Document PDF'}
                      </h3>

                      <StatusBadge status={order.status} />
                    </div>

                    <p className="mt-2 text-xs text-gray-400">
                      Référence : {order.code}
                    </p>

                    <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                      <p className="text-gray-600">
                        Acheteur :{' '}
                        <strong className="font-semibold text-gray-900">
                          {order.buyer_username || 'Client'}
                        </strong>
                      </p>

                      <p className="text-gray-600">
                        Date :{' '}
                        <strong className="font-semibold text-gray-900">
                          {formatDate(order.created_at)}
                        </strong>
                      </p>

                      <p className="text-gray-600">
                        Montant :{' '}
                        <strong className="font-black text-gray-950">
                          {formatPrice(order.price_snapshot)} FCFA
                        </strong>
                      </p>

                      <p className="text-gray-600">
                        Référence MoMo :{' '}
                        <strong className="break-all font-semibold text-gray-900">
                          {order.momo_code || 'Non renseignée'}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    {order.status === 'pending' && (
                      <>
                        <Button
                          size="sm"
                          loading={actionCode === `${order.code}-confirm`}
                          disabled={actionCode !== null}
                          onClick={() => handleAction(order, 'confirm')}
                        >
                          <CheckCircle2 size={15} />
                          Confirmer paiement
                        </Button>

                        <Button
                          size="sm"
                          variant="danger"
                          loading={actionCode === `${order.code}-reject`}
                          disabled={actionCode !== null}
                          onClick={() => handleAction(order, 'reject')}
                        >
                          <XCircle size={15} />
                          Rejeter
                        </Button>
                      </>
                    )}

                    {order.status === 'paid' && (
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-green-700">
                        <CheckCircle2 size={16} />
                        Paiement confirmé
                      </span>
                    )}

                    {order.status === 'cancelled' && (
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-red-600">
                        <XCircle size={16} />
                        Commande annulée
                      </span>
                    )}

                    {order.whatsapp_link && order.status === 'pending' && (
                      <a
                        href={order.whatsapp_link}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Contacter l'acheteur sur WhatsApp"
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700 transition hover:bg-green-100"
                      >
                        <MessageCircle size={17} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}