import { LoaderCircle } from 'lucide-react'

export default function FullPageLoader({ text = 'Chargement...' }) {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50">
        <LoaderCircle
          size={30}
          className="animate-spin text-primary"
          strokeWidth={2.5}
        />
      </div>

      <p className="text-sm font-semibold text-gray-500">
        {text}
      </p>
    </div>
  )
}