import { useCallback, useEffect, useState } from 'react'
import { downloadOrderPdf } from '../utils/pdf'
import {
  Download,
  ExternalLink,
  FileText,
  MessageCircle,
  RefreshCw,
} from 'lucide-react'
import { Link } from 'react-router-dom'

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
  const styles = {
    pending: 'bg-orange-50 text-orange-700 ring-orange-100',
    paid: 'bg-green-50 text-green-700 ring-green-100',
    cancelled: 'bg-red-50 text-red-700 ring-red-100',
  }

  const labels = {
    pending: 'En attente',
    paid: 'Payée',
    cancelled: 'Annulée',
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${
        styles[status] || 'bg-gray-100 text-gray-600 ring-gray-200'
      }`}
    >
      {labels[status] || status}
    </span>
  )
}

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloadingCode, setDownloadingCode] = useState(null)
const [downloadMessage, setDownloadMessage] = useState('')
const [downloadError, setDownloadError] = useState('')

async function handleDownload(order) {
  setDownloadingCode(order.code)
  setDownloadMessage('')
  setDownloadError('')

  try {
    const result = await downloadOrderPdf(
      order.code,
      order.product_title || 'KaraShop',
    )

    if (result.ios && result.message) {
      setDownloadMessage(result.message)
    } else if (result.shared) {
      setDownloadMessage('Le PDF a été envoyé au menu de partage.')
    } else if (result.downloaded) {
      setDownloadMessage('Téléchargement lancé.')
    }
  } catch (error) {
    setDownloadError(error.message)
  } finally {
    setDownloadingCode(null)
  }
}

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/orders/my/')
      const data = response.data

      setOrders(Array.isArray(data) ? data : data.results || [])
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
        'Impossible de charger vos commandes.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  async function downloadOrder(order) {
    setDownloadingCode(order.code)
    setError('')

    try {
      const response = await api.get(
        `/orders/download/${encodeURIComponent(order.code)}/`,
        { responseType: 'blob' },
      )

      const blob = new Blob([response.data], {
        type: 'application/pdf',
      })

      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')

      anchor.href = url
      anchor.download = `${order.product_slug || 'karashop'}_${order.code}.pdf`

      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()

      URL.revokeObjectURL(url)

      await loadOrders()
    } catch (requestError) {
      if (requestError.response?.data instanceof Blob) {
        try {
          const responseText = await requestError.response.data.text()
          const data = JSON.parse(responseText)
          setError(data.detail || 'Téléchargement impossible.')
        } catch {
          setError('Téléchargement impossible. Réessayez.')
        }
      } else {
        setError(
          requestError.response?.data?.detail ||
          'Téléchargement impossible. Réessayez.',
        )
      }
    } finally {
      setDownloadingCode(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">
            Votre bibliothèque
          </p>

          <h2 className="mt-2 text-2xl font-black text-gray-950">
            Mes achats
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Retrouvez vos commandes et téléchargez vos PDF payés.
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
      {downloadMessage && (
  <div className="rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
    {downloadMessage}
  </div>
)}

{downloadError && (
  <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
    {downloadError}
  </div>
)}

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="shopping"
          title="Vous n'avez pas encore de commande"
          description="Explorez KaraShop et découvrez des livres, cours et ressources PDF."
          actionLabel="Découvrir les PDF"
          actionTo="/"
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-4">
            <h3 className="font-bold text-gray-900">
              Historique des commandes
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              {orders.length} commande(s)
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {orders.map((order) => (
              <div
                key={order.id || order.code}
                className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-primary">
                    <FileText size={22} />
                  </div>

                  <div className="min-w-0">
                    <Link
                      to={`/product/${order.product_slug}`}
                      className="line-clamp-2 font-bold text-gray-900 hover:text-primary"
                    >
                      {order.product_title || 'Document PDF'}
                    </Link>

                    <p className="mt-1 text-xs text-gray-400">
                      Code : {order.code}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {formatDate(order.created_at)}
                    </p>

                    <p className="mt-2 text-sm font-black text-gray-900">
                      {formatPrice(order.price_snapshot)} FCFA
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                  <StatusBadge status={order.status} />

                  {order.status === 'paid' && (
                    <>
                      <span className="text-xs font-medium text-gray-500">
                        {order.download_count || 0}/{order.max_downloads || 3} téléchargements
                      </span>

                      <Button
                        size="sm"
                        loading={downloadingCode === order.code}
                        disabled={
                          downloadingCode !== null ||
                          order.download_count >= order.max_downloads
                        }
                        onClick={() => handleDownload(order)}
                      >
                        <Download size={15} />
                        Télécharger
                      </Button>
                    </>
                  )}

                  {order.status === 'pending' && order.whatsapp_link && (
                    <a
                      href={order.whatsapp_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-9 items-center gap-2 rounded-xl bg-green-50 px-3 text-xs font-bold text-green-700 transition hover:bg-green-100"
                    >
                      <MessageCircle size={15} />
                      WhatsApp
                      <ExternalLink size={13} />
                    </a>
                  )}

                  {order.status === 'cancelled' && (
                    <span className="text-xs text-gray-400">
                      Commande annulée
                    </span>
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