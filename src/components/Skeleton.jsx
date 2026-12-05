function SkeletonBlock({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-gray-200 ${className}`}
    />
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
      <SkeletonBlock className="aspect-[4/3] w-full rounded-xl" />

      <div className="space-y-3 p-1 pt-4">
        <SkeletonBlock className="h-3 w-1/3" />
        <SkeletonBlock className="h-4 w-5/6" />
        <SkeletonBlock className="h-4 w-2/3" />

        <div className="flex items-center justify-between pt-2">
          <SkeletonBlock className="h-6 w-1/3" />
          <SkeletonBlock className="h-9 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 5, columns = 4 }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div className="border-b border-gray-100 p-4">
        <SkeletonBlock className="h-5 w-40" />
      </div>

      <div className="space-y-5 p-4">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid items-center gap-4"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: columns }).map((__, columnIndex) => (
              <SkeletonBlock
                key={columnIndex}
                className="h-4 w-full"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-gray-100 bg-white p-5"
          >
            <SkeletonBlock className="mb-4 h-10 w-10 rounded-xl" />
            <SkeletonBlock className="mb-3 h-3 w-24" />
            <SkeletonBlock className="h-7 w-20" />
          </div>
        ))}
      </div>

      <TableSkeleton rows={5} columns={4} />
    </div>
  )
}