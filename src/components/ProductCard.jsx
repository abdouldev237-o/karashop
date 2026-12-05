import { Eye, FileText, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR').format(Number(value || 0))
}

export default function ProductCard({ product }) {
  const cover = product.cover || null

  return (
    <article className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-gray-200/70">
      <Link
        to={`/product/${product.slug}`}
        className="relative block overflow-hidden bg-gray-100"
      >
        <div className="aspect-[4/3] w-full overflow-hidden">
          {cover ? (
            <img
              src={cover}
              alt={product.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-orange-50 text-primary">
              <FileText size={46} strokeWidth={1.3} />
            </div>
          )}
        </div>

        {product.category?.name && (
          <span className="absolute left-3 top-3 max-w-[80%] truncate rounded-lg bg-white/95 px-3 py-1.5 text-[11px] font-bold text-gray-700 shadow-sm">
            {product.category.name}
          </span>
        )}

        {product.is_featured && (
          <span className="absolute right-3 top-3 rounded-lg bg-primary px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white">
            À la une
          </span>
        )}
      </Link>

      <div className="p-4">
        <Link to={`/product/${product.slug}`}>
          <h3 className="line-clamp-2 min-h-11 text-sm font-bold leading-5 text-gray-900 transition group-hover:text-primary">
            {product.title}
          </h3>
        </Link>

        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="truncate text-xs text-gray-500">
            Par {product.seller?.username || product.seller_username || 'Vendeur KaraShop'}
          </p>

          {product.pages_count > 0 && (
            <span className="shrink-0 text-[11px] text-gray-400">
              {product.pages_count} pages
            </span>
          )}
        </div>

        <div className="mt-4 flex items-end justify-between gap-2 border-t border-gray-100 pt-3">
          <div className="min-w-0">
            <p className="text-lg font-black text-gray-950">
              {formatPrice(product.price)}
              <span className="ml-1 text-[10px] font-bold text-gray-500">
                FCFA
              </span>
            </p>

            {product.old_price && Number(product.old_price) > Number(product.price) && (
              <p className="text-xs text-gray-400 line-through">
                {formatPrice(product.old_price)} FCFA
              </p>
            )}
          </div>

          <Link
            to={`/product/${product.slug}`}
            aria-label={`Voir ${product.title}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-primary transition hover:bg-primary hover:text-white"
          >
            <ShoppingCart size={18} />
          </Link>
        </div>

        <div className="mt-3 flex items-center gap-4 text-[11px] text-gray-400">
          <span className="inline-flex items-center gap-1">
            <Eye size={13} />
            {product.views || 0} vues
          </span>

          <span className="inline-flex items-center gap-1">
            <ShoppingCart size={13} />
            {product.sales_count || 0} ventes
          </span>
        </div>
      </div>
    </article>
  )
}