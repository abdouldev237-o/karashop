import { LoaderCircle } from 'lucide-react'

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  onClick,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:opacity-60'

  const variants = {
    primary:
      'bg-primary text-white shadow-sm shadow-orange-200 hover:bg-orange-600 active:scale-[0.98]',
    secondary:
      'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50',
    dark:
      'bg-gray-900 text-white hover:bg-gray-800',
    danger:
      'bg-red-50 text-red-600 hover:bg-red-100',
    ghost:
      'bg-transparent text-gray-600 hover:bg-gray-100',
    outline:
      'border border-primary bg-white text-primary hover:bg-orange-50',
  }

  const sizes = {
    sm: 'min-h-9 px-3 text-sm',
    md: 'min-h-11 px-5 text-sm',
    lg: 'min-h-12 px-6 text-base',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading && (
        <LoaderCircle
          size={17}
          className="animate-spin"
        />
      )}

      {loading ? 'Patientez...' : children}
    </button>
  )
}