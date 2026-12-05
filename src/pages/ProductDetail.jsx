
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import SEO from "../seo/SEO";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Globe2,
  Image as ImageIcon,
  Languages,
  MessageCircle,
  Package,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  UserRound,
  X,
  ZoomIn,
} from 'lucide-react'

import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import FullPageLoader from '../components/Loader'
import Button from '../components/Button'


// ==========================================================
// FORMAT PRICE
// ==========================================================

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR').format(
    Number(value || 0),
  )
}


// ==========================================================
// ERROR MESSAGE
// ==========================================================

function getErrorMessage(error) {
  const data = error.response?.data

  if (typeof data?.detail === 'string') {
    return data.detail
  }

  if (data && typeof data === 'object') {
    const firstKey = Object.keys(data)[0]
    const value = data[firstKey]

    if (Array.isArray(value)) return value[0]
    if (typeof value === 'string') return value
  }

  return (
    error.message ||
    'Une erreur est survenue. Veuillez réessayer.'
  )
}


// ==========================================================
// VALIDATE PREVIEW URL
// ==========================================================

function getValidPreviewUrl(product) {
  if (!product?.slug) {
    throw new Error('Produit introuvable.')
  }

  /*
   * New architecture:
   * Use the versioned Cloudinary URL directly.
   *
   * This avoids sending the PDF through Django.
   */

  if (
    typeof product.preview_url === 'string' &&
    product.preview_url.trim()
  ) {
    const directUrl = new URL(product.preview_url.trim())

    if (
      directUrl.protocol !== 'https:' &&
      directUrl.protocol !== 'http:'
    ) {
      throw new Error('URL de prévisualisation invalide.')
    }

    return directUrl.href
  }

  /*
   * Fallback for existing products without preview_url.
   *
   * Django resolves the Cloudinary URL and redirects
   * the browser directly to Cloudinary.
   */

  const fallbackUrl = api.getUri({
    url: `/products/${encodeURIComponent(product.slug)}/preview/`,
  })

  const resolvedUrl = new URL(
    fallbackUrl,
    window.location.origin,
  )

  if (
    resolvedUrl.protocol !== 'https:' &&
    resolvedUrl.protocol !== 'http:'
  ) {
    throw new Error('URL de prévisualisation invalide.')
  }

  return resolvedUrl.href
}


// ==========================================================
// PRODUCT DETAIL ITEM
// ==========================================================

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-primary">
        <Icon size={19} strokeWidth={1.9} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-medium text-gray-400">
          {label}
        </p>

        <p className="mt-1 truncate text-sm font-bold text-gray-900">
          {value || 'Non précisé'}
        </p>
      </div>
    </div>
  )
}


// ==========================================================
// IMAGE PREVIEW MODAL
// ==========================================================

