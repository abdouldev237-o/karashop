import { Link } from 'react-router-dom'
import { ArrowRight, Layers3 } from 'lucide-react'

export default function CategoryPills({
  categories = [],
  activeCategory = '',
  onSelect,
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2">
      <button
        type="button"
        onClick={() => onSelect?.('')}
        className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
          activeCategory === ''
            ? 'bg-gray-900 text-white'
            : 'border border-gray-200 bg-white text-gray-600 hover:border-orange-200 hover:text-primary'
        }`}
      >
        <Layers3 size={15} />
        Tout
      </button>

      {categories.map((category) => {
        const active = String(activeCategory) === String(category.id)

        return (
          <button
            type="button"
            key={category.id}
            onClick={() => onSelect?.(String(category.id))}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
              active
                ? 'bg-primary text-white'
                : 'border border-gray-200 bg-white text-gray-600 hover:border-orange-200 hover:text-primary'
            }`}
          >
            {category.icon && (
              <span className="text-base">
                {category.icon}
              </span>
            )}

            {category.name}
          </button>
        )
      })}

      <Link
        to="/"
        className="flex shrink-0 items-center gap-1 px-2 text-sm font-semibold text-primary"
      >
        Explorer
        <ArrowRight size={15} />
      </Link>
    </div>
  )
}