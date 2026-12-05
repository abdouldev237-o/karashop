import { FileSearch, Plus, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from './Button'

export default function EmptyState({
  title = 'Aucun résultat',
  description = 'Les éléments apparaîtront ici lorsqu’ils seront disponibles.',
  actionLabel = 'Découvrir les produits',
  actionTo = '/',
  icon = 'search',
  onAction,
}) {
  const Icon =
    icon === 'shopping' ? ShoppingBag :
    icon === 'plus' ? Plus :
    FileSearch

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-primary">
        <Icon size={29} strokeWidth={1.8} />
      </div>

      <h3 className="text-lg font-bold text-gray-900">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
        {description}
      </p>

      {onAction ? (
        <Button
          onClick={onAction}
          className="mt-6"
        >
          {actionLabel}
        </Button>
      ) : (
        <Link to={actionTo} className="mt-6">
          <Button>
            {actionLabel}
          </Button>
        </Link>
      )}
    </div>
  )
}