function ImagePreviewModal({
  open,
  image,
  title,
  onClose,
}) {
  useEffect(() => {
    if (!open) return undefined

    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open || !image) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/95 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Aperçu de la couverture : ${title}`}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-gray-900 shadow-2xl sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
              <ImageIcon size={18} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-400">
                Aperçu de la couverture
              </p>

              <h3 className="truncate text-sm font-bold text-white sm:text-base">
                {title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer l'aperçu"
            className="ml-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={21} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-[radial-gradient(circle_at_center,#374151_0%,#111827_65%)] p-3 sm:p-8">
          <img
            src={image}
            alt={title}
            className="max-h-[72dvh] max-w-full rounded-xl object-contain shadow-2xl sm:rounded-2xl"
          />
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 px-4 py-3 sm:px-6">
          <p className="text-xs text-gray-400">
            Image de présentation du produit
          </p>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-gray-900 transition hover:bg-orange-50"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  )
}


// ==========================================================
// PRODUCT DETAIL PAGE
// ==========================================================

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()

  const { isAuthenticated } = useAuth()

  // --------------------------------------------------------
  // PRODUCT STATE
  // --------------------------------------------------------

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)

  // --------------------------------------------------------
  // ACTION STATES
  // --------------------------------------------------------

  const [buyLoading, setBuyLoading] = useState(false)

  // --------------------------------------------------------
  // IMAGE STATE
  // --------------------------------------------------------

  const [imageOpen, setImageOpen] = useState(false)
  const [imageError, setImageError] = useState(false)

  // --------------------------------------------------------
  // ERROR STATES
  // --------------------------------------------------------

  const [error, setError] = useState('')
  const [buyError, setBuyError] = useState('')
  const [previewError, setPreviewError] = useState('')


  // ========================================================
  // LOAD PRODUCT
  // ========================================================

  const loadProduct = useCallback(async () => {
    setLoading(true)
    setError('')
    setProduct(null)
    setImageError(false)
    setPreviewError('')
    setBuyError('')

    try {
      const response = await api.get(
        `/products/${encodeURIComponent(slug)}/`,
      )

      setProduct(response.data)

    } catch (requestError) {
      setError(getErrorMessage(requestError))

    } finally {
      setLoading(false)
    }
  }, [slug])


  useEffect(() => {
    loadProduct()
  }, [loadProduct])


  // ========================================================
  // FAST PDF PREVIEW
  // ========================================================

  function handlePreview() {
  if (!product?.slug) return

  setPreviewError('')

  try {
    let previewUrl

    // 1. Prefer the direct Cloudinary CDN URL.
    if (
      typeof product.preview_url === 'string' &&
      product.preview_url.trim()
    ) {
      const parsedUrl = new URL(
        product.preview_url.trim()
      )

      if (
        parsedUrl.protocol !== 'https:' ||
        parsedUrl.hostname !== 'res.cloudinary.com'
      ) {
        throw new Error(
          "L'URL de prévisualisation est invalide."
        )
      }

      previewUrl = parsedUrl.href

    } else {
      // 2. Fallback: navigate to Django's redirect endpoint.
      // This is browser navigation, NOT an Axios request.

      const apiBase =
        api.defaults.baseURL ||
        import.meta.env.VITE_API_URL ||
        'http://localhost:8000/api/'

      const normalizedBase = apiBase.endsWith('/')
        ? apiBase
        : `${apiBase}/`

      previewUrl = new URL(
        `products/${encodeURIComponent(product.slug)}/preview/`,
        normalizedBase
      ).href
    }

    // 3. Browser opens the PDF directly.
    // No Axios, no Blob, no XMLHttpRequest.
    const opened = window.open(
      previewUrl,
      '_blank',
      'noopener,noreferrer'
    )

    if (!opened) {
      setPreviewError(
        "Le navigateur a bloqué l'ouverture du PDF. Autorisez les fenêtres pop-up pour KaraShop."
      )
    }

  } catch (error) {
    setPreviewError(
      error.message ||
      "Impossible d'ouvrir l'aperçu PDF."
    )
  }
}


  // ========================================================
  // BUY PRODUCT
  // ========================================================

  async function handleBuy() {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: `/product/${product.slug}`,
        },
      })

      return
    }

    if (!product?.id) return

    setBuyLoading(true)
    setBuyError('')

    try {
      const response = await api.post(
        '/orders/create/',
        {
          product_id: product.id,
        },
      )

      const order = response.data.order || response.data

      const whatsappLink =
        response.data.whatsapp_link ||
        order.whatsapp_link

      if (!whatsappLink) {
        throw new Error(
          'Commande créée, mais le lien WhatsApp est indisponible. Consultez vos achats.',
        )
      }

      window.location.assign(whatsappLink)

    } catch (requestError) {
      const data = requestError.response?.data

      if (data?.order_code) {
        setBuyError(
          `Vous possédez déjà une commande pour ce produit. Code : ${data.order_code}. Consultez vos achats.`,
        )

      } else {
        setBuyError(
          getErrorMessage(requestError),
        )
      }

    } finally {
      setBuyLoading(false)
    }
  }


  // ========================================================
  // IMAGE MODAL
  // ========================================================

  const closeImagePreview = useCallback(() => {
    setImageOpen(false)
  }, [])


  // ========================================================
  // LOADING SCREEN
  // ========================================================

  if (loading) {
    return (
      <FullPageLoader text="Chargement du produit..." />
    )
  }


  // ========================================================
  // PRODUCT NOT FOUND
  // ========================================================

  if (!product) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-5 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-50 text-primary">
          <FileText size={36} />
        </div>

        <h1 className="mt-6 text-2xl font-black text-gray-950">
          Produit introuvable
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          {error || "Ce produit n'est peut-être plus disponible."}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            variant="secondary"
            onClick={loadProduct}
          >
            Réessayer
          </Button>

          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white"
          >
            <ArrowLeft size={16} />
            Retour à la boutique
          </Link>
        </div>
      </div>
    )
  }


  // ========================================================
  // PRODUCT DATA
  // ========================================================

  const cover = product.cover || null

  const sellerName =
    product.seller?.username ||
    product.seller_username ||
    'Vendeur KaraShop'

  const categoryName =
    typeof product.category === 'object'
      ? product.category?.name
      : product.category_name || product.category

  const hasDiscount =
    product.old_price &&
    Number(product.old_price) > Number(product.price)

  const discount = hasDiscount
    ? Math.round(
        (
          1 -
          Number(product.price) /
          Number(product.old_price)
        ) * 100,
      )
    : 0


  // ========================================================
  // RENDER
  // ========================================================

  return (
    <>
    <SEO
 title={product?.title || "Produit PDF"}
 description={product?.description || "Découvrez ce PDF sur KaraShop."}
 path={`/product/${product?.slug || slug}`}
 image={product?.cover}
 type="product"
 product={product ? {
   name: product.title,
   description: product.description,
   image: product.cover,
   price: product.price,
   url: `/product/${product.slug}`,
 } : undefined}
/>
      <main className="min-h-screen bg-[#F9FAFB] pb-28 lg:pb-12">

        {/* ================================================
            TOP BREADCRUMB
        ================================================= */}

        <div className="border-b border-gray-100 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-primary"
            >
              <ArrowLeft size={17} />
              <span>Retour à la boutique</span>
            </Link>

            <div className="hidden items-center gap-2 text-xs text-gray-400 sm:flex">
              <Globe2 size={14} />
              KaraShop Marketplace
            </div>
          </div>
        </div>


        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10">

          {/* ================================================
              ERROR
          ================================================= */}

          {error && (
            <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}


          {/* ================================================
              MAIN PRODUCT GRID
          ================================================= */}

          <div className="grid items-start gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">


            {/* ============================================
                LEFT: PRODUCT COVER
            ============================================ */}

            <section className="min-w-0">

              <div className="relative overflow-hidden rounded-[26px] border border-gray-100 bg-white p-3 shadow-sm sm:rounded-[30px] sm:p-5">

                {/* DOCUMENT LABEL */}

                <div className="absolute left-7 top-7 z-10">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-gray-700 shadow-sm backdrop-blur">
                    <FileText size={13} className="text-primary" />
                    Document numérique
                  </span>
                </div>


                {/* DISCOUNT */}

                {discount > 0 && (
                  <div className="absolute right-7 top-7 z-10">
                    <span className="rounded-full bg-primary px-3 py-2 text-xs font-black text-white shadow-lg shadow-orange-200">
                      -{discount}%
                    </span>
                  </div>
                )}


                {/* COVER IMAGE */}

                <button
                  type="button"
                  onClick={() => {
                    if (cover && !imageError) {
                      setImageOpen(true)
                    }
                  }}
                  disabled={!cover || imageError}
                  aria-label="Agrandir la couverture"
                  className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-orange-50 via-white to-gray-100 sm:aspect-[5/4]"
                >

                  {cover && !imageError ? (
                    <>
                      <img
                        src={cover}
                        alt={product.title}
                        onError={() => setImageError(true)}
                        className="h-full w-full object-contain p-5 transition duration-500 group-hover:scale-[1.035] sm:p-10"
                      />

                      <span className="absolute bottom-4 right-4 flex items-center gap-2 rounded-xl bg-gray-950/75 px-3 py-2.5 text-xs font-bold text-white opacity-100 shadow-lg backdrop-blur transition sm:opacity-0 sm:group-hover:opacity-100">
                        <ZoomIn size={15} />
                        Agrandir
                      </span>
                    </>
                  ) : (
                    <div className="flex flex-col items-center text-orange-300">
                      <BookOpen size={72} strokeWidth={1.2} />

                      <p className="mt-3 text-xs font-semibold text-gray-400">
                        Couverture non disponible
                      </p>
                    </div>
                  )}

                </button>


                {/* COVER FOOTER */}

                <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-1 pt-4">

                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-primary">
                      <FileText size={17} />
                    </span>

                    <div>
                      <p className="text-xs font-bold text-gray-800">
                        Aperçu du produit
                      </p>

                      <p className="text-[10px] text-gray-400">
                        Touchez l'image pour agrandir
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (cover && !imageError) {
                        setImageOpen(true)
                      }
                    }}
                    disabled={!cover || imageError}
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-bold text-gray-600 transition hover:border-orange-200 hover:text-primary disabled:opacity-50"
                  >
                    <Eye size={15} />
                    Voir l'image
                  </button>

                </div>
              </div>


              {/* ==========================================
                  PRODUCT DESCRIPTION
              ========================================== */}

              <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:mt-6 sm:p-6">

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-primary">
                    <BookOpen size={20} />
                  </div>

                  <div>
                    <h2 className="font-black text-gray-950">
                      À propos de ce document
                    </h2>

                    <p className="text-xs text-gray-400">
                      Découvrez ce que contient ce PDF
                    </p>
                  </div>
                </div>

                <p className="mt-5 whitespace-pre-line text-sm leading-7 text-gray-600">
                  {product.description ||
                    'Aucune description disponible pour ce produit.'}
                </p>

              </div>


              {/* ==========================================
                  TRUST INFORMATION
              ========================================== */}

              <div className="mt-4 grid grid-cols-2 gap-3">

                <div className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-white p-4">
                  <ShieldCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-green-600"
                  />

                  <div>
                    <p className="text-xs font-bold text-gray-900">
                      Achat suivi
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-gray-400">
                      Commande enregistrée sur votre compte
                    </p>
                  </div>
                </div>


                <div className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-white p-4">
                  <Download
                    size={19}
                    className="mt-0.5 shrink-0 text-primary"
                  />

                  <div>
                    <p className="text-xs font-bold text-gray-900">
                      PDF protégé
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-gray-400">
                      Document personnalisé après paiement
                    </p>
                  </div>
                </div>

              </div>

            </section>


            {/* ================================================
                RIGHT: PRODUCT INFORMATION
            ================================================= */}

            <section className="min-w-0 lg:sticky lg:top-24">

              <div className="rounded-[26px] border border-gray-100 bg-white p-5 shadow-sm sm:p-7">


                {/* CATEGORY AND AVAILABILITY */}

                <div className="flex flex-wrap items-center gap-2">

                  {categoryName && (
                    <span className="rounded-lg bg-orange-50 px-3 py-1.5 text-[11px] font-bold text-primary">
                      {categoryName}
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1 rounded-lg bg-green-50 px-3 py-1.5 text-[11px] font-bold text-green-700">
                    <CheckCircle2 size={13} />
                    Disponible
                  </span>

                </div>


                {/* TITLE */}

                <h1 className="mt-4 text-[26px] font-black leading-[1.2] tracking-tight text-gray-950 sm:text-3xl lg:text-[35px]">
                  {product.title}
                </h1>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                  Une ressource numérique disponible sur KaraShop.
                  Découvrez le contenu et obtenez votre exemplaire PDF.
                </p>


                {/* SELLER */}

                <div className="mt-5 flex items-center justify-between gap-3 border-y border-gray-100 py-4">

                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 text-primary">
                      <UserRound size={21} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-medium text-gray-400">
                        Vendu par
                      </p>

                      <p className="truncate text-sm font-bold text-gray-900">
                        {sellerName}
                      </p>
                    </div>

                  </div>

                  <div className="flex shrink-0 items-center gap-1 rounded-lg bg-gray-50 px-2.5 py-2 text-[10px] font-semibold text-gray-500">
                    <ShieldCheck size={14} className="text-green-600" />
                    Vendeur
                  </div>

                </div>


                {/* PRICE */}

                <div className="mt-6 rounded-2xl bg-gradient-to-br from-orange-50 to-white p-4 sm:p-5">

                  <p className="text-xs font-semibold text-gray-500">
                    Prix du document
                  </p>

                  <div className="mt-2 flex flex-wrap items-end gap-2">

                    <span className="text-3xl font-black tracking-tight text-gray-950 sm:text-4xl">
                      {formatPrice(product.price)}
                    </span>

                    <span className="pb-1 text-sm font-bold text-gray-600">
                      FCFA
                    </span>

                    {hasDiscount && (
                      <span className="pb-1 text-sm text-gray-400 line-through">
                        {formatPrice(product.old_price)} FCFA
                      </span>
                    )}

                  </div>

                  {discount > 0 && (
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-green-700">
                      <Sparkles size={14} />
                      Économisez{' '}
                      {formatPrice(
                        Number(product.old_price) -
                        Number(product.price),
                      )}{' '}
                      FCFA
                    </p>
                  )}

                </div>


                {/* PRODUCT SPECIFICATIONS */}

                <div className="mt-5 grid grid-cols-2 gap-3">

                  <DetailItem
                    icon={FileText}
                    label="Nombre de pages"
                    value={
                      product.pages_count
                        ? `${product.pages_count} pages`
                        : 'Non précisé'
                    }
                  />

                  <DetailItem
                    icon={Languages}
                    label="Langue"
                    value={product.language || 'Non précisée'}
                  />

                  <DetailItem
                    icon={Eye}
                    label="Consultations"
                    value={`${product.views || 0} vues`}
                  />

                  <DetailItem
                    icon={ShoppingCart}
                    label="Ventes"
                    value={`${product.sales_count || 0} ventes`}
                  />

                </div>


                {/* ==========================================
                    FAST PDF PREVIEW
                ========================================== */}

                <div className="mt-6">

                  <Button
                    onClick={handlePreview}
                    variant="secondary"
                    size="lg"
                    className="w-full"
                  >
                    <Eye size={18} />
                    Voir l'aperçu PDF gratuit
                    <ArrowRight size={16} />
                  </Button>

                  {previewError && (
                    <p className="mt-3 rounded-xl border border-red-100 bg-red-50 p-3 text-xs leading-5 text-red-700">
                      {previewError}
                    </p>
                  )}

                  <p className="mt-2 text-center text-[10px] text-gray-400">
                    Ouverture directe et rapide du PDF
                  </p>

                </div>


                {/* BUY ERROR */}

                {buyError && (
                  <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm leading-6 text-red-700">

                    {buyError}

                    <Link
                      to="/orders"
                      className="mt-2 block font-bold underline"
                    >
                      Consulter mes achats
                    </Link>

                  </div>
                )}


                {/* DESKTOP BUY BUTTON */}

                <div className="mt-3 hidden lg:block">

                  <Button
                    onClick={handleBuy}
                    loading={buyLoading}
                    size="lg"
                    className="w-full"
                  >
                    <MessageCircle size={19} />
                    Acheter sur WhatsApp
                    <ArrowRight size={17} />
                  </Button>

                </div>


                {/* PURCHASE INFORMATION */}

                <p className="mt-4 flex items-start justify-center gap-2 text-center text-[11px] leading-5 text-gray-400">

                  <ShieldCheck
                    size={14}
                    className="mt-0.5 shrink-0 text-green-600"
                  />

                  Votre commande sera enregistrée avant votre redirection vers WhatsApp.

                </p>

              </div>


              {/* SELLER INFORMATION */}

              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-gray-500">
                  <Package size={19} />
                </div>

                <div>
                  <p className="text-xs font-bold text-gray-900">
                    Ressource numérique
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-gray-400">
                    Aucun colis physique. Le produit est fourni au format PDF.
                  </p>
                </div>

              </div>

            </section>

          </div>

        </div>

      </main>


      {/* ====================================================
          MOBILE PURCHASE BAR
      ==================================================== */}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_25px_rgba(17,24,39,0.07)] backdrop-blur-xl lg:hidden">

        <div className="mx-auto flex max-w-7xl items-center gap-3">

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold text-gray-400">
              Prix
            </p>

            <p className="truncate text-xl font-black text-gray-950">
              {formatPrice(product.price)}

              <span className="ml-1 text-[10px] font-bold text-gray-500">
                FCFA
              </span>
            </p>
          </div>

          <Button
            onClick={handleBuy}
            loading={buyLoading}
            size="lg"
            className="min-w-0 flex-1"
          >
            <MessageCircle size={18} />
            Acheter
            <ArrowRight size={16} />
          </Button>

        </div>

      </div>


      {/* ====================================================
          IMAGE PREVIEW MODAL
      ==================================================== */}

      <ImagePreviewModal
        open={imageOpen}
        image={cover && !imageError ? cover : null}
        title={product.title}
        onClose={closeImagePreview}
      />

    </>
  )
}